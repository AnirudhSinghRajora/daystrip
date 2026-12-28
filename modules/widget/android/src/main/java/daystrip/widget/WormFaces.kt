package daystrip.widget

import android.graphics.Paint

/** The least length the worm needs, for its thickness. Shorter closes its arch. */
private const val SHORTEST = 4.1f

/** As thick as the room allows, but thinner where a thick worm would reach past what it measures. */
private fun thickness(room: Float, reach: Float, most: Float) =
  minOf(room * .26f, most, maxOf(reach / SHORTEST, room * .17f)).coerceAtLeast(7f)

/** The hours around now on a ruler. The worm reaches from now to the end of the task. */
fun Scene.dayWithWorm() {
  val item = moment.current
  val next = moment.ahead.firstOrNull()
  val ahead = item ?: next ?: return dayOver()
  val low = h < 130 * s
  val floor = if (low) minOf(28f, h * .28f) else (h * .26f).coerceIn(50f, 96f)
  val ground = h - floor
  val size = (if (low) 15 else if (h > 260 && w > 200) 26 else 20) * s

  // Zoomed so the worm has room, and at least the next hour or so can be seen.
  val span = (if (item != null) moment.left else ahead.start - moment.now).coerceIn(5, 240)
  val share = if (w < 200 || item == null) .42f else .3f
  val scale = (w * share / span).coerceIn(w / 300, w / 75)
  val now = w * .3f
  fun at(minutes: Int) = now + (minutes - moment.now) * scale
  val (first, last) = moment.now - (now / scale).toInt() - 1 to moment.now + ((w - now) / scale).toInt() + 1

  for (event in moment.busy.filter { it.end > first && it.start < last }) {
    val (a, b) = at(event.start) + 1 to at(event.end) - 1
    pen.outline(pen.color, a, ground, maxOf(b, a + 4) - a, floor + 20, 8f, 2f, if (event.end <= moment.now) EVENT_EDGE.at(.5f) else EVENT_EDGE)
  }
  for (task in moment.today.filter { it.end > first && it.start < last }) {
    val (a, b) = at(task.start) + 1 to at(task.end) - 1
    val over = task.done || task.end <= moment.now
    val edge = maxOf(b, a + 3)
    pen.box(pen.color, a, ground, edge - a, floor + 20, 8f, if (over) task.color.at(.4f) else task.color)
    if (!over && now > a) {
      // The part that is over lets the card through.
      pen.color.save()
      pen.color.clipRect(a - 1, ground, now, h)
      pen.color.drawColor(0, android.graphics.PorterDuff.Mode.CLEAR)
      pen.box(pen.color, a, ground, edge - a, floor + 20, 8f, task.color.at(.4f))
      pen.color.restore()
    }
    val mark = if (low) 16f else floor * .4f
    val open = if (over) a else maxOf(a, now)
    if (minOf(edge, w) - open >= mark + 8) {
      pen.icon(pen.color, task.icon, if (open == now) open + 7 else (open + minOf(edge, w) - mark) / 2, ground + (floor - mark) / 2, mark)
    }
  }
  val title = 16 + size * .8f
  val under = title + 19 * s
  val head = if (low) title + 4 else under + 8
  val most = if (h > 260) 34f else 18f
  // Asleep, it ends before the next task begins.
  val until = at(ahead.start) - 6
  val resting = minOf(most, (ground - head) * .3f, (until - now) / 4.6f).coerceAtLeast(8f)
  val sleeps = until.coerceIn(now + resting * 4.6f, now + resting * 9)

  val step = if (scale > 1.6f) 5 else 15
  for (minute in (first / step) * step..last step step) {
    if (minute < 0 || minute > DAY || (item == null && at(minute) in now - 2..sleeps + 2)) continue
    val tall = if (minute % (step * 3) == 0) 9f else 5f
    pen.line(pen.ink, at(minute), ground, at(minute), ground - tall, 1.5f, Scene.FULL_INK)
  }
  pen.line(pen.ink, 0f, ground, w, ground, 2.5f, Scene.FULL_INK)

  if (item != null) {
    val thick = thickness(ground - head, at(item.end) - now, most)
    val end = maxOf(at(item.end), now + thick * SHORTEST)
    pen.worm(pen.ink, now, end, ground - 1, thick, minOf(ground - head, thick * 4), Scene.FULL_INK)
  } else {
    pen.worm(pen.color, now, sleeps, ground - 1, resting, resting * 1.8f, Scene.WORM, asleep = true)
    if (!low) pen.snore(pen.ink, sleeps - 4, ground - resting * 1.9f, resting * .9f, Scene.MUTED)
  }

  says = "${ahead.title}, ${countdown(ahead)}"
  // Only beside a title that is short enough to leave room for it.
  val spare = w - 32 - pen.widthOf(ahead.title, size, true) - 14
  val then = if (item != null && next != null && spare > w * .3f && !low) words.with("following", next.title) else ""
  if (low) {
    val left = pen.widthOf(countdown(ahead), 13.5f * s)
    pen.text(pen.ink, ahead.title, 16f, title, size, Scene.FULL_INK, true, most = w - 44 - left)
    pen.text(pen.ink, countdown(ahead), w - 16, title, 13.5f * s, Scene.MUTED, align = Paint.Align.RIGHT)
    return
  }
  pen.text(pen.ink, ahead.title, 16f, title, size, Scene.FULL_INK, true, most = w - 32)
  pen.text(pen.ink, countdown(ahead), 16f, under, 13.5f * s, Scene.MUTED, most = w - 32)
  if (then.isNotEmpty()) pen.text(pen.ink, then, w - 16, title, 13.5f * s, Scene.MUTED, align = Paint.Align.RIGHT, most = spare)
}

