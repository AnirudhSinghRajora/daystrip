package daystrip.reminders

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build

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
  fun show(taskId: String, title: String, body: String, channelName: String) {
    manager.createNotificationChannel(
      NotificationChannel(CHANNEL, channelName, NotificationManager.IMPORTANCE_HIGH),
    )
    val open = context.packageManager.getLaunchIntentForPackage(context.packageName)
    val notification = Notification.Builder(context, CHANNEL)
      .setSmallIcon(R.drawable.ic_reminder)
      .setContentTitle(title)
      .setContentText(body)
      .setCategory(Notification.CATEGORY_REMINDER)
      .setAutoCancel(true)
      .setShowWhen(true)
      .setContentIntent(open?.let { PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_IMMUTABLE) })
      .build()
    manager.notify(taskId, ID, notification)
  }

  /** Takes away reminders for tasks that are done, deleted or over. */
  fun keepOnly(taskIds: Set<String>) {
    for (item in manager.activeNotifications) {
      if (item.id == ID && item.tag != null && item.tag !in taskIds) manager.cancel(item.tag, ID)
    }
  }
}
