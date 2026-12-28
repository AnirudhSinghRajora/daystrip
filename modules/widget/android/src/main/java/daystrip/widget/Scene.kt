package daystrip.widget

import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF

/** Something just done on a widget, for the few seconds it can be undone. */
data class Recent(val item: Item, val placed: Boolean)

/** Everything a widget draws from, and the parts that several of them share. */
class Scene(
  val pen: Pen,
  val moment: Moment,
  val words: Words,
  private val is24Hour: Boolean,
  val recent: Recent?,
  look: Look?,
) {
  /** Text on a task's colour. */
  val blockInk = look?.blockInk ?: Look.BLOCK_INK

  /** Quieter text on the ink layer. */
  val muted = FULL_INK.at(look?.muted ?: Look.MUTED)

  val w = pen.width
  val h = pen.height
  val s = pen.scale

  /** What a screen reader says for the whole widget. */
  var says = ""

  /** Whether it covers its card, which then only shows as a thin line around the corners. */
  var covered = false

  fun cover(color: Int) {
    covered = true
    pen.color.drawColor(color)
  }

  fun time(minutes: Int) = clockTime(minutes, is24Hour)
  fun amount(minutes: Int) = words.duration(minutes)

  /** Such as "35m left", or "in 50m" for one still to start. */
  fun countdown(item: Item) =
    if (item == moment.current) words.with("left", amount(moment.left)) else words.with("in", amount(item.start - moment.now))

  fun done(item: Item) =
    tapFor(words.with("finish", item.title), Action.Kind.DONE, item.id)
  fun longer(item: Item) =
    tapFor(words.with("extend", item.title), Action.Kind.LAST, item.id, moment.longer(item))
  fun place(item: Item): Pair<String, Action>? {
    val start = moment.gapStart ?: return null
    if (item !in moment.fitting) return null
    return tapFor(words.with("place", item.title, time(start)), Action.Kind.PLACE, item.id, start)
  }
  fun undo(recent: Recent) =
    tapFor(words["undo"], if (recent.placed) Action.Kind.UNPLACE else Action.Kind.UNDONE, recent.item.id)

  private fun tapFor(label: String, kind: Action.Kind, id: String, minutes: Int = 0) =
    label to Action("", kind, id, moment.date, minutes)

  fun tap(x: Float, y: Float, w: Float, h: Float, what: Pair<String, Action>) {
    // Never smaller than a fingertip, even where the drawing is.
    val (dx, dy) = maxOf(0f, 48 - w) / 2 to maxOf(0f, 48 - h) / 2
    val area = RectF(maxOf(0f, x - dx), maxOf(0f, y - dy), minOf(this.w, x + w + dx), minOf(this.h, y + h + dy))
    pen.taps += Tap(area, what.first, what.second)
  }

  /** A round button with a tick. */
  fun tick(x: Float, y: Float, size: Float, item: Item) {
    pen.dot(pen.color, x + size / 2, y + size / 2, size / 2, blockInk)
    pen.stroke(pen.color, Path().apply {
      moveTo(x + size * .32f, y + size * .52f)
      rLineTo(size * .13f, size * .13f)
      rLineTo(size * .24f, -size * .27f)
    }, size * .07f, item.color)
    tap(x, y, size, size, done(item))
  }

  /** A pill with a few words, ending at `right`. Returns where it begins. */
  fun pill(right: Float, y: Float, tall: Float, text: String, ground: Int, what: Pair<String, Action>): Float {
    val size = 14 * minOf(s, 1.25f)
    val wide = pen.widthOf(text, size, heavy = true) + tall * .8f
    pen.box(pen.color, right - wide, y, wide, tall, tall / 2, ground)
    pen.text(pen.color, text, right - wide / 2, y + tall / 2 + size * .36f, size, blockInk, true, Paint.Align.CENTER)
    tap(right - wide, y, wide, tall, what)
    return right - wide
  }

  /** A task that can be put on the day, as a pill the width of the widget. */
  fun offer(item: Item, x: Float, y: Float, wide: Float, tall: Float) {
    val size = 13.5f * s
    val base = y + tall / 2 + size * .36f
    val plus = minOf(tall * .4f, 18f)
    pen.box(pen.color, x, y, wide, tall, tall / 2, item.color)
    val end = x + wide - tall * .35f
    pen.line(pen.color, end - plus, y + tall / 2, end - plus * .2f, y + tall / 2, 2.4f, blockInk)
    pen.line(pen.color, end - plus * .6f, y + tall / 2 - plus * .4f, end - plus * .6f, y + tall / 2 + plus * .4f, 2.4f, blockInk)
    val room = end - plus - 14 - x - tall * .38f
    val amount = amount(item.minutes)
    val side = pen.widthOf(amount, size * .92f)
    // The name matters more than the length.
    val both = pen.fits(item.title, size, room - side) || room - side > 90 * s
    if (both) pen.text(pen.color, amount, end - plus - 7, base, size * .92f, blockInk, align = Paint.Align.RIGHT)
    pen.text(pen.color, item.title, x + tall * .38f, base, size, blockInk, true, most = if (both) room - side else room + 6)
    place(item)?.let { tap(x, y, wide, tall, it) }
  }

  /** What was just put on the day, with a way back. */
  fun placed(recent: Recent, x: Float, y: Float, wide: Float, tall: Float) {
    val size = 13.5f * s
    val base = y + tall / 2 + size * .36f
    pen.box(pen.color, x, y, wide, tall, tall / 2, recent.item.color)
    val undo = pen.text(pen.color, words["undo"], x + wide - tall * .4f, base, size, blockInk, true, Paint.Align.RIGHT)
    pen.line(pen.color, x + wide - tall * .4f - undo, base + 3, x + wide - tall * .4f, base + 3, 1.6f, blockInk)
    val room = wide - undo - tall
    val label = "${time(recent.item.start)}  ${recent.item.title}".takeIf { pen.fits(it, size, room) || room > 130 * s }
    pen.text(pen.color, label ?: recent.item.title, x + tall * .38f, base, size, blockInk, true, most = room)
    tap(x, y, wide, tall, undo(recent))
  }

  /** For a day with nothing to show. The worm has it off. */
  fun nothing(text: String, line: String = "") {
    says = "$text $line".trim()
    val size = 17 * s
    val small = 13 * s
    pen.text(pen.ink, text, 16f, 14 + size, size, FULL_INK, true, most = w - 32)
    if (line.isNotEmpty()) pen.text(pen.ink, line, 16f, 14 + size + small + 6, small, muted, most = w - 32)
    val top = 14 + size + if (line.isEmpty()) 0f else small + 6
    val base = h - minOf(18f, h * .1f)
    val thick = ((base - top) * .36f).coerceAtMost(minOf(30f, w * .14f))
    if (thick < 8) return
    val long = minOf(w - 32 - thick, thick * 7.5f)
    pen.worm(pen.color, 16f, 16 + long, base, thick, thick * 1.8f, WORM, asleep = true)
    pen.snore(pen.ink, 16 + long - thick * .4f, base - thick * 1.5f, thick * .8f, muted)
  }

  /** Nothing left today: what tomorrow starts with, if anything. */
  fun dayOver() {
    val first = moment.tomorrow.firstOrNull()
    nothing(
      words[if (moment.today.isEmpty()) "empty" else "allDone"],
      if (first == null) "" else "${words.with("tomorrowAt", time(first.start))}: ${first.title}",
    )
  }

  companion object {
    /** For the ink layer, where only the strength counts. */
    const val FULL_INK = 0xFF000000.toInt()
    const val WORM = 0xFFF6BC3B.toInt()

    /** The worm's eye, and text on white. The same in every theme, like the worm. */
    const val DARK = 0xFF10201A.toInt()
  }
}

/** Shares a height between tasks by their length, with none too low to read. */
fun shareOut(minutes: List<Int>, height: Float, least: Float): List<Float> {
  val low = mutableSetOf<Int>()
  while (true) {
    val rest = minutes.indices - low
    val room = height - least * low.size
    val total = rest.sumOf { minutes[it] }.toFloat()
    val short = rest.filter { minutes[it] * room / total < least }
    if (short.isEmpty() || rest.size == short.size) {
      return minutes.indices.map {
        if (rest.size == short.size) height / minutes.size else if (it in low) least else minutes[it] * room / total
      }
    }
    low += short
  }
}
