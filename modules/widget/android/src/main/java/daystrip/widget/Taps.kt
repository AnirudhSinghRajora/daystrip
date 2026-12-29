package daystrip.widget

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.text.format.DateFormat
import daystrip.reminders.Reminder
import daystrip.reminders.Scheduler
import daystrip.reminders.taskOn
import java.time.LocalDate
import java.util.Calendar
import java.util.UUID

/** How long a change on a widget can be undone there. */
private const val UNDO_MILLIS = 8_000L

/** Carries out what was tapped, while the app itself may be closed. */
class Taps(private val context: Context) {
  private val store = WidgetStore(context)

  fun run(action: Action) {
    store.add(action.copy(key = UUID.randomUUID().toString()))
    store.recent = when (action.kind) {
      Action.Kind.DONE, Action.Kind.PLACE ->
        WidgetStore.Recent(action.id, action.kind == Action.Kind.PLACE, System.currentTimeMillis() + UNDO_MILLIS)
      Action.Kind.UNDONE, Action.Kind.UNPLACE -> null
      Action.Kind.LAST -> store.recent
    }
    Refresh(context).all()
    adjustReminders()
    // If the app is open, it saves the change and shows it at once.
    WidgetModule.live?.onAction()
  }

  private fun adjustReminders() {
    val plan = store.plan ?: return
    val touched = store.actions.map { it.id to it.date }.distinct()
      .map { (id, date) -> Triple(id, date, plan.days[date]?.find { it.id == id }) }
    val quiet = touched.filter { (_, _, item) -> item == null || item.done }
    Scheduler(context).adjust(
      hidden = quiet.map { (id, date) -> taskOn(id, date) }.toSet(),
      extra = touched.flatMap { (_, date, item) -> if (item == null || item.done) emptyList() else remindersFor(item, date) },
    )
  }

  /** The same as remindersFor in src/domain, which takes over when the app next opens. */
  private fun remindersFor(item: Item, date: LocalDate): List<Reminder> {
    val before = item.remind ?: return emptyList()
    fun reminder(before: Int, until: Int, body: String): Reminder {
      val at = item.start - before
      return Reminder("${item.id}|$date|$at|$before", item.id, item.title, body, date, at.toLong(), until.toLong(), early = before > 0)
    }
    val atStart = reminder(0, item.end, store.words.with("range", time(item.start), time(item.end)))
    val early = reminder(before, item.start, store.words.with("startsAt", time(item.start)))
    return if (before > 0) listOf(early, atStart) else listOf(atStart)
  }

  /** With am or pm, as the app writes it in reminders. */
  private fun time(minutes: Int): String {
    val moment = Calendar.getInstance().apply { clear(); set(2000, 0, 1, minutes / 60, minutes % 60) }
    return DateFormat.getTimeFormat(context).format(moment.time)
  }

  companion object {
    fun intent(context: Context, action: Action): PendingIntent {
      // The address makes each one different, or Android would hand out the same intent twice.
      val address = Uri.Builder().scheme("daystrip").authority(action.kind.name)
        .appendPath(action.id).appendPath(action.date.toString()).appendPath(action.minutes.toString()).build()
      return PendingIntent.getBroadcast(
        context, 0, Intent(context, TapReceiver::class.java).setData(address), PendingIntent.FLAG_IMMUTABLE,
      )
    }

    fun read(intent: Intent): Action? {
      val address = intent.data ?: return null
      val kind = Action.Kind.entries.find { it.name == address.authority } ?: return null
      val (id, date, minutes) = address.pathSegments.takeIf { it.size == 3 } ?: return null
      return Action("", kind, id, LocalDate.parse(date), minutes.toInt())
    }
  }
}
