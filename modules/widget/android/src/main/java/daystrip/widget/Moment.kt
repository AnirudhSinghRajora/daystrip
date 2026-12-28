package daystrip.widget

import daystrip.calendar.Busy
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.temporal.ChronoUnit

const val DAY = 24 * 60

/** How much longer a task gets each time, as in the app. */
private const val EXTRA = 5

/** Free time shorter than this isn't worth offering. */
private const val SHORTEST_GAP = 10

/** Free time. Without an end, nothing else is planned that day. */
data class Gap(val start: Int, val end: Int?) {
  val minutes get() = (end ?: DAY) - start
}

/**
 * The day at one moment, which is all a widget needs to draw itself. `busy` is time taken by the
 * phone's calendar. It is never something to do or finish, only time that isn't free.
 */
class Moment(plan: Plan, val date: LocalDate, val now: Int, val busy: List<Busy> = emptyList()) {
  val today = plan.days[date].orEmpty().sortedWith(ORDER)
  val inbox = plan.inbox

  /** The unfinished task happening now. If several are, the one that began last. */
  val current: Item? = today.filter { !it.done && now in it.start until it.end }
    .minWithOrNull(compareBy({ -it.start }, { it.end }))

  /** What is still to start, soonest first. */
  val ahead: List<Item> = today.filter { !it.done && it.start > now }
  val tomorrow: List<Item> =
    if (date < plan.through) plan.days[date.plusDays(1)].orEmpty().filter { !it.done }.sortedWith(ORDER) else emptyList()

  val left get() = current?.let { it.end - now } ?: 0

  /** The next free time, which may have begun. Null if the rest of the day is full. */
  val gap: Gap? = run {
    var start = now
    val taken = today.filter { !it.done }.map { Busy(it.start, it.end) } + busy
    for (time in taken.filter { it.end > now }.sortedBy { it.start }) {
      if (time.start - start >= SHORTEST_GAP) return@run Gap(start, time.start)
      start = maxOf(start, time.end)
    }
    Gap(start, null).takeIf { it.minutes >= SHORTEST_GAP }
  }

  /** When something put into the free time would start. On a five, unless it follows a task. */
  val gapStart: Int? = gap?.let { if (it.start == now) (now + 4) / 5 * 5 else it.start }

  /** Waiting tasks that fit in the free time. Longest first, to make good use of it. */
  val fitting: List<Item> = gap?.let { gap ->
    val room = (gap.end ?: DAY) - (gapStart ?: gap.start)
    inbox.filter { it.minutes <= room }.sortedByDescending { it.minutes }
  }.orEmpty()

  /** The length that gives the current task a little more time. It stops at midnight. */
  fun longer(item: Item) = maxOf(minOf(maxOf(item.end, now) + EXTRA, DAY) - item.start, item.minutes)

  private companion object {
    val ORDER = compareBy<Item>({ it.start }, { it.minutes }, { it.id })
  }
}

/** Null if the plan has run out, or the clock was set back to before it. */
fun Plan.at(now: Instant, zone: ZoneId, busyOn: (LocalDate) -> List<Busy> = { emptyList() }): Moment? {
  val clock = now.atZone(zone)
  val date = clock.toLocalDate()
  if (date > through || date < (days.keys.minOrNull() ?: date)) return null
  return Moment(this, date, clock.hour * 60 + clock.minute, busyOn(date))
}

/**
 * When the widgets stop being right. Every minute while they count something down, and
 * otherwise only as often as the clock's worm visibly moves.
 */
fun nextChange(moment: Moment?, now: Instant): Instant? {
  if (moment == null) return null
  val counting = moment.current != null || moment.ahead.isNotEmpty() || moment.busy.any { it.end > moment.now }
  val minutes = if (counting) 1 else 10 - moment.now % 10
  return now.truncatedTo(ChronoUnit.MINUTES).plus(minutes.toLong(), ChronoUnit.MINUTES)
}
