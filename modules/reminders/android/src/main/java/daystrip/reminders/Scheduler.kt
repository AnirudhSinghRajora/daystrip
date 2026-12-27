package daystrip.reminders

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.util.Log
import java.time.Instant
import java.time.ZoneId

/** Android allows an app 500 alarms. Each one that fires sets the next ones again. */
private const val SLOTS = 64
private const val TEST_SLOT = SLOTS

class Scheduler(private val context: Context) {
  private val alarms = context.getSystemService(AlarmManager::class.java)
  private val store = ReminderStore(context)
  private val notifications = Notifications(context)

  val exact: Boolean
    get() = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()

  /** Takes over a new list from the app. */
  fun replace(json: String, channelName: String): Unit = synchronized(LOCK) {
    val reminders = ReminderStore.parse(json)
    val keys = reminders.map { it.key }.toSet()
    val known = store.reminders.map { it.key }.toSet()
    val now = Instant.now()
    // A task just added or moved to a time that has begun needs no reminder: they are looking at it.
    val fresh = plan(reminders.filter { it.key !in known }, emptySet(), now, ZoneId.systemDefault()).due
    store.save(json, store.shown.intersect(keys) + fresh.map { it.key }, channelName)
    notifications.keepOnly(reminders.map { it.taskId }.toSet() + TEST_ID)
    refresh()
  }

  /**
   * Follows changes made on a widget until the app hands over a new list. `hidden` are tasks
   * to be quiet about, from [taskOn].
   */
  fun adjust(hidden: Set<String>, extra: List<Reminder>): Unit = synchronized(LOCK) {
    store.adjust(hidden, extra)
    // As in `replace`: they just put it there, so they know that it has begun.
    store.markShown(plan(extra, emptySet(), Instant.now(), ZoneId.systemDefault()).due.map { it.key })
    notifications.keepOnly(store.reminders.map { it.taskId }.toSet() + TEST_ID)
    refresh()
  }

  /** Shows what is due and sets an alarm for each of the next ones. Safe to run at any time. */
  fun refresh(): Unit = synchronized(LOCK) {
    val (due, upcoming) = plan(store.reminders, store.shown, Instant.now(), ZoneId.systemDefault())
    for (reminder in due) {
      notifications.show(reminder.taskId, reminder.title, reminder.body, store.channelName)
    }
    store.markShown(due.map { it.key })
    for (slot in 0 until SLOTS) {
      val next = upcoming.getOrNull(slot)
      if (next != null) set(alarm(slot), next.second.toEpochMilli()) else alarms.cancel(alarm(slot))
    }
    Log.i("Daystrip", "Reminders: showed ${due.size}, waiting for ${upcoming.size}, exact $exact")
    Unit
  }

  /** Goes the same way as a real reminder, so it also shows whether those would arrive. */
  fun test(title: String, body: String, seconds: Int, channelName: String) {
    val intent = Intent(context, AlarmReceiver::class.java)
      .putExtra("title", title).putExtra("body", body).putExtra("channelName", channelName)
    set(alarm(TEST_SLOT, intent), System.currentTimeMillis() + seconds * 1000L)
  }

  private fun alarm(slot: Int, intent: Intent = Intent(context, AlarmReceiver::class.java)) =
    PendingIntent.getBroadcast(
      context, slot, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )

  private fun set(alarm: PendingIntent, millis: Long) {
    // The "while idle" kinds also fire while the phone is asleep.
    if (exact) {
      try {
        return alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, millis, alarm)
      } catch (error: SecurityException) {
        Log.w("Daystrip", "Exact alarms were just turned off", error)
      }
    }
    alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, millis, alarm)
  }

  companion object {
    const val TEST_ID = "test"

    // An alarm can go off, on another thread, while the app saves a new list.
    private val LOCK = Any()
  }
}
