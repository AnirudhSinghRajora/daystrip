package daystrip.widget

import android.content.Context
import java.time.Instant
import java.time.ZoneId

/** What a widget stands on. */
enum class Ground(val drawable: Int, val shade: (Shades) -> Int) {
  /** Nothing: it draws straight on the wallpaper. */
  BARE(android.R.color.transparent, Shades::surface),
  CARD(R.drawable.widget_card, Shades::surface),

  /** Shows between bands, so it stands out from them more than a card would. */
  SEAM(R.drawable.widget_seam, Shades::seam),
}

/** Every widget people can choose. Two families show the same things in different ways. */
enum class Kind(val provider: Class<out Widget>, val ground: Ground, val draw: Scene.() -> Unit) {
  WORDS_DAY(DayWidget::class.java, Ground.SEAM, Scene::dayInWords),
  WORDS_NOW(NowWidget::class.java, Ground.CARD, Scene::nowInWords),
  WORDS_FREE(FreeWidget::class.java, Ground.CARD, Scene::freeInWords),
  WORDS_WAITING(WaitingWidget::class.java, Ground.SEAM, Scene::waitingInWords),
  EDGE(EdgeWidget::class.java, Ground.BARE, Scene::edge),
  WORM_DAY(WormDayWidget::class.java, Ground.CARD, Scene::dayWithWorm),
  WORM_NOW(WormNowWidget::class.java, Ground.CARD, Scene::nowWithWorm),
  WORM_FREE(WormFreeWidget::class.java, Ground.CARD, Scene::freeWithWorm),
  WORM_WAITING(WormWaitingWidget::class.java, Ground.CARD, Scene::waitingWithWorm),
  WORM_CLOCK(WormClockWidget::class.java, Ground.BARE, Scene::clockWithWorm),
}

// Never rename these once released: widgets already on home screens would disappear.
class DayWidget : Widget(Kind.WORDS_DAY)
class NowWidget : Widget(Kind.WORDS_NOW)
class FreeWidget : Widget(Kind.WORDS_FREE)
class WaitingWidget : Widget(Kind.WORDS_WAITING)
class EdgeWidget : Widget(Kind.EDGE)
class WormDayWidget : Widget(Kind.WORM_DAY)
class WormNowWidget : Widget(Kind.WORM_NOW)
class WormFreeWidget : Widget(Kind.WORM_FREE)
class WormWaitingWidget : Widget(Kind.WORM_WAITING)
class WormClockWidget : Widget(Kind.WORM_CLOCK)
