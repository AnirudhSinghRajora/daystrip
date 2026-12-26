import AudioToolbox
import ExpoModulesCore

// Not yet run on an iPhone.
public class SoundsModule: Module {
  private var done: SystemSoundID = 0

  public func definition() -> ModuleDefinition {
    Name("DaystripSounds")

    OnCreate {
      guard
        let folder = Bundle.main.url(forResource: "DaystripSounds", withExtension: "bundle"),
        let file = Bundle(url: folder)?.url(forResource: "task_done", withExtension: "wav")
      else { return }
      AudioServicesCreateSystemSoundID(file as CFURL, &self.done)
    }

    // System sounds follow the silent switch and leave music playing.
    Function("playDone") {
      AudioServicesPlaySystemSound(self.done)
    }

    OnDestroy {
      AudioServicesDisposeSystemSoundID(self.done)
    }
  }
}
