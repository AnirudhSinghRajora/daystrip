package daystrip.reminders

import android.app.Notification
import android.app.PendingIntent
import android.content.Context

/**
 * How reminders look. The widget module does this, because it knows the day and the theme, and
 * how to draw them. It uses this module, so it hands itself over instead of being called by name.
 */
interface ReminderDesign {
  fun dress(notification: Notification.Builder, reminder: Reminder)

  /** Finishes the task without opening the app. */
  fun done(reminder: Reminder): PendingIntent

  companion object {
    /** Set when the app's process starts, before any alarm reaches it. Without it, reminders are plain. */
    @Volatile var make: ((Context) -> ReminderDesign)? = null
  }
}
