package daystrip.widget

import java.time.LocalDate

/** A task on a day. Times are wall-clock minutes from midnight. */
data class Item(
  val id: String,
  val title: String,
  /** Its drawing, or empty if there is none. */
  val icon: String,
  val color: Int,
  val start: Int,
  val minutes: Int,
  val done: Boolean = false,
  /** Minutes before the start for an early reminder, 0 for only at the start, null for none. */
  val remind: Int? = null,
) {
  val end get() = start + minutes
}

/** What the app last handed over. */
data class Plan(
  /** The last date it covers. */
  val through: LocalDate,
  val days: Map<LocalDate, List<Item>>,
  /** Tasks with no time yet, newest first. Their start means nothing. */
  val inbox: List<Item>,
  /** Null in a plan from a version without themes. The colours in `res` are used then. */
  val look: Look? = null,
  val reminders: ReminderLook = ReminderLook.BLOCK,
)

/** How reminders look, as chosen in the app. */
enum class ReminderLook { BLOCK, SIMPLE, STRIP }

/** Something done on a widget that the app hasn't saved yet. Each can safely be repeated. */
data class Action(
  val key: String,
  val kind: Kind,
  /** The task it is about. */
  val id: String,
  val date: LocalDate,
  /** The new length for LAST, the start for PLACE. */
  val minutes: Int = 0,
) {
  enum class Kind { DONE, UNDONE, LAST, PLACE, UNPLACE }
}

/** The plan as it is with these done. The app does the same to what it saves. */
fun Plan.with(actions: List<Action>): Plan = actions.fold(this) { plan, action -> plan.with(action) }

private fun Plan.with(action: Action): Plan {
  val day = days[action.date].orEmpty()
  fun change(change: (Item) -> Item) =
    copy(days = days + (action.date to day.map { if (it.id == action.id) change(it) else it }))
  return when (action.kind) {
    Action.Kind.DONE -> change { it.copy(done = true) }
    Action.Kind.UNDONE -> change { it.copy(done = false) }
    Action.Kind.LAST -> change { it.copy(minutes = action.minutes) }
    Action.Kind.PLACE -> {
      val item = inbox.find { it.id == action.id } ?: return this
      copy(
        days = days + (action.date to (day + item.copy(start = action.minutes)).sortedBy { it.start }),
        inbox = inbox - item,
      )
    }
    Action.Kind.UNPLACE -> {
      val item = day.find { it.id == action.id } ?: return this
      copy(days = days + (action.date to day - item), inbox = listOf(item) + inbox)
    }
  }
}
