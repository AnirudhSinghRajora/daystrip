package daystrip.widget

import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class PlanTest {
  private val london = ZoneId.of("Europe/London")
  private val sunday = LocalDate.parse("2026-12-27")

  private fun task(title: String, from: Int? = null, to: Int? = null) = Card(title, "", "sun", 1, from, to)

  private fun plan(date: LocalDate, vararg entries: Entry) =
    Plan(date.plusDays(1), List(61) { "$it left" }, entries.toList() + Entry(date.plusDays(1), 0, listOf(task("tomorrow"))))

  private val day = plan(
    sunday,
    Entry(sunday, 0, listOf(task("study"))),
    Entry(sunday, 600, listOf(task("study", 600, 660), task("lunch"))),
    Entry(sunday, 660, listOf(task("lunch"))),
  )

  private fun at(time: String, zone: ZoneId = london): Instant = LocalDateTime.parse(time).atZone(zone).toInstant()

  private fun titles(look: Look) = look.cards.map { it.card.title }

  @Test fun `before a task it waits for the start`() {
    val look = look(day, at("2026-12-27T08:15:30"), london)
    assertEquals(listOf("study"), titles(look))
    assertNull(look.cards[0].left)
    assertEquals(at("2026-12-27T10:00:00"), look.until)
  }

  @Test fun `during a task it counts each minute`() {
    val look = look(day, at("2026-12-27T10:15:30"), london)
    assertEquals(listOf("study", "lunch"), titles(look))
    assertEquals("45 left", look.cards[0].left)
    assertEquals(0.25f, look.cards[0].passed, 0.001f)
    assertNull(look.cards[1].left)
    assertEquals(at("2026-12-27T10:16:00"), look.until)
  }

  @Test fun `it changes in the very minute a task starts or ends`() {
    assertEquals("60 left", look(day, at("2026-12-27T10:00:00"), london).cards[0].left)
    assertEquals("1 left", look(day, at("2026-12-27T10:59:59"), london).cards[0].left)
    assertEquals(listOf("lunch"), titles(look(day, at("2026-12-27T11:00:00"), london)))
  }

  @Test fun `after the last change it waits for midnight`() {
    assertEquals(at("2026-12-28T00:00:00"), look(day, at("2026-12-27T20:00:00"), london).until)
    assertEquals(listOf("tomorrow"), titles(look(day, at("2026-12-28T00:00:00"), london)))
  }

  @Test fun `it says nothing once the plan has run out`() {
    assertEquals(at("2026-12-29T00:00:00"), look(day, at("2026-12-28T12:00:00"), london).until)
    assertEquals(Look(emptyList(), null), look(day, at("2026-12-29T00:00:00"), london))
  }

  @Test fun `times follow the phone to another time zone`() {
    val tokyo = ZoneId.of("Asia/Tokyo")
    assertEquals("30 left", look(day, at("2026-12-27T10:30:00", tokyo), tokyo).cards[0].left)
  }

  @Test fun `a clock change before the next task moves with it`() {
    // London skips from 1:00 to 2:00 on this night.
    val spring = LocalDate.parse("2027-03-28")
    val plan = plan(spring, Entry(spring, 0, listOf(task("run"))), Entry(spring, 420, listOf(task("run", 420, 450))))
    val until = look(plan, at("2027-03-28T00:30:00"), london).until
    assertEquals(at("2027-03-28T07:00:00"), until)
    assertEquals(Instant.parse("2027-03-28T06:00:00Z"), until)
  }

  @Test fun `when the clocks go back it never waits for a moment that has passed`() {
    val autumn = LocalDate.parse("2026-10-25")
    val plan = plan(autumn, Entry(autumn, 0, listOf(task("a"))), Entry(autumn, 90, listOf(task("b"))))
    // 1:10 for the second time. 1:30 first came round 40 minutes ago.
    val now = Instant.parse("2026-10-25T01:10:20Z")
    assertEquals(Instant.parse("2026-10-25T01:11:00Z"), look(plan, now, london).until)
  }
}
