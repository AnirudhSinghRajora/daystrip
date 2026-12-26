package daystrip.reminders

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** An alarm went off. */
class AlarmReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val title = intent.getStringExtra("title")
    if (title == null) return Scheduler(context).refresh()
    Notifications(context).show(
      Scheduler.TEST_ID,
      title,
      intent.getStringExtra("body").orEmpty(),
      intent.getStringExtra("channelName").orEmpty(),
    )
  }
}

/** The phone restarted, the app was updated, or the clock, time zone or permission changed. */
class SystemReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) = Scheduler(context).refresh()
}
