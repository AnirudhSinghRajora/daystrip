package daystrip.widget

import android.graphics.Paint

/** Between two bands. The card shows through. */
private const val SEAM = 3f

/** Tasks as bands, each as tall as the task is long, with its name pulled to fill it. */
fun Scene.dayInWords() {
  val today = listOfNotNull(moment.current) + moment.ahead
  if (today.isEmpty() && moment.tomorrow.isEmpty()) return dayOver()
  val tomorrow = today.isEmpty()
  val head = if (tomorrow) 26 * s else 0f
  if (tomorrow) pen.text(pen.ink, words["tomorrow"], 16f, head * .72f, 13.5f * s, Scene.FULL_INK, true)

  val bands = (if (tomorrow) moment.tomorrow else today).take(maxOf(1, ((h - head) / (56 * s)).toInt()))
  says = bands.joinToString(". ") { "${it.title}, ${if (it == moment.current) countdown(it) else words.with("at", time(it.start))}" }
  bands(bands, head, { if (it == moment.current) moment.left else it.minutes }) { item ->
    val onNow = item == moment.current
    (if (onNow) words["now"] else time(item.start)) to amount(if (onNow) moment.left else item.minutes)
  }
}

private fun Scene.bands(items: List<Item>, top: Float, length: (Item) -> Int, labels: (Item) -> Pair<String, String>) {
  val heights = shareOut(items.map(length), h - top - SEAM * (items.size - 1), 20 * s)
  var y = top
  items.forEachIndexed { index, item ->
    val tall = heights[index]
    val size = 12.5f * s
    val (first, second) = labels(item)
    val two = tall >= size * 3
    val side = maxOf(pen.widthOf(first, size, true), if (two) pen.widthOf(second, size) else 0f)
    pen.color.save()
    pen.color.clipRect(0f, y, w, y + tall)
    pen.color.drawColor(item.color)
    pen.color.restore()
    val pad = minOf(10f, tall * .18f)
    pen.title(pen.color, item.title, 14f, y + pad, w - 14 - side - 22, tall - 2 * pad, BLOCK_INK)
    // The first one keeps clear of the rounded corner.
    val drop = if (y == 0f) 4f else 0f
    pen.text(pen.color, first, w - 13, if (two) y + pad + size * .76f + drop else y + tall / 2 + size * .36f, size, BLOCK_INK, true, Paint.Align.RIGHT)
    val lift = if (index == items.lastIndex) 4f else 0f
    if (two) pen.text(pen.color, second, w - 13, y + tall - pad - lift, size, BLOCK_INK, align = Paint.Align.RIGHT)
    y += tall + SEAM
  }
}

/** The current task, whose letters fade from the left as its time goes by. */
fun Scene.nowInWords() {
  recent?.takeIf { !it.placed }?.let { return finished(it) }
  val item = moment.current ?: moment.ahead.firstOrNull()
  if (item != null) {
    val onNow = item == moment.current
    val second = if (onNow) words.with("until", time(item.end)) else words.with("at", time(item.start))
    val left = if (onNow) moment.left.toFloat() / item.minutes else 1f
    return poster(item, item.title, countdown(item), second, left, buttons = onNow)
  }
  val first = moment.tomorrow.firstOrNull() ?: return dayOver()
  poster(first, first.title, words["tomorrow"], words.with("at", time(first.start)), 1f, buttons = false)
}

private fun Scene.finished(recent: Recent) {
  val item = recent.item
  says = "${words["done"]}, ${item.title}"
  cover(item.color)
  val foot = minOf(52 * s, h * .45f)
  pen.title(pen.color, words["done"], 16f, 14f, w - 32, h - foot - 22, BLOCK_INK)
  val tall = minOf(40f, foot - 8)
  val from = pill(w - 12, h - tall - 12, tall, words["undo"], item.color.mix(BLOCK_INK, .16f), undo(recent))
  pen.text(pen.color, item.title, 16f, h - 12 - tall / 2 + 5 * s, 14 * s, BLOCK_INK, most = from - 28)
}

private fun Scene.poster(item: Item, title: String, first: String, second: String, left: Float, buttons: Boolean) {
  says = "$title, $first, $second"
  cover(item.color)
  val low = h < 120 * s
  val big = (if (w > 200 && !low) 19 else 16) * s
  val small = 12.5f * s
  val side = if (low) maxOf(pen.widthOf(first, big, true), pen.widthOf(second, small)) else 0f
  // Beside the letters when it is too low for both, or one line below them if it is narrow too.
  val beside = low && w > 220 && side < w * .42f
  val under = low && !beside && h > 60 * s
  val foot = if (under) big * .9f + 4 else if (low) 0f else maxOf(52f, big + small + 18)
  val tick = if (buttons && low && beside && w > 300) 40f else 0f

  val (x, y) = 16f to if (low) minOf(16f, h * .18f) else 15f
  val wide = w - 32 - (if (beside) side + 16 else 0f) - (if (tick > 0) tick + 12 else 0f)
  val letters = pen.letters(title, x, y, wide, if (low) h - 2 * y - foot else h - foot - y - 6)
  if (letters.isEmpty) {
    pen.title(pen.color, title, x, y, wide, h - foot - 2 * y, BLOCK_INK)
  } else {
    pen.fill(pen.color, letters, BLOCK_INK.at(.24f))
    pen.color.save()
    pen.color.clipRect(x + wide * (1 - left), 0f, w, h)
    pen.fill(pen.color, letters, BLOCK_INK)
    pen.color.restore()
  }

  if (beside) {
    val right = w - 16 - (if (tick > 0) tick + 12 else 0f)
    pen.text(pen.color, first, right, h / 2 - 2 * s, big, BLOCK_INK, true, Paint.Align.RIGHT)
    pen.text(pen.color, second, right, h / 2 + small + 2 * s, small, BLOCK_INK, align = Paint.Align.RIGHT)
    if (tick > 0) tick(w - 14 - tick, (h - tick) / 2, tick, item)
  }
  if (under) pen.text(pen.color, first, x, h - y, big * .9f, BLOCK_INK, true, most = wide)
  if (low) return
  var right = w - 14
  if (buttons) {
    val size = 40f
    val top = h - 12 - size
    tick(right - size, top, size, item)
    right -= size + 8
    val more = "+${amount(5)}"
    val room = right - 16 - pen.widthOf(first, big, true) - 12
    if (pen.widthOf(more, 14 * minOf(s, 1.25f), true) + size * .8f < room) {
      right = pill(right, top, size, more, item.color.mix(BLOCK_INK, .16f), longer(item)) - 8
    }
  }
  pen.text(pen.color, first, 16f, h - 15 - small - 5, big, BLOCK_INK, true, most = right - 20)
  pen.text(pen.color, second, 16f, h - 15, small, BLOCK_INK, most = right - 20)
}

