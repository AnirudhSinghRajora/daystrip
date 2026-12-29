package daystrip.reminders

import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId

/** A reminder at a wall-clock time, so it moves with the phone's clock and time zone. */
data class Reminder(
  val key: String,
  val taskId: String,
  val title: String,
  val body: String,
  val date: LocalDate,
  /** Minutes from midnight on [date]. Below zero is the evening before. */
  val at: Long,
  /** From here on it is too late to be useful. */
  val until: Long,
  /** Comes before the start, with another one to follow. */
  val early: Boolean = false,
)

/** Minutes until a reminder comes back when someone asks for more time. */
const val LATER = 10L
private const val AGAIN = "|again|"

/** The key it had when it came the first time. */
private val Reminder.first get() = key.substringBefore(AGAIN)

/** The same reminder once more. It comes even if the task is over by then, because they asked. */
fun Reminder.again(now: LocalDateTime): Reminder {
  // To the nearest minute, because reminders have no seconds.
  val at = Duration.between(date.atStartOfDay(), now.plusSeconds(30)).toMinutes() + LATER
  return copy(key = "$first$AGAIN$at", at = at, until = maxOf(until, at + LATER))
}

/** Adds one that comes back, in place of an earlier request for the same reminder. */
fun List<Reminder>.plusAgain(again: Reminder) = filter { it.first != again.first } + again

/** Those that should still come back after the app changed the list, with any new wording. */
fun stillWanted(again: List<Reminder>, reminders: List<Reminder>): List<Reminder> {
  val known = reminders.associateBy { it.key }
  return again.mapNotNull { item -> known[item.first]?.let { item.copy(title = it.title, body = it.body) } }
}

/** A task on a day, as [adjusted] knows it. */
fun taskOn(taskId: String, date: LocalDate) = "$taskId|$date"

/** The app's reminders, without those of finished tasks and with those of tasks just added. */
fun adjusted(reminders: List<Reminder>, hidden: Set<String>, extra: List<Reminder>): List<Reminder> {
  val known = reminders.map { it.key }.toSet()
  return (reminders + extra.filter { it.key !in known }).filter { taskOn(it.taskId, it.date) !in hidden }
}

data class Plan(
  /** To show now. Later than planned if the phone was off, but still useful. */
  val due: List<Reminder>,
  /** Still to come, soonest first, with the moment each one fires. */
  val upcoming: List<Pair<Reminder, Instant>>,
)

/** Decides what to show and what to wait for. Everything about time is in here, so it can be tested. */
fun plan(reminders: List<Reminder>, shown: Set<String>, now: Instant, zone: ZoneId): Plan {
  // Not a fixed number of minutes after midnight: a clock change can come in between.
  fun moment(date: LocalDate, minutes: Long): Instant =
    date.atStartOfDay().plusMinutes(minutes).atZone(zone).toInstant()

  val due = mutableListOf<Reminder>()
  val upcoming = mutableListOf<Pair<Reminder, Instant>>()
  for (reminder in reminders) {
    if (reminder.key in shown) continue
    val at = moment(reminder.date, reminder.at)
    if (at > now) {
      upcoming += reminder to at
    } else if (moment(reminder.date, reminder.until) > now) {
      due += reminder
    }
  }
  return Plan(due, upcoming.sortedBy { it.second })
}
