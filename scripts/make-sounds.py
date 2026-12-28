#!/usr/bin/env python3
"""Makes Daystrip's sounds from scratch, so there is no recording to license.

Run from the project folder: python3 scripts/make-sounds.py
"""

import math
import struct
import wave

RATE = 44_100
FOLDERS = ["modules/sounds/android/src/main/res/raw", "modules/sounds/ios"]


def pluck(t: float, pitch: float, decay: float) -> float:
    """A soft plucked note, like a thumb piano. High partials fade first."""
    if t < 0:
        return 0.0
    attack = min(t / 0.004, 1.0)
    partials = [(1.0, 1.0, 1.0), (2.0, 0.22, 1.8), (3.0, 0.07, 2.6), (5.4, 0.05, 6.0)]
    return attack * sum(
        level * math.exp(-t * decay * fade) * math.sin(2 * math.pi * pitch * ratio * t)
        for ratio, level, fade in partials
    )


def task_done(t: float) -> float:
    """Two rising notes, G5 then D6, with a quiet octave on top."""
    return (
        0.75 * pluck(t, 783.99, 9.0)
        + pluck(t - 0.085, 1174.66, 7.0)
        + 0.18 * pluck(t - 0.15, 2349.32, 10.0)
    )


def time_up(t: float) -> float:
    """Two slow falling notes, B5 then E5, twice. Calmer than an alarm."""
    return sum(
        pluck(t - at, 987.77, 5.0) + 0.9 * pluck(t - at - 0.2, 659.26, 4.0) for at in (0, 0.75)
    )


def render(sound, seconds: float, peak: float = 0.55) -> bytes:
    count = int(RATE * seconds)
    samples = [sound(i / RATE) for i in range(count)]
    fade = int(RATE * 0.05)
    for i in range(fade):
        samples[count - fade + i] *= 1 - i / fade
    scale = peak * 32767 / max(abs(s) for s in samples)
    return b"".join(struct.pack("<h", round(s * scale)) for s in samples)


if __name__ == "__main__":
    for sound, seconds in ((task_done, 0.7), (time_up, 1.9)):
        data = render(sound, seconds)
        for folder in FOLDERS:
            path = f"{folder}/{sound.__name__}.wav"
            with wave.open(path, "wb") as file:
                file.setnchannels(1)
                file.setsampwidth(2)
                file.setframerate(RATE)
                file.writeframes(data)
            print("wrote", path)
