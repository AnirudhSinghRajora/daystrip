package daystrip.widget

import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.temporal.ChronoUnit

data class Card(
  val title: String,
  val line: String,
  val icon: String,
  /** Null for a message, which isn't a task. */
  val color: Int?,
  /** Wall-clock minutes from midnight, for a task happening now. */
  val from: Int?,
  val to: Int?,
)

data class Entry(val date: LocalDate, val at: Int, val cards: List<Card>)

data class Plan(val through: LocalDate, val left: List<String>, val entries: List<Entry>)

/** A card at one moment. */
data class Shown(
  val card: Card,
  /** Such as "24m left", for a task happening now. */
  val left: String?,
  /** How much of the task has gone, from 0 to 1. */
  val passed: Float,
)

data class Look(
  /** Empty if the plan has run out. */
  val cards: List<Shown>,
  /** When it stops being right. Null if there is nothing to wait for. */
  val until: Instant?,
)

/** What to show now, and until when. Everything about time is in here, so it can be tested. */
fun look(plan: Plan, now: Instant, zone: ZoneId): Look {
  val clock = now.atZone(zone)
  val today = clock.toLocalDate()
  val minute = clock.hour * 60 + clock.minute
  // Every date has an entry at midnight, so an older date means the plan has run out.
  val entry = plan.entries.lastOrNull { it.date == today && it.at <= minute }
  if (entry == null || today > plan.through) return Look(emptyList(), null)

  val cards = entry.cards.map { card ->
    if (card.from == null || card.to == null) return@map Shown(card, null, 0f)
    val passed = (minute - card.from).toFloat() / (card.to - card.from)
    Shown(card, plan.left.getOrNull(card.to - minute), passed.coerceIn(0f, 1f))
  }

  val nextMinute = now.truncatedTo(ChronoUnit.MINUTES).plus(1, ChronoUnit.MINUTES)
  if (cards.any { it.left != null }) return Look(cards, nextMinute)
  val next = plan.entries.firstOrNull { it.date > today || (it.date == today && it.at > minute) }
  // Not a fixed number of minutes from now: a clock change can come in between.
  val until = (next?.date ?: plan.through.plusDays(1)).atStartOfDay()
    .plusMinutes((next?.at ?: 0).toLong()).atZone(zone).toInstant()
  // When clocks go back, a wall-clock time can name a moment that has already been.
  return Look(cards, maxOf(until, nextMinute))
}
