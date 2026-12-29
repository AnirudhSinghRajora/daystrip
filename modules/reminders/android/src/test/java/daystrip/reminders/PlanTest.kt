package daystrip.reminders

import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Test

class PlanTest {
  private val india = ZoneId.of("Asia/Kolkata")
  private val newYork = ZoneId.of("America/New_York")
  private val day = LocalDate.of(2026, 12, 26)

  private fun reminder(at: Long, until: Long, date: LocalDate = day) =
    Reminder("$date|$at", "a", "Lunch", "", date, at, until)

  private fun at(time: String, zone: ZoneId = india) = LocalDateTime.parse(time).atZone(zone).toInstant()

  private fun planAt(time: String, vararg reminders: Reminder, zone: ZoneId = india, shown: Set<String> = emptySet()) =
    plan(reminders.toList(), shown, at(time, zone), zone)

  @Test fun `waits for later ones, soonest first`() {
    val lunch = reminder(780, 825)
    val gym = reminder(1080, 1140)
    val plan = planAt("2026-12-26T12:59:59", gym, lunch)
    assertEquals(emptyList<Reminder>(), plan.due)
    assertEquals(listOf(lunch to at("2026-12-26T13:00:00"), gym to at("2026-12-26T18:00:00")), plan.upcoming)
  }

  @Test fun `is due from the exact minute`() {
    val lunch = reminder(780, 825)
    assertEquals(listOf(lunch), planAt("2026-12-26T13:00:00", lunch).due)
  }

  @Test fun `shows a missed one while the task is still on, but not after`() {
    val lunch = reminder(780, 825)
    assertEquals(listOf(lunch), planAt("2026-12-26T13:44:59", lunch).due)
    assertEquals(Plan(emptyList(), emptyList()), planAt("2026-12-26T13:45:00", lunch))
  }

  @Test fun `never shows the same one twice`() {
    val lunch = reminder(780, 825)
    assertEquals(Plan(emptyList(), emptyList()), planAt("2026-12-26T13:05:00", lunch, shown = setOf(lunch.key)))
  }

  @Test fun `reaches back into the evening before`() {
    val early = reminder(-10, 5)
    assertEquals(listOf(early to at("2026-12-25T23:50:00")), planAt("2026-12-25T20:00:00", early).upcoming)
  }

  @Test fun `a task that crosses midnight is still on after it`() {
    val late = reminder(1430, 1470)
    assertEquals(listOf(late), planAt("2026-12-27T00:20:00", late).due)
  }

  @Test fun `seven stays seven after flying to another time zone`() {
    val seven = reminder(420, 450)
    val before = planAt("2026-12-25T20:00:00", seven).upcoming.single().second
    val after = plan(listOf(seven), emptySet(), at("2026-12-25T20:00:00"), newYork).upcoming.single().second
    assertEquals(at("2026-12-26T07:00:00"), before)
    assertEquals(at("2026-12-26T07:00:00", newYork), after)
  }

  @Test fun `seven stays seven on days when the clocks change`() {
    for (date in listOf(LocalDate.of(2026, 3, 8), LocalDate.of(2026, 11, 1))) {
      val seven = reminder(420, 450, date)
      val plan = plan(listOf(seven), emptySet(), at("${date.minusDays(1)}T20:00:00", newYork), newYork)
      assertEquals(at("${date}T07:00:00", newYork), plan.upcoming.single().second)
    }
  }

  @Test fun `a time the clocks skip still fires, once`() {
    // 2:30 doesn't exist in New York on 8 March 2026.
    val skipped = reminder(150, 180, LocalDate.of(2026, 3, 8))
    val plan = plan(listOf(skipped), emptySet(), at("2026-03-08T00:00:00", newYork), newYork)
    assertEquals(at("2026-03-08T03:30:00", newYork), plan.upcoming.single().second)
  }

  @Test fun `follows what was done on a widget`() {
    val lunch = reminder(780, 825)
    val gym = reminder(1080, 1140).copy(taskId = "b")
    val bike = reminder(900, 945).copy(taskId = "c")
    val hidden = setOf(taskOn("a", day))
    assertEquals(listOf(gym, bike), adjusted(listOf(lunch, gym), hidden, listOf(bike)))
    // The same task on another day still has its reminder.
    val tomorrow = reminder(780, 825, day.plusDays(1))
    assertEquals(listOf(tomorrow), adjusted(listOf(lunch, tomorrow), hidden, listOf(tomorrow)))
  }

  @Test fun `comes back ten minutes after it was put off, not after it came`() {
    val lunch = reminder(780, 825)
    val again = lunch.again(LocalDateTime.parse("2026-12-26T13:04:10"))
    assertEquals(794L, again.at)
    assertEquals(listOf(again to at("2026-12-26T13:14:00")), planAt("2026-12-26T13:04:10", lunch, again, shown = setOf(lunch.key)).upcoming)
  }

  @Test fun `comes back even if the task is over by then`() {
    val again = reminder(780, 785).again(LocalDateTime.parse("2026-12-26T13:03:00"))
    assertEquals(listOf(again), planAt("2026-12-26T13:13:00", again).due)
  }

  @Test fun `can be put off past midnight`() {
    val again = reminder(1430, 1470).again(LocalDateTime.parse("2026-12-26T23:55:00"))
    assertEquals(listOf(again to at("2026-12-27T00:05:00")), planAt("2026-12-26T23:55:00", again).upcoming)
  }

  @Test fun `putting it off twice leaves only the last time`() {
    val once = reminder(780, 825).again(LocalDateTime.parse("2026-12-26T13:00:00"))
    val twice = once.again(LocalDateTime.parse("2026-12-26T13:10:00"))
    assertEquals(listOf(twice), listOf(once).plusAgain(twice))
    assertEquals(800L, twice.at)
  }

  @Test fun `one that was put off follows its task`() {
    val lunch = reminder(780, 825)
    val again = lunch.again(LocalDateTime.parse("2026-12-26T13:00:00"))
    assertEquals(listOf(again.copy(title = "Late lunch")), stillWanted(listOf(again), listOf(lunch.copy(title = "Late lunch"))))
    // Moved, finished or deleted: the reminder it was about no longer exists.
    assertEquals(emptyList<Reminder>(), stillWanted(listOf(again), listOf(reminder(900, 945))))
    assertEquals(emptyList<Reminder>(), adjusted(listOf(again), setOf(taskOn("a", day)), emptyList()))
  }
}