/** A task on a ruler of its own length. The worm measures what is left of it. */
fun Scene.nowWithWorm() {
  recent?.takeIf { !it.placed }?.let { return finishedWithWorm(it) }
  val item = moment.current ?: moment.ahead.firstOrNull() ?: return dayOver()
  val onNow = item == moment.current
  says = "${item.title}, ${countdown(item)}"
  cover(item.color)
  val low = h < 130 * s
  val floor = if (low) 16f else (h * .175f).coerceIn(34f, 64f)
  val ground = h - floor
  val (x0, x1) = 14f to w - 14
  pen.color.save()
  pen.color.clipRect(0f, ground, w, h)
  pen.color.drawColor(item.color.mix(BLOCK_INK, .13f))
  pen.color.restore()
  val step = if (item.minutes > 100) 15 else 5
  val scale = (x1 - x0) / item.minutes
  for (minute in 0..item.minutes step step) {
    val x = x1 - (item.minutes - minute) * scale
    pen.line(pen.color, x, ground, x, ground + if (minute % (step * 3) == 0) floor * .4f else floor * .22f, 1.5f, BLOCK_INK)
  }

  val big = (if (low) 24 else 32) * s
  val small = 13f * s
  val time = amount(if (onNow) moment.left else item.start - moment.now)
  val button = if (onNow && h >= 110 && pen.widthOf(time, big, true) < w - 76) 40f else 0f
  val head = 16 + big * .74f
  val shown = pen.text(pen.color, if (onNow) time else words.with("in", time), 14f, head, if (onNow) big else big * .72f, BLOCK_INK, true, most = w - 28 - button)
  // On a low widget the worm stands beside the words, once it is short enough.
  val reach = if (onNow) moment.left * scale else x1 - x0
  val wide = pen.widthOf(time, big, true)
  val both = low && head + small + 9 < ground && reach < x1 - x0 - maxOf(wide, pen.widthOf(item.title, small)) - 12
  val beside = both || (ground - head < 28 && reach < x1 - x0 - wide - 12)
  val below = ground - head - small - 14
  val titled = !low || both || below > 40
  // With no room under the time, the name goes next to it.
  val clear = w - 28 - shown - 14 - if (beside) reach + 12 else 0f
  if (titled) pen.text(pen.color, item.title, 14f, head + small + 5, small, BLOCK_INK, most = w - 28 - button)
  else if (clear > 50 * s) {
    val (x, align) = if (beside) 14 + shown + 14 to Paint.Align.LEFT else w - 14 to Paint.Align.RIGHT
    pen.text(pen.color, item.title, x, head, small, BLOCK_INK, align = align, most = clear)
  }
  if (button > 0) {
    tick(w - 12 - button, 12f, button, item)
    if (w > 250) pill(w - 20 - button, 12f, button, "+${amount(5)}", item.color.mix(BLOCK_INK, .16f), longer(item))
  }

  val room = if (beside) ground - 14 else if (titled) below else ground - head - 5
  if (room < 20) return
  val thick = thickness(room, reach, 34f)
  // The closer its feet, the higher it has to arch.
  val tall = (thick * 5.2f - reach * .16f).coerceIn(thick * 2.9f, maxOf(thick * 2.9f, minOf(room, thick * 4.2f)))
  val long = maxOf(reach, thick * SHORTEST)
  pen.worm(pen.color, x1 - long, x1, ground, thick, minOf(tall, room), BLOCK_INK)
  eye(x1, ground, thick, minOf(tall, room), item.color)
}