/** The next free time, and waiting tasks that would fit in it. */
fun Scene.freeInWords() {
  val gap = moment.gap
  val chip = 40 * s
  val chips = when {
    recent?.placed == true -> 1
    else -> minOf(moment.fitting.size, ((h - 104 * s) / (chip + 5)).toInt()).coerceAtLeast(0)
  }
  val foot = if (chips > 0) chips * (chip + 5) + 4 else 8f
  val begun = gap?.start == moment.now
  val (loud, line) = when {
    gap == null -> words["full"] to words["fullDay"]
    gap.end == null -> words["free"] to if (begun) words["restOfDay"] else words.with("fromThen", time(gap.start))
    w < 200 -> amount(gap.minutes) to
      if (begun) words.with("freeUntil", time(gap.end)) else words.with("freeAt", time(gap.start))
    else -> words.with("amountFree", amount(gap.minutes)) to
      if (begun) words.with("until", time(gap.end)) else words.with("freeFrom", time(gap.start), time(gap.end))
  }
  says = "$loud, $line"
  val size = 15 * s
  val room = h - foot - 14 - size - 14
  pen.title(pen.ink, loud, 15f, 14f, w - 30, maxOf(room, 12f), Scene.FULL_INK)
  pen.text(pen.ink, line, 15f, 14 + maxOf(room, 12f) + size + 5, size, Scene.FULL_INK, true, most = w - 30)
  var y = h - foot
  if (recent?.placed == true) return placed(recent, 8f, y, w - 16, chip)
  for (item in moment.fitting.take(chips)) {
    offer(item, 8f, y, w - 16, chip)
    y += chip + 5
  }
}

/** The inbox as bands, as tall as each task is long. */
fun Scene.waitingInWords() {
  val top = if (recent?.placed == true) 40 * s + 12 else 0f
  if (recent?.placed == true) placed(recent, 6f, 6f, w - 12, 40 * s)
  if (moment.inbox.isEmpty()) {
    if (top == 0f) nothing(words["noneWaiting"])
    return
  }
  val items = moment.inbox.take(maxOf(1, ((h - top) / (52 * s)).toInt()))
  says = "${words["waiting"]}: ${items.joinToString { "${it.title}, ${amount(it.minutes)}" }}"
  val heights = shareOut(items.map { it.minutes }, h - top - SEAM * (items.size - 1), 38 * s)
  var y = top
  items.forEachIndexed { index, item ->
    val tall = heights[index]
    val fits = place(item)
    val size = 12.5f * s
    val label = amount(item.minutes)
    val side = pen.widthOf(label, size, true)
    pen.color.save()
    pen.color.clipRect(0f, y, w, y + tall)
    pen.color.drawColor(item.color)
    pen.color.restore()
    val button = if (fits != null) 26f else 0f
    val pad = if (tall > 60) 11f else tall * .27f
    val below = tall > 62 * s
    val edge = if (below) maxOf(side, button) else side + if (button > 0) button + 6 else 0f
    pen.title(pen.color, item.title, 14f, y + pad, w - 14 - edge - 22, tall - 2 * pad, BLOCK_INK)
    val right = w - 12
    val drop = if (y == 0f) 5f else 0f
    if (below) pen.text(pen.color, label, right, y + 11 + size * .76f + drop, size, BLOCK_INK, true, Paint.Align.RIGHT)
    else pen.text(pen.color, label, right - (if (button > 0) button + 6 else 0f), y + tall / 2 + size * .36f, size, BLOCK_INK, true, Paint.Align.RIGHT)
    if (fits != null) {
      val cy = if (below) y + tall - 11 - button / 2 else y + tall / 2
      val cx = right - button / 2
      pen.dot(pen.color, cx, cy, button / 2, BLOCK_INK)
      pen.line(pen.color, cx - 5, cy, cx + 5, cy, 2.2f, item.color)
      pen.line(pen.color, cx, cy - 5, cx, cy + 5, 2.2f, item.color)
      tap(cx - button / 2, cy - button / 2, button, button, fits)
    }
    y += tall + SEAM
  }
}
