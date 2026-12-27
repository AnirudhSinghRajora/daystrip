package daystrip.reminders

import java.time.Instant
import java.time.LocalDate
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
)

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
