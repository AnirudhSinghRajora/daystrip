package daystrip.widget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.text.format.DateFormat
import android.util.Log
import daystrip.calendar.Calendars
import java.time.Instant
import java.time.ZoneId

/** Draws widgets and waits for the next change. Safe to run at any time. */
class Refresh(private val context: Context) {
  private val manager: AppWidgetManager? = AppWidgetManager.getInstance(context)
  private val store = WidgetStore(context)
  private val now = Instant.now()
  private val plan = store.plan
  // Read each time, because calendars change while the app is closed. Not at all with no widget placed.
  private val moment by lazy {
    val zone = ZoneId.systemDefault()
    plan?.at(now, zone) { date -> Calendars(context).busy(date, zone) }
  }
  private val recent = store.recent?.takeIf { it.until > now.toEpochMilli() }

  fun all() {
    val placed = Kind.entries.associateWith { idsOf(it) }.filterValues { it.isNotEmpty() }
    for ((kind, ids) in placed) draw(kind, ids)
    wait(if (placed.isEmpty()) null else nextChange(moment, now))
  }

  fun widgets(kind: Kind, ids: IntArray) {
    draw(kind, ids)
    wait(nextChange(moment, now))
  }

  private fun idsOf(kind: Kind) =
    manager?.getAppWidgetIds(ComponentName(context, kind.provider)) ?: IntArray(0)

  private fun draw(kind: Kind, ids: IntArray) {
    val frame = Frame(context, kind, plan?.look, scene = ::scene.takeIf { moment != null })
    for (id in ids) manager?.updateAppWidget(id, frame.fitting(manager.getAppWidgetOptions(id)))
  }

  private fun scene(pen: Pen): Scene {
    val item = recent?.let { plan?.days?.get(moment!!.date)?.find { item -> item.id == it.id } }
    return Scene(pen, moment!!, store.words, DateFormat.is24HourFormat(context), item?.let { Recent(it, recent!!.placed) }, plan?.look)
  }

  private fun wait(next: Instant?) {
    val alarms = context.getSystemService(AlarmManager::class.java)
    // The offer to undo goes away before the minute is over.
    val until = listOfNotNull(next, recent?.let { Instant.ofEpochMilli(it.until) }).minOrNull()
    if (until == null) return alarms.cancel(tick())
    val exact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()
    // Not one of the kinds that wake the phone. With the screen off nobody is looking, and
    // Android catches up as soon as it is on again.
    val kind = AlarmManager.RTC
    if (exact) {
      try {
        return alarms.setExact(kind, until.toEpochMilli(), tick())
      } catch (error: SecurityException) {
        Log.w("Daystrip", "Exact alarms were just turned off", error)
      }
    }
    alarms.set(kind, until.toEpochMilli(), tick())
  }

  private fun tick() = PendingIntent.getBroadcast(
    context, 0, Intent(context, TickReceiver::class.java), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
  )
}
