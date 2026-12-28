package daystrip.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.os.Build
import android.os.Bundle
import android.util.SizeF
import android.view.View
import android.widget.RemoteViews
import androidx.annotation.RequiresApi
import kotlin.math.sqrt

/** Android refuses a widget whose pictures need more than one and a half screens. This stays below. */
private const val SCREENS = 1.2f

/** Bytes for each pixel of the three layers together, at most. */
private const val PIXEL_BYTES = 6

/** Turns drawings into what a home screen can show. Without a scene, it asks to open the app. */
class Frame(
  private val context: Context,
  private val kind: Kind,
  private val look: Look?,
  /** Older versions of Android can't be given a colour for light and one for dark. */
  private val both: Boolean = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S,
  private val scene: ((Pen) -> Scene)?,
) {
  private val display = context.resources.displayMetrics

  fun fitting(options: Bundle): RemoteViews {
    fun size(key: String) = options.getInt(key).toFloat().coerceAtLeast(40f)
    val upright = SizeF(size(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH), size(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT))
    val sideways = SizeF(size(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH), size(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT))
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
      val sizes = listOf(sideways, upright)
      return RemoteViews(draw(sideways, sizes), draw(upright, sizes))
    }
    @Suppress("DEPRECATION")
    val given = options.getParcelableArrayList<SizeF>(AppWidgetManager.OPTION_APPWIDGET_SIZES)
    val sizes = given?.filter { it.width >= 1 && it.height >= 1 }?.distinct()?.take(4)?.ifEmpty { null } ?: listOf(sideways, upright).distinct()
    return RemoteViews(sizes.associateWith { draw(it, sizes) })
  }

  /** `all` are the sizes sent together, which share the memory there is. */
  fun draw(size: SizeF, all: List<SizeF> = listOf(size)): RemoteViews {
    val views = RemoteViews(context.packageName, R.layout.widget_frame)
    openApp()?.let { views.setOnClickPendingIntent(android.R.id.background, it) }
    if (scene == null) {
      views.setInt(android.R.id.background, "setBackgroundResource", Ground.CARD.drawable)
      views.setViewVisibility(R.id.stale, View.VISIBLE)
      if (look != null && both) views.fill(look, Ground.CARD)
      return views
    }
    val pen = Pen(context, size.width, size.height, densityFor(all))
    val drawn = scene.invoke(pen).apply(kind.draw)
    val ground = if (drawn.covered) Ground.BARE else kind.ground
    val corner = context.resources.getDimension(R.dimen.widget_corner) / display.density
    val drawsGround = look != null && !both && ground != Ground.BARE
    if (drawsGround) pen.box(pen.base, 0f, 0f, size.width, size.height, corner, Scene.FULL_INK)
    views.setInt(android.R.id.background, "setBackgroundResource", (if (drawsGround) Ground.BARE else ground).drawable)
    if (look != null) if (both) views.fill(look, ground) else views.fillNow(look, ground)
    if (kind.ground != Ground.BARE) pen.roundCorners(corner)
    for ((id, bitmap) in listOf(R.id.base to pen.baseBitmap, R.id.color to pen.colorBitmap, R.id.ink to pen.inkBitmap)) {
      if (bitmap != null) views.setImageViewBitmap(id, bitmap)
      views.setViewVisibility(id, if (bitmap == null) View.GONE else View.VISIBLE)
    }
    views.setContentDescription(android.R.id.background, drawn.says)
    views.removeAllViews(R.id.taps)
    for (tap in pen.taps) views.addView(R.id.taps, button(tap, size))
    return views
  }

  /** Fills the card and the stencils with a theme. Android switches between its two halves. */
  @RequiresApi(Build.VERSION_CODES.S)
  private fun RemoteViews.fill(look: Look, ground: Ground) {
    fun tint(id: Int, method: String, of: (Shades) -> Int) =
      setColorStateList(id, method, ColorStateList.valueOf(of(look.light)), ColorStateList.valueOf(of(look.dark)))
    if (ground != Ground.BARE) tint(android.R.id.background, "setBackgroundTintList", ground.shade)
    tint(R.id.base, "setImageTintList", Shades::surface)
    tint(R.id.ink, "setImageTintList", Shades::ink)
    setColorInt(R.id.stale, "setTextColor", look.light.ink, look.dark.ink)
  }

  /** The same for as long as the phone stays light or dark. The next drawing catches up. */
  private fun RemoteViews.fillNow(look: Look, ground: Ground) {
    val night = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
    val shades = if (night) look.dark else look.light
    setInt(R.id.base, "setColorFilter", ground.shade(shades))
    setInt(R.id.ink, "setColorFilter", shades.ink)
  }

  /** An invisible button over the drawn one. Its place is set with padding, which works on any Android. */
  private fun button(tap: Tap, size: SizeF): RemoteViews {
    val views = RemoteViews(context.packageName, R.layout.widget_tap)
    fun px(dp: Float) = (dp * display.density).toInt()
    views.setViewPadding(
      R.id.place, px(tap.area.left), px(tap.area.top), px(size.width - tap.area.right), px(size.height - tap.area.bottom),
    )
    views.setContentDescription(R.id.button, tap.label)
    views.setOnClickPendingIntent(R.id.button, Taps.intent(context, tap.action))
    return views
  }

  private fun densityFor(sizes: List<SizeF>): Float {
    val most = display.widthPixels.toFloat() * display.heightPixels * 4 * SCREENS
    val needed = sizes.sumOf { (it.width * it.height).toDouble() }.toFloat() * display.density * display.density * PIXEL_BYTES
    return if (needed <= most) display.density else display.density * sqrt(most / needed)
  }

  private fun openApp() = context.packageManager.getLaunchIntentForPackage(context.packageName)
    ?.let { PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_IMMUTABLE) }
}
