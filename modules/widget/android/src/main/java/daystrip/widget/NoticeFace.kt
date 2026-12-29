package daystrip.widget

import android.graphics.Paint
import daystrip.reminders.R as Reminders
import daystrip.reminders.Reminder

/** As tall as Android lets a folded notification be. */
private const val FOLDED = 48f

/** How much of the day the strip shows, in minutes. */
private const val AHEAD = 3 * 60
private const val TRACK = 0x33808080

/** Draws a reminder. Everything on it stays true while it waits, so it gives times and never a countdown. */
class NoticeFace(
  private val reminder: Reminder,
  /** Null for a test, and when the app hasn't been opened for weeks. */
  private val item: Item?,
  private val day: List<Item>,
  private val words: Words,
  private val is24Hour: Boolean,
  private val blockInk: Int,
) {
  val color = item?.color ?: Scene.WORM

  private val start = item?.start ?: reminder.at.toInt()
  private val following = if (item == null) null else following(item, day)

  /** Such as "until 9:55", or "at 8:55" before it starts. */
  private val whenever = when {
    item == null -> ""
    reminder.early -> words.with("at", time(item.start))
    else -> words.with("until", time(item.end))
  }
  val next = following?.let { words.with("thenAt", it.title, time(it.start)) }.orEmpty()
  val says = listOf(reminder.title, reminder.body, next).filter { it.isNotEmpty() }.joinToString(". ")

  private fun time(minutes: Int) = clockTime(minutes, is24Hour)
  private fun length() = if (item == null) "" else words.duration(item.minutes)

  /** Folded ones can't grow with the text, so theirs grows less. */
  private fun scale(pen: Pen, open: Boolean) = if (open) pen.scale else minOf(pen.scale, 1.2f)

  private fun icon(pen: Pen, x: Float, y: Float, size: Float) =
    if (item == null) pen.drawable(pen.color, Reminders.drawable.ic_reminder, x, y, size, blockInk)
    else pen.icon(pen.color, item.icon, x, y, size, blockInk)

  /** The task's icon on its colour. */
  fun tile(pen: Pen, x: Float, y: Float, size: Float) {
    pen.box(pen.color, x, y, size, size, size * .28f, color)
    icon(pen, x + size * .22f, y + size * .22f, size * .56f)
  }

  // The block

  private fun titleSize(pen: Pen, open: Boolean) = (if (open) 19f else 16.5f) * scale(pen, open)
  private fun asideText(open: Boolean) = if (open) length() else whenever
  private fun titleLines(pen: Pen, room: Float, open: Boolean) =
    pen.lines(reminder.title, titleSize(pen, open), room, if (open) 2 else 1)

  fun asideWidth(pen: Pen, open: Boolean) =
    asideText(open).let { if (it.isEmpty()) 1f else pen.widthOf(it, 14 * scale(pen, open)) + 24 }

  fun height(pen: Pen, width: Float, open: Boolean): Float {
    if (!open) return FOLDED
    val s = scale(pen, true)
    val titles = titleLines(pen, width - asideWidth(pen, true) - 46, true).size
    return 30 + titles * 23 * s + 19 * s + if (next.isEmpty()) 0f else 24 * s
  }

  fun aside(pen: Pen, open: Boolean) {
    val size = 14 * scale(pen, open)
    val base = if (open) 13 + titleSize(pen, true) * .92f else pen.height / 2 + size * .36f
    pen.text(pen.color, asideText(open), pen.width - 14, base, size, blockInk, align = Paint.Align.RIGHT)
  }

  fun block(pen: Pen, open: Boolean) {
    val s = scale(pen, open)
    val size = titleSize(pen, open)
    val room = pen.width - 46
    if (!open) {
      icon(pen, 13f, pen.height / 2 - 11, 22f)
      pen.text(pen.color, reminder.title, 45f, pen.height / 2 + size * .36f, size, blockInk, true, most = room)
      return
    }
    icon(pen, 13f, 13 + size * .5f - 10, 22f)
    var y = 13 + size * .92f
    for (line in titleLines(pen, room, true)) {
      pen.text(pen.color, line, 45f, y, size, blockInk, true, most = room)
      y += 23 * s
    }
    y -= 2 * s
    pen.text(pen.color, reminder.body, 45f, y, 14 * s, blockInk, most = room)
    if (next.isNotEmpty()) pen.text(pen.color, next, 45f, y + 24 * s, 14 * s, blockInk, most = room)
  }

  // The day strip

  fun stripHeight(pen: Pen, open: Boolean) = if (open) 40 + 14 + 38 + 17 * scale(pen, true) else FOLDED

  fun strip(pen: Pen, open: Boolean) {
    val s = scale(pen, open)
    if (!open) {
      val size = 16 * s
      val beside = whenever.takeIf { it.isNotEmpty() && pen.width - pen.widthOf(it, 13 * s) - 10 >= 90 }.orEmpty()
      val room = pen.width - if (beside.isEmpty()) 0f else pen.widthOf(beside, 13 * s) + 10
      val wide = pen.text(pen.ink, reminder.title, 0f, size, size, Scene.FULL_INK, true, most = room)
      if (beside.isNotEmpty()) pen.text(pen.ink, beside, wide + 8, size, 13 * s, Scene.FULL_INK.at(Look.MUTED))
      return hours(pen, 27f, FOLDED - 27)
    }
    tile(pen, 0f, 0f, 40f)
    val size = 18 * minOf(s, 1.25f)
    pen.text(pen.ink, reminder.title, 51f, 17f, size, Scene.FULL_INK, true, most = pen.width - 51)
    pen.text(pen.ink, reminder.body, 51f, 36f, 13 * minOf(s, 1.25f), Scene.FULL_INK.at(Look.MUTED), most = pen.width - 51)
    hours(pen, 54f, 38f)
    val scale = pen.width / span
    val label = 11.5f * s
    var last = -1f
    for (hour in (from + 59) / 60..(from + span) / 60) {
      val x = (hour * 60 - from) * scale
      val text = time(hour * 60)
      val half = pen.widthOf(text, label) / 2
      if (x - half < last || x - half < 0 || x + half > pen.width) continue
      pen.text(pen.ink, text, x, 54 + 38 + 13 * s, label, Scene.FULL_INK.at(Look.MUTED), align = Paint.Align.CENTER)
      last = x + half + 8
    }
  }

  private val from = start - 10
  private val span = maxOf(AHEAD, (item?.minutes ?: 0) + 70)

  /** The task and what comes after it. Its own colour stays strong, and the others step back. */
  private fun hours(pen: Pen, y: Float, tall: Float) = pen.within(0f, y, pen.width, tall, 8f) {
    pen.box(pen.color, 0f, y, pen.width, tall, 0f, TRACK)
    val scale = pen.width / span
    for (other in day.filter { it.end > from && it.start < from + span && it.id != item?.id && !it.done } + listOfNotNull(item)) {
      val mine = other.id == item?.id
      val inset = if (mine) 0f else tall * .16f
      val x = (other.start - from) * scale + 1
      val wide = maxOf(other.minutes * scale - 2, 4f)
      pen.box(pen.color, x, y + inset, wide, tall - 2 * inset, 6f, other.color)
      val mark = minOf(18f, tall - 12)
      if (mark >= 14 && wide > mark + 8) pen.icon(pen.color, other.icon, x + (wide - mark) / 2, y + (tall - mark) / 2, mark, blockInk)
    }
  }
}

/** The next unfinished task that day. */
fun following(item: Item, day: List<Item>): Item? =
  day.filter { it.id != item.id && !it.done && it.start > item.start }.minWithOrNull(compareBy({ it.start }, { it.end }))
