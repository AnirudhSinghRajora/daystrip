package daystrip.calendar

import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

private const val DAY = 24 * 60

/** Some events are only a moment. They count as a little time, as in the app. */
private const val SHORTEST = 15

/** Time an event takes on one day, in wall-clock minutes from midnight. */
data class Busy(val start: Int, val end: Int)

/**
 * The same as calendarDay in src/domain, for when the app is closed. Null for an event on
 * another day, or one that covers the whole day and so leaves it free to plan.
 */
fun busyOn(date: LocalDate, begin: Instant, end: Instant, zone: ZoneId): Busy? {
  fun minuteOf(moment: Instant): Int {
    val local = moment.atZone(zone)
    val day = local.toLocalDate()
    return if (day < date) 0 else if (day > date) DAY else local.hour * 60 + local.minute
  }
  val (top, bottom) = minuteOf(begin) to minuteOf(end)
  val startsToday = begin.atZone(zone).toLocalDate() == date
  if (top == DAY || (bottom == 0 && !startsToday)) return null
  if (top == 0 && bottom == DAY) return null
  val minutes = maxOf(bottom - top, SHORTEST)
  val start = minOf(top, DAY - minutes)
  return Busy(start, start + minutes)
}
