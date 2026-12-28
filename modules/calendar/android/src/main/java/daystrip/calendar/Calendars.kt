package daystrip.calendar

import android.Manifest
import android.content.ContentUris
import android.content.Context
import android.content.pm.PackageManager
import android.database.Cursor
import android.net.Uri
import android.provider.CalendarContract
import android.provider.CalendarContract.Attendees
import android.provider.CalendarContract.Instances
import java.util.Locale

/** Reads the phone's calendars. Everything here needs the permission, so check `allowed` first. */
class Calendars(private val context: Context) {
  // Kept here and not with the tasks, because calendar ids mean nothing on another phone.
  private val chosen = context.getSharedPreferences("daystrip.calendar", Context.MODE_PRIVATE)

  val allowed: Boolean
    get() = context.checkSelfPermission(Manifest.permission.READ_CALENDAR) == PackageManager.PERMISSION_GRANTED

  fun show(id: String, shown: Boolean) = chosen.edit().putBoolean(id, shown).apply()

  fun list(): List<Map<String, Any>> {
    val columns = arrayOf(
      CalendarContract.Calendars._ID,
      CalendarContract.Calendars.CALENDAR_DISPLAY_NAME,
      CalendarContract.Calendars.ACCOUNT_NAME,
      CalendarContract.Calendars.CALENDAR_COLOR,
      CalendarContract.Calendars.VISIBLE,
    )
    return read(CalendarContract.Calendars.CONTENT_URI, columns) { row ->
      val id = row.getString(0)
      mapOf(
        "id" to id,
        "name" to (row.getString(1) ?: ""),
        "account" to (row.getString(2) ?: ""),
        "color" to hex(row.getInt(3)),
        // Until someone chooses here, follow what they chose in their calendar app.
        "shown" to chosen.getBoolean(id, row.getInt(4) == 1),
      )
    }
  }

  /** What happens between two moments. A repeating event comes back once for each time. */
  fun events(from: Long, to: Long): List<Map<String, Any>> {
    val shown = list().filter { it["shown"] == true }.map { it["id"] }.toSet()
    val uri = Instances.CONTENT_URI.buildUpon()
      .let { ContentUris.appendId(it, from) }
      .let { ContentUris.appendId(it, to) }
      .build()
    val columns = arrayOf(
      Instances.EVENT_ID, Instances.BEGIN, Instances.END, Instances.TITLE, Instances.ALL_DAY,
      Instances.DISPLAY_COLOR, Instances.CALENDAR_ID, Instances.STATUS, Instances.SELF_ATTENDEE_STATUS,
    )
    return read(uri, columns) { row ->
      val called = row.getInt(7) != Instances.STATUS_CANCELED
      val going = row.getInt(8) != Attendees.ATTENDEE_STATUS_DECLINED
      if (!called || !going || row.getString(6) !in shown) return@read null
      mapOf(
        "event" to row.getString(0),
        "begin" to row.getLong(1).toDouble(),
        "end" to row.getLong(2).toDouble(),
        "title" to (row.getString(3) ?: ""),
        "allDay" to (row.getInt(4) == 1),
        "color" to hex(row.getInt(5)),
      )
    }
  }

  private fun <T : Any> read(uri: Uri, columns: Array<String>, make: (Cursor) -> T?): List<T> =
    context.contentResolver.query(uri, columns, null, null, null)?.use { row ->
      buildList { while (row.moveToNext()) make(row)?.let(::add) }
    } ?: emptyList()

  private fun hex(color: Int) = String.format(Locale.ROOT, "#%06X", color and 0xFFFFFF)
}
