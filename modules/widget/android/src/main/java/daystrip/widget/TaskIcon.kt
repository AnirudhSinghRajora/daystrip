package daystrip.widget

// Made by scripts/make-widget-icons.mjs.
fun taskIcon(name: String): Int = when (name) {
  "sun" -> R.drawable.ic_task_sun
  "coffee" -> R.drawable.ic_task_coffee
  "meal" -> R.drawable.ic_task_meal
  "work" -> R.drawable.ic_task_work
  "call" -> R.drawable.ic_task_call
  "study" -> R.drawable.ic_task_study
  "exercise" -> R.drawable.ic_task_exercise
  "walk" -> R.drawable.ic_task_walk
  "shopping" -> R.drawable.ic_task_shopping
  "home" -> R.drawable.ic_task_home
  "travel" -> R.drawable.ic_task_travel
  "music" -> R.drawable.ic_task_music
  "sleep" -> R.drawable.ic_task_sleep
  else -> R.drawable.ic_task_circle
}