/** Fills the hole left for the eye. */
private fun Scene.eye(x1: Float, ground: Float, thick: Float, tall: Float, color: Int) =
  pen.dot(pen.color, x1 - thick / 2, ground - thick / 2 - 60 * (tall - thick) / 154, thick * .27f, color)

private fun Scene.finishedWithWorm(recent: Recent) {
  val item = recent.item
  says = "${words["done"]}, ${item.title}"
  cover(item.color)
  val big = 28 * s
  pen.text(pen.color, words["done"], 14f, 16 + big * .74f, big, BLOCK_INK, true, most = w - 28)
  pen.text(pen.color, item.title, 14f, 16 + big * .74f + 18 * s, 13 * s, BLOCK_INK, most = w - 28)
  pill(w - 12, h - 52, 40f, words["undo"], item.color.mix(BLOCK_INK, .16f), undo(recent))
  // It has earned a rest.
  val ground = h - 64
  val room = ground - (16 + big * .74f + 24 * s)
  val thick = minOf(room * .4f, (w - 28) / 5.5f, 34f)
  if (thick >= 8) pen.worm(pen.color, 14f, 14 + minOf(w - 28, thick * 9), ground, thick, thick * 1.8f, BLOCK_INK, asleep = true, lid = item.color)
}

private fun Scene.napping(title: String, line: String) {
  val big = (if (h < 130 * s) 19 else 24) * s
  val head = 16 + big * .74f
  pen.text(pen.ink, title, 14f, head, big, Scene.FULL_INK, true, most = w - 28)
  pen.text(pen.ink, line, 14f, head + 19 * s, 13.5f * s, Scene.MUTED, most = w - 28)
  if (says.isEmpty()) says = "$title $line".trim()
}

/** Free time. The worm sleeps through it, and is as long as the time is. */
fun Scene.freeWithWorm() {
  val gap = moment.gap
  val begun = gap?.start == moment.now
  when {
    gap == null -> napping(words["full"], words["fullDay"])
    gap.end == null -> napping(words["free"], if (begun) words["restOfDay"] else words.with("fromThen", time(gap.start)))
    else -> napping(words.with("amountFree", amount(gap.minutes)), if (begun) words.with("until", time(gap.end)) else words.with("freeFrom", time(gap.start), time(gap.end)))
  }
  val chip = 38 * s
  val placed = recent?.takeIf { it.placed }
  // Room for the worm comes first.
  val chips = ((h - 130 * s) / (chip + 5)).toInt().coerceIn(0, if (placed != null) 1 else moment.fitting.size)
  val low = h < 130 * s
  val ground = if (chips > 0) h - 14 - chips * (chip + 5) else if (low) h - 9 else h - 24
  for (index in 0 until chips) {
    val y = h - 8 - chip - (chips - 1 - index) * (chip + 5)
    if (placed != null) placed(placed, 8f, y, w - 16, chip) else offer(moment.fitting[index], 8f, y, w - 16, chip)
  }
  val top = 16 + (if (low) 19 else 24) * s * .74f + (if (low) 21 else 25) * s
  val room = ground - top
  if (gap == null || room < 16) return
  val thick = (room * .42f).coerceIn(8f, minOf(38f, w * .13f))
  val long = maxOf((gap.minutes / 120f).coerceAtMost(1f) * (w - 28 - thick), thick * 4.6f)
  pen.line(pen.ink, 14f, ground + 1, w - 14, ground + 1, 2.2f, Scene.FULL_INK)
  pen.worm(pen.color, 14f, 14 + long, ground, thick, thick * 1.8f, Scene.WORM, asleep = true)
  if (room > thick * 2.2f) pen.snore(pen.ink, 14 + long - thick * .3f, ground - thick * 1.35f, thick * .75f, Scene.MUTED)
}

