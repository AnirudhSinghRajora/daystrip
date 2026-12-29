package daystrip.reminders

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** An alarm went off, or a button on a reminder was tapped. */
class AlarmReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) = when (intent.action) {
    TEST -> Scheduler(context).showTest()
    HIDE -> Notifications(context).hide(intent.getStringExtra("taskId").orEmpty())
    AGAIN -> Scheduler(context).later(intent.getStringExtra("key").orEmpty(), intent.getStringExtra("taskId").orEmpty())
    else -> Scheduler(context).refresh()
  }

  companion object {
    const val TEST = "test"
    const val HIDE = "hide"
    const val AGAIN = "again"
  }
}

/** The phone restarted, the app was updated, or the clock, time zone or permission changed. */
class SystemReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) = Scheduler(context).refresh()
}
