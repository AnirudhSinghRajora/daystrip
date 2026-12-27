package daystrip.widget

import org.junit.Assert.assertEquals
import org.junit.Test

class ShapeTest {
  @Test fun `each size gets the fullest layout that fits`() {
    assertEquals(Shape.TITLE, Shape.best(150f, 50f, 1f))
    assertEquals(Shape.TITLES, Shape.best(320f, 50f, 1f))
    assertEquals(Shape.SINGLE, Shape.best(150f, 70f, 1f))
    assertEquals(Shape.SIDE, Shape.best(320f, 70f, 1f))
    assertEquals(Shape.STACK, Shape.best(150f, 150f, 1f))
    assertEquals(Shape.TALL, Shape.best(150f, 190f, 1f))
    assertEquals(Shape.WIDE, Shape.best(320f, 190f, 1f))
  }

  @Test fun `large text falls back to a layout with fewer lines`() {
    assertEquals(Shape.STACK, Shape.best(150f, 190f, 1.3f))
    assertEquals(Shape.SIDE, Shape.best(320f, 190f, 2f))
    assertEquals(Shape.TITLES, Shape.best(320f, 70f, 1.5f))
  }

  @Test fun `something always shows`() {
    assertEquals(Shape.TITLE, Shape.best(40f, 20f, 2f))
  }
}
