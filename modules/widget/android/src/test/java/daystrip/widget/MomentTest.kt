package daystrip.widget

import daystrip.calendar.Busy
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class MomentTest {
  private val day = LocalDate.of(2026, 12, 27)
  private val india = ZoneId.of("Asia/Kolkata")
  private fun item(id: String, start: Int, minutes: Int, done: Boolean = false) =
    Item(id, id, "circle", 0, start, minutes, done)

  private val report = item("report", 570, 90)
  private val call = item("call", 675, 15)
  private val lunch = item("lunch", 750, 45)
  private val bike = item("bike", 0, 45)
  private val plants = item("plants", 0, 15)
  private val plan = Plan(day.plusDays(1), mapOf(day to listOf(lunch, report, call)), listOf(plants, bike))

  private fun Plan.at(time: String) = at(LocalDateTime.parse(time).atZone(india).toInstant(), india)
  private fun Plan.on(now: Int) = Moment(this, day, now)

  @Test fun `knows what is on and what comes after`() {
    val moment = plan.at("2026-12-27T10:25:40")!!
    assertEquals(report, moment.current)
    assertEquals(35, moment.left)
    assertEquals(listOf(call, lunch), moment.ahead)
  }

  @Test fun `a task ends on its last minute`() {
    assertEquals(report, plan.on(659).current)
    assertNull(plan.on(660).current)
  }

  @Test fun `of two at once, the one that began last`() {
    val inside = item("inside", 600, 10)
    assertEquals(inside, plan.copy(days = mapOf(day to listOf(report, inside))).on(605).current)
  }

  @Test fun `free time comes after the current task`() {
    assertEquals(Gap(660, 675), plan.on(625).gap)
    assertEquals(listOf(plants), plan.on(625).fitting)
  }

  @Test fun `free time that has begun starts on a five`() {
    val moment = plan.on(692)
    assertEquals(Gap(692, 750), moment.gap)
    assertEquals(695, moment.gapStart)
    assertEquals(listOf(bike, plants), moment.fitting)
  }

  @Test fun `after the last task the day is open`() = assertEquals(Gap(795, null), plan.on(760).gap)

  @Test fun `a full evening has no free time`() {
    val late = item("late", 1200, 240)
    assertNull(plan.copy(days = mapOf(day to listOf(late))).on(1210).gap)
  }

  @Test fun `calendar events aren't free, but aren't tasks either`() {
    val moment = Moment(plan, day, 692, listOf(Busy(900, 960), Busy(720, 760)))
    assertEquals(Gap(692, 720), moment.gap)
    assertEquals(listOf(plants), moment.fitting)
    assertNull(moment.current)
    assertEquals(listOf(lunch), moment.ahead)
    assertEquals(Gap(795, 900), Moment(plan, day, 725, moment.busy).gap)
  }

  @Test fun `an event around a task leaves no gap inside it`() =
    assertEquals(Gap(900, null), Moment(plan, day, 700, listOf(Busy(690, 900))).gap)

  @Test fun `finished tasks leave their time free`() {
    val done = plan.with(listOf(Action("1", Action.Kind.DONE, "report", day)))
    assertNull(done.on(625).current)
    assertEquals(Gap(625, 675), done.on(625).gap)
  }

  @Test fun `more time stops at midnight`() {
    val late = item("late", 1400, 38)
    val moment = plan.copy(days = mapOf(day to listOf(late))).on(1410)
    assertEquals(40, moment.longer(late))
    assertEquals(95, plan.on(625).longer(report))
  }

  @Test fun `placing a task and taking it back`() {
    val place = Action("1", Action.Kind.PLACE, "bike", day, 695)
    val placed = plan.with(listOf(place))
    assertEquals(listOf(report, call, bike.copy(start = 695), lunch), placed.days[day])
    assertEquals(listOf(plants), placed.inbox)
    assertEquals(placed, placed.with(listOf(place)))
    val back = placed.with(listOf(Action("2", Action.Kind.UNPLACE, "bike", day)))
    assertEquals(listOf(report, call, lunch), back.days[day])
    assertEquals(listOf("bike", "plants"), back.inbox.map { it.id })
  }

  @Test fun `runs out, and doesn't show a day before it began`() {
    assertNull(plan.at("2026-12-29T09:00:00"))
    assertNull(plan.at("2026-12-26T09:00:00"))
  }

  @Test fun `counts minutes only while there is something to count to`() {
    val now = LocalDateTime.parse("2026-12-27T10:25:40").atZone(india).toInstant()
    val next = LocalDateTime.parse("2026-12-27T10:26:00").atZone(india).toInstant()
    assertEquals(next, nextChange(plan.on(625), now))
    val later = LocalDateTime.parse("2026-12-27T10:30:00").atZone(india).toInstant()
    assertEquals(later, nextChange(plan.copy(days = mapOf(day to emptyList())).on(625), now))
    val meeting = Moment(plan.copy(days = mapOf(day to emptyList())), day, 625, listOf(Busy(700, 730)))
    assertEquals(next, nextChange(meeting, now))
    assertNull(nextChange(null, now))
  }

  @Test fun `both kinds of clock`() {
    assertEquals(listOf("12:05", "1:00", "11:59"), listOf(5, 780, 1439).map { clockTime(it, false) })
    assertEquals(listOf("0:05", "13:00", "23:59"), listOf(5, 780, 1439).map { clockTime(it, true) })
  }
}
