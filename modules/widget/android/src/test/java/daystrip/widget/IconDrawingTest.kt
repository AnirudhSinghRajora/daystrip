package daystrip.widget

import org.junit.Assert.assertEquals
import org.junit.Test

class IconDrawingTest {
  @Test fun `reads moves, lines and curves`() {
    assertEquals(
      listOf(
        Stroke('M', listOf(3f, 2f)),
        Stroke('L', listOf(-0.5f, 9f)),
        Stroke('C', listOf(3f, 10.1f, 3.9f, 11f, 5f, 11f)),
      ),
      strokes("M3 2L-0.5 9C3 10.1 3.9 11 5 11"),
    )
  }

  @Test fun `leaves out what it can't read`() {
    assertEquals(listOf(Stroke('L', listOf(1f, 2f))), strokes("M3L1 2C1 2 3"))
    assertEquals(emptyList<Stroke>(), strokes(""))
    assertEquals(emptyList<Stroke>(), strokes("rocket"))
  }
}
