package daystrip.widget

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class LettersTest {
  /** As if every letter were half as wide as it is tall. */
  private fun lines(title: String, width: Float, height: Float) = breakTitle(title, width, height) { it.length * .5f }

  @Test fun `one line when it fits its shape`() = assertEquals(listOf("Write report"), lines("Write report", 300f, 50f))

  @Test fun `more lines in a taller box`() {
    assertEquals(listOf("Write", "report"), lines("Write report", 200f, 130f))
    assertEquals(listOf("Slides", "for the", "Thursday", "meeting"), lines("Slides for the Thursday meeting", 160f, 160f))
  }

  @Test fun `never lines too low to read`() = assertEquals(1, lines("Write a long report today", 60f, 20f).size)

  @Test fun `a title that is too long fills its lines from the top`() {
    val title = "Prepare the slides for the quarterly planning meeting on Thursday"
    val lines = lines(title, 60f, 60f)
    assertEquals(title, lines.joinToString(" "))
    // Only the last line runs over, and is cut short when drawn.
    assertTrue(lines.dropLast(1).all { it.length <= lines.last().length })
  }

  @Test(timeout = 2000) fun `many short words are split at once`() {
    val title = "a b ".repeat(20).trim()
    assertEquals(title, lines(title, 160f, 600f).joinToString(" "))
  }

  @Test fun `one long word stays whole`() = assertEquals(listOf("Donaudampfschiff"), lines("Donaudampfschiff", 100f, 200f))

  @Test fun `bands share a height by length`() =
    assertEquals(listOf(100f, 50f, 150f), shareOut(listOf(60, 30, 90), 300f, 20f))

  @Test fun `short tasks still get a readable band`() {
    val heights = shareOut(listOf(5, 10, 240, 60), 200f, 20f)
    assertEquals(200f, heights.sum(), .01f)
    assertEquals(listOf(20f, 20f), heights.take(2))
    assertTrue(heights[2] > heights[3])
  }

  @Test fun `bands stay equal when there is no room to differ`() =
    assertEquals(listOf(15f, 15f), shareOut(listOf(5, 60), 30f, 20f))
}
