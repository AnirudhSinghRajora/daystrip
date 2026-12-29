package daystrip.reminders

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.drawable.Icon
import android.net.Uri
import android.os.Build
import android.util.Log

private const val CHANNEL = "reminders"
private const val ID = 1

class Notifications(private val context: Context) {
  private val manager = context.getSystemService(NotificationManager::class.java)

  val allowed: Boolean
    get() {
      val granted = Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
        context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
      val channel = manager.getNotificationChannel(CHANNEL)
      return granted && manager.areNotificationsEnabled() &&
        channel?.importance != NotificationManager.IMPORTANCE_NONE
    }

  /** One per task, so the reminder at the start replaces the early one. */
  fun show(reminder: Reminder, words: ReminderWords) {
    manager.createNotificationChannel(
      NotificationChannel(CHANNEL, words.channel, NotificationManager.IMPORTANCE_HIGH),
    )
    val notification = try {
      build(reminder, words, ReminderDesign.make?.invoke(context))
    } catch (error: RuntimeException) {
      // Plain is fine. Missing is not.
      Log.e("Daystrip", "A reminder couldn't be drawn", error)
      build(reminder, words, design = null)
    }
    manager.notify(reminder.taskId, ID, notification)
  }

  private fun build(reminder: Reminder, words: ReminderWords, design: ReminderDesign?): Notification {
    val open = context.packageManager.getLaunchIntentForPackage(context.packageName)
    val notification = Notification.Builder(context, CHANNEL)
      .setSmallIcon(R.drawable.ic_reminder)
      .setContentTitle(reminder.title)
      .setContentText(reminder.body)
      .setCategory(Notification.CATEGORY_REMINDER)
      .setAutoCancel(true)
      .setShowWhen(true)
      .setContentIntent(open?.let { PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_IMMUTABLE) })
    design?.dress(notification, reminder)
    val done = if (reminder.taskId == Scheduler.TEST_ID) button(AlarmReceiver.HIDE, reminder) else design?.done(reminder)
    if (done != null) notification.addButton(words.done, done)
    // An early one is followed by the one at the start, so it has no need to come back.
    if (!reminder.early) notification.addButton(words.later, button(AlarmReceiver.AGAIN, reminder))
    return notification.build()
  }

  /** Not without its words, which are missing from an update until the app is opened. */
  private fun Notification.Builder.addButton(label: String, intent: PendingIntent) {
    if (label.isNotEmpty()) addAction(Notification.Action.Builder(null as Icon?, label, intent).build())
  }

  private fun button(action: String, reminder: Reminder): PendingIntent {
    val intent = Intent(action, null, context, AlarmReceiver::class.java)
      // The address makes each one different, or Android would hand out the same intent twice.
      .setData(Uri.fromParts("daystrip", reminder.key, null))
      .putExtra("key", reminder.key).putExtra("taskId", reminder.taskId)
    return PendingIntent.getBroadcast(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)
  }

  fun hide(taskId: String) = manager.cancel(taskId, ID)

  /** Takes away reminders for tasks that are done, deleted or over. */
  fun keepOnly(taskIds: Set<String>) {
    for (item in manager.activeNotifications) {
      if (item.id == ID && item.tag != null && item.tag !in taskIds) manager.cancel(item.tag, ID)
    }
  }
}
