package daystrip.calendar

import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** The same cases as calendar.test.ts, so that the widgets and the app agree. */
class BusyTest {
  private val day = LocalDate.of(2026, 12, 29)
  private val india = ZoneId.of("Asia/Kolkata")
  private fun at(time: String) = LocalDateTime.parse(time).atZone(india).toInstant()
  private fun busy(from: String, to: String, date: LocalDate = day) = busyOn(date, at(from), at(to), india)

  @Test fun `an event takes its time on its own day only`() {
    assertEquals(Busy(630, 675), busy("2026-12-29T10:30", "2026-12-29T11:15"))
    assertNull(busy("2026-12-29T10:30", "2026-12-29T11:15", day.minusDays(1)))
    assertNull(busy("2026-12-29T10:30", "2026-12-29T11:15", day.plusDays(1)))
  }

  @Test fun `past midnight it is split between its days`() {
    assertEquals(Busy(1320, 1440), busy("2026-12-29T22:00", "2026-12-30T01:30"))
    assertEquals(Busy(0, 90), busy("2026-12-29T22:00", "2026-12-30T01:30", day.plusDays(1)))
  }

  @Test fun `ending at midnight leaves the next day alone`() {
    assertEquals(Busy(1320, 1440), busy("2026-12-29T22:00", "2026-12-30T00:00"))
    assertNull(busy("2026-12-29T22:00", "2026-12-30T00:00", day.plusDays(1)))
  }

  @Test fun `an event of no length takes a little time inside the day`() {
    assertEquals(Busy(0, 15), busy("2026-12-29T00:00", "2026-12-29T00:00"))
    assertEquals(Busy(1425, 1440), busy("2026-12-29T23:55", "2026-12-29T23:55"))
  }

  @Test fun `a day in the middle of a long event stays free`() =
    assertNull(busy("2026-12-28T15:00", "2026-12-30T11:00"))

  @Test fun `follows the clock where the phone is, also when it goes back`() {
    val (begin, end) = Instant.parse("2026-12-29T18:00:00Z") to Instant.parse("2026-12-29T19:00:00Z")
    assertEquals(Busy(1080, 1140), busyOn(day, begin, end, ZoneId.of("Europe/London")))
    assertEquals(Busy(1410, 1440), busyOn(day, begin, end, india))
    val night = Instant.parse("2026-10-25T00:30:00Z") to Instant.parse("2026-10-25T01:10:00Z")
    assertEquals(Busy(90, 105), busyOn(LocalDate.of(2026, 10, 25), night.first, night.second, ZoneId.of("Europe/London")))
  }
}
