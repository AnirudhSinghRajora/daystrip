package daystrip.widget

import android.app.Notification
import android.app.UiModeManager
import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.drawable.Icon
import android.net.Uri
import android.text.format.DateFormat
import android.view.View
import android.widget.RemoteViews
import daystrip.reminders.Reminder
import daystrip.reminders.ReminderDesign

/**
 * What the phone keeps at the sides, in dp. Nobody tells us, so these are measured on one (132 and
 * 92) with a little to spare. Folded, there is also the small icon and the arrow.
 */
private const val SIDES_FOLDED = 136
private const val SIDES_OPEN = 96

/** Dresses reminders in the design chosen in the app. */
class ReminderNotice(private val context: Context) : ReminderDesign {
  private val store = WidgetStore(context)
  private val plan = store.plan
  private val resources = context.resources

  override fun done(reminder: Reminder) =
    Taps.intent(context, Action("", Action.Kind.DONE, reminder.taskId, reminder.date))

  override fun dress(notification: Notification.Builder, reminder: Reminder) {
    val item = plan?.days?.get(reminder.date)?.find { it.id == reminder.taskId }
    val face = NoticeFace(
      reminder = reminder,
      item = item,
      day = plan?.days?.get(reminder.date).orEmpty(),
      words = store.words,
      is24Hour = DateFormat.is24HourFormat(context),
      blockInk = plan?.look?.blockInk ?: Look.BLOCK_INK,
    )
    plan?.look?.let { notification.setColor((if (night()) it.dark else it.light).accent) }
    when (plan?.reminders ?: ReminderLook.BLOCK) {
      ReminderLook.SIMPLE -> {
        val tile = pen(48f, 48f).also { face.tile(it, 0f, 0f, 48f) }
        notification.setLargeIcon(Icon.createWithBitmap(tile.colorBitmap))
          .setStyle(Notification.BigTextStyle().bigText(listOf(reminder.body, face.next).filter { it.isNotEmpty() }.joinToString("\n")))
      }
      ReminderLook.BLOCK -> notification.show(face, block(face, open = false), block(face, open = true))
      ReminderLook.STRIP -> notification.show(face, strip(face, open = false), strip(face, open = true))
    }
  }

  private fun Notification.Builder.show(face: NoticeFace, folded: RemoteViews, open: RemoteViews) {
    for (views in listOf(folded, open)) views.setContentDescription(R.id.notice, face.says)
    setStyle(Notification.DecoratedCustomViewStyle())
      .setCustomContentView(folded).setCustomBigContentView(open).setCustomHeadsUpContentView(folded)
  }

  /** The colour stretches to whatever room there is. What is on it keeps to the two sides. */
  private fun block(face: NoticeFace, open: Boolean): RemoteViews {
    val views = RemoteViews(context.packageName, R.layout.notice_block)
    val width = width(open)
    views.setInt(R.id.ground, "setColorFilter", face.color)
    val aside = pen(face.asideWidth(pen(1f, 1f), open), face.height(pen(1f, 1f), width, open))
    if (aside.width > 1) face.aside(aside, open)
    val main = pen(width - aside.width, aside.height).also { face.block(it, open) }
    views.setImageViewBitmap(R.id.main, main.colorBitmap)
    views.show(R.id.aside, aside.colorBitmap)
    return views
  }

  private fun strip(face: NoticeFace, open: Boolean): RemoteViews {
    val views = RemoteViews(context.packageName, R.layout.notice_strip)
    val pen = pen(width(open), face.stripHeight(pen(1f, 1f), open)).also { face.strip(it, open) }
    views.show(R.id.color, pen.colorBitmap)
    views.show(R.id.ink, pen.inkBitmap)
    return views
  }

  private fun RemoteViews.show(id: Int, bitmap: Bitmap?) {
    if (bitmap != null) setImageViewBitmap(id, bitmap)
    setViewVisibility(id, if (bitmap == null) View.GONE else View.VISIBLE)
  }

  /** In the narrower direction, so it still fits after turning the phone. */
  private fun width(open: Boolean): Float {
    val sides = if (open) SIDES_OPEN else SIDES_FOLDED
    return (resources.configuration.smallestScreenWidthDp - sides).coerceIn(160, 420).toFloat()
  }

  private fun pen(width: Float, height: Float) = Pen(context, width, height, resources.displayMetrics.density)

  /** What the phone does, which is not always what the app does. */
  private fun night() = when (context.getSystemService(UiModeManager::class.java).nightMode) {
    UiModeManager.MODE_NIGHT_YES -> true
    UiModeManager.MODE_NIGHT_NO -> false
    else -> resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
  }
}

/** Android makes this before anything else in the app runs, even when only an alarm woke it. */
class ReminderNoticeSetup : ContentProvider() {
  override fun onCreate(): Boolean {
    ReminderDesign.make = ::ReminderNotice
    return true
  }

  // It is only here to be started. It has nothing to give.
  override fun query(uri: Uri, projection: Array<String>?, selection: String?, args: Array<String>?, order: String?) = null
  override fun getType(uri: Uri) = null
  override fun insert(uri: Uri, values: ContentValues?) = null
  override fun delete(uri: Uri, selection: String?, args: Array<String>?) = 0
  override fun update(uri: Uri, values: ContentValues?, selection: String?, args: Array<String>?) = 0
}
