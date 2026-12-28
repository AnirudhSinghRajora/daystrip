import AudioToolbox
import ExpoModulesCore

// Not yet run on an iPhone.
public class SoundsModule: Module {
  private var done: SystemSoundID = 0
  private var timeUp: SystemSoundID = 0

  public func definition() -> ModuleDefinition {
    Name("DaystripSounds")

    OnCreate {
      guard let folder = Bundle.main.url(forResource: "DaystripSounds", withExtension: "bundle")
      else { return }
      let bundle = Bundle(url: folder)
      if let file = bundle?.url(forResource: "task_done", withExtension: "wav") {
        AudioServicesCreateSystemSoundID(file as CFURL, &self.done)
      }
      if let file = bundle?.url(forResource: "time_up", withExtension: "wav") {
        AudioServicesCreateSystemSoundID(file as CFURL, &self.timeUp)
      }
    }

    // System sounds follow the silent switch and leave music playing.
    Function("playDone") {
      AudioServicesPlaySystemSound(self.done)
    }

    Function("playTimeUp") {
      AudioServicesPlaySystemSound(self.timeUp)
    }

    OnDestroy {
      AudioServicesDisposeSystemSoundID(self.done)
      AudioServicesDisposeSystemSoundID(self.timeUp)
    }
  }
}
