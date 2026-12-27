package daystrip.widget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.util.Log
import java.time.Instant
import java.time.ZoneId

/** The home screen widget. Android wakes it when it is added, resized or due to change. */
class DayWidget : AppWidgetProvider() {
  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    // The rest arrive through the methods below: added, resized, removed.
    if (intent.action in REFRESH) refresh(context)
  }

  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) = refresh(context)

  override fun onAppWidgetOptionsChanged(
    context: Context, manager: AppWidgetManager, id: Int, options: Bundle,
  ) = refresh(context)

  override fun onDisabled(context: Context) =
    context.getSystemService(AlarmManager::class.java).cancel(tick(context))

  companion object {
    private const val TICK = "daystrip.widget.TICK"

    // The app can hand over a new plan, on another thread, while an alarm redraws the old one.
    private val LOCK = Any()

    private val REFRESH = setOf(
      TICK,
      Intent.ACTION_MY_PACKAGE_REPLACED,
      Intent.ACTION_TIME_CHANGED,
      Intent.ACTION_TIMEZONE_CHANGED,
    )

    /** Draws every widget and waits for the next change. Safe to run at any time. */
    fun refresh(context: Context): Unit = synchronized(LOCK) {
      val manager = AppWidgetManager.getInstance(context) ?: return@synchronized
      val ids = manager.getAppWidgetIds(ComponentName(context, DayWidget::class.java))
      if (ids.isEmpty()) return@synchronized
      val look = WidgetStore(context).plan?.let { look(it, Instant.now(), ZoneId.systemDefault()) }
      val views = WidgetViews(context, look?.cards.orEmpty())
      for (id in ids) manager.updateAppWidget(id, views.fitting(manager.getAppWidgetOptions(id)))
      wait(context, look?.until)
    }

    private fun wait(context: Context, until: Instant?) {
      val alarms = context.getSystemService(AlarmManager::class.java)
      if (until == null) return alarms.cancel(tick(context))
      val exact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()
      // Not one of the kinds that wake the phone. With the screen off nobody is looking, and
      // Android catches up as soon as it is on again.
      val kind = AlarmManager.RTC
      if (exact) {
        try {
          return alarms.setExact(kind, until.toEpochMilli(), tick(context))
        } catch (error: SecurityException) {
          Log.w("Daystrip", "Exact alarms were just turned off", error)
        }
      }
      alarms.set(kind, until.toEpochMilli(), tick(context))
    }

    private fun tick(context: Context) = PendingIntent.getBroadcast(
      context,
      0,
      Intent(context, DayWidget::class.java).setAction(TICK),
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )
  }
}
