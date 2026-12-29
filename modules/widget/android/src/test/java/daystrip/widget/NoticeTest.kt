package daystrip.widget

import org.junit.Assert.assertEquals
import org.junit.Test

class NoticeTest {
  private fun item(id: String, start: Int, minutes: Int = 30, done: Boolean = false) = Item(id, id, "", 0, start, minutes, done)

  @Test fun `names what comes after the task`() {
    val dinner = item("dinner", 535, 60)
    val call = item("call", 615)
    assertEquals(call, following(dinner, listOf(item("read", 700), call, dinner, item("before", 500))))
  }

  @Test fun `skips what is finished, and is quiet at the end of the day`() {
    val dinner = item("dinner", 535, 60)
    assertEquals(null, following(dinner, listOf(dinner, item("call", 615, done = true))))
  }

  @Test fun `small pictures are drawn apart from the words`() {
    assertEquals(listOf("Lunch " to false, "🍕" to true, " at 2" to false), parts("Lunch 🍕 at 2"))
    assertEquals(listOf("❤️" to true, " run " to false, "🏃🏽‍♀️" to true), parts("❤️ run 🏃🏽‍♀️"))
    assertEquals(listOf("☕" to true), parts("☕"))
    for (plain in listOf("Call Mum", "देर रात का खाना", "Pay 20 → 30 ✓")) assertEquals(listOf(plain to false), parts(plain))
  }

  @Test fun `a percent sign in a title stays where it is`() {
    assertEquals("Then 50% off at 9:05", fill("Then % at %", "50% off", "9:05"))
    assertEquals("until 9:55", fill("until %", "9:55"))
  }
}