/** Waiting tasks as sticks of their own length. The worm is measuring the top one. */
fun Scene.waitingWithWorm() {
  val placed = recent?.takeIf { it.placed }
  val head = 16 + 15 * s * .76f
  if (moment.inbox.isEmpty() && placed == null) return nothing(words["noneWaiting"])
  pen.text(pen.ink, words["waiting"], 14f, head, 15 * s, Scene.FULL_INK, true, most = w - 28)
  val row = 34 * s
  val bottom = h - 10
  val rows = ((bottom - head - 44) / (row + 4)).toInt().coerceAtLeast(1)
  val items = moment.inbox.take(if (placed == null) rows else rows - 1)
  says = "${words["waiting"]}: ${items.joinToString { "${it.title}, ${amount(it.minutes)}" }}"
  // Up to an hour is measured against an hour, unless large text needs the room.
  val scale = (w - 24) / maxOf(if (s > 1.3f) 15 else 60, items.maxOfOrNull { it.minutes } ?: 60)
  val size = 13 * s
  var y = bottom
  if (placed != null) {
    y -= row
    placed(placed, 10f, y, w - 20, row)
    y -= 4
  }
  // Newest on top, where the worm is.
  for (item in items.reversed()) {
    y -= row
    val fits = place(item)
    val mark = minOf(row * .5f, 20f)
    val gap = minOf((row - mark) / 2, 10f)
    val lead = mark + 2 * gap
    // Too narrow for a name beside a square: only the stick then, at its true length.
    val narrow = w < 150 * s && s < 1.3f
    val wide = maxOf(item.minutes * scale, if (narrow) 8f else row)
    val end = w - 12 - if (fits != null) 24 else 0
    pen.box(pen.color, 12f, y, minOf(wide, w - 24), row, minOf(9f, wide / 2), item.color)
    if (wide >= row) pen.icon(pen.color, item.icon, 12 + gap, y + (row - mark) / 2, mark)
    val inside = 12 + lead + pen.widthOf(item.title, size, true) + 8 <= 12 + wide
    val base = y + row / 2 + size * .36f
    if (inside) pen.text(pen.color, item.title, 12 + lead, base, size, BLOCK_INK, true)
    else if (end - 24 - wide > (if (narrow) 30 else 44) * s) pen.text(pen.ink, item.title, 12 + wide + 8, base, size, Scene.FULL_INK, true, most = end - 24 - wide)
    else pen.text(pen.color, item.title, 12 + lead, base, size, BLOCK_INK, true, most = wide - lead - 6)
    if (fits != null) {
      val (cx, cy) = w - 22 to y + row / 2
      val on = if (12 + wide > cx - 8) pen.color else pen.ink
      pen.line(on, cx - 6, cy, cx + 6, cy, 2.4f, BLOCK_INK)
      pen.line(on, cx, cy - 6, cx, cy + 6, 2.4f, BLOCK_INK)
      tap(w - 44, y, 44f, row, fits)
    }
    y -= 4
  }
  val top = items.firstOrNull() ?: return
  val room = y - head - 6
  if (room < 24) return
  val stick = maxOf(top.minutes * scale, row).coerceAtMost(w - 24)
  val thick = thickness(room, stick, 26f)
  val long = maxOf(stick, thick * SHORTEST)
  pen.worm(pen.ink, 12f, 12 + long, y + 3, thick, minOf(room, thick * 4f), Scene.FULL_INK)
  val note = amount(top.minutes) + if (top in moment.fitting) ", ${words["fits"]}" else ""
  if (long + 20 + pen.widthOf(note, 12 * s) < w - 12) pen.text(pen.ink, note, w - 12, y - 4, 12 * s, Scene.MUTED, align = Paint.Align.RIGHT)
}
