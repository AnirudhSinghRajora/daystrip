package daystrip.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.Context
import android.os.Build
import android.os.Bundle
import android.util.SizeF
import android.view.View
import android.widget.RemoteViews

/** A clip drawable's level when all of it shows. */
private const val FULL = 10_000

/** Draws the widget. Colours and words come from the app, light and dark from resources. */
class WidgetViews(private val context: Context, private val cards: List<Shown>) {
  private val textScale = context.resources.configuration.fontScale

  fun fitting(options: Bundle): RemoteViews {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      return RemoteViews(
        Shape.entries.associate { SizeF(it.width.toFloat(), it.heightAt(textScale)) to draw(it) },
      )
    }
    fun size(key: String) = options.getInt(key).toFloat()
    val upright = Shape.best(
      size(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH),
      size(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT),
      textScale,
    )
    val sideways = Shape.best(
      size(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH),
      size(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT),
      textScale,
    )
    return RemoteViews(draw(sideways), draw(upright))
  }

  fun draw(shape: Shape): RemoteViews {
    val frame = when (shape) {
      Shape.TITLE, Shape.TITLES, Shape.SINGLE, Shape.SIDE -> R.layout.widget_side
      Shape.STACK -> R.layout.widget_stack
      Shape.TALL, Shape.WIDE -> R.layout.widget_tall
    }
    val views = RemoteViews(context.packageName, frame)
    openApp()?.let { views.setOnClickPendingIntent(android.R.id.background, it) }

    val first = cards.firstOrNull()
    views.removeAllViews(R.id.first)
    views.addView(
      R.id.first,
      if (first == null) message(context.getString(R.string.widget_stale))
      else card(first, shape, large = shape == Shape.TALL || shape == Shape.WIDE),
    )
    val second = cards.getOrNull(1).takeIf { shape != Shape.TITLE && shape != Shape.SINGLE }
    views.removeAllViews(R.id.second)
    views.setViewVisibility(R.id.second, if (second == null) View.GONE else View.VISIBLE)
    if (second != null) views.addView(R.id.second, card(second, shape, large = false))
    return views
  }

  private fun card(shown: Shown, shape: Shape, large: Boolean): RemoteViews {
    val (card, left, passed) = shown
    val color = card.color ?: return message(card.title)
    val views = RemoteViews(
      context.packageName,
      when {
        large -> R.layout.widget_card_large
        shape == Shape.TITLE || shape == Shape.TITLES -> R.layout.widget_card_title
        else -> R.layout.widget_card
      },
    )
    views.setInt(R.id.color, "setColorFilter", color)
    views.setInt(R.id.passed, "setImageLevel", (passed * FULL).toInt())
    views.setImageViewResource(R.id.icon, taskIcon(card.icon))
    views.setTextViewText(R.id.title, card.title)
    views.setTextViewText(
      R.id.line,
      when {
        left == null -> card.line
        large && shape == Shape.WIDE -> "$left, ${card.line}"
        else -> left
      },
    )
    if (shape == Shape.TITLE) views.setViewVisibility(R.id.icon, View.GONE)
    return views
  }

  private fun message(text: String) =
    RemoteViews(context.packageName, R.layout.widget_message).apply { setTextViewText(R.id.title, text) }

  private fun openApp() = context.packageManager.getLaunchIntentForPackage(context.packageName)
    ?.let { PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_IMMUTABLE) }
}
