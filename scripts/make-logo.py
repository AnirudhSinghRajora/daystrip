#!/usr/bin/env python3
"""Draws the Daystrip logo into design/logo, and the app's icons into assets.

    python3 scripts/make-logo.py            # uses the palette in PALETTE
    python3 scripts/make-logo.py night      # tries another one

Needs rsvg-convert, Inkscape (to turn letter strokes into outlines) and the
fonttools Python package. Change the drawing here, not in the generated files.
"""

import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "design/logo"
APP = ROOT / "assets"  # the names app.json expects
FONT = ROOT / (
    "node_modules/@expo-google-fonts/bricolage-grotesque/"
    "600SemiBold/BricolageGrotesque_600SemiBold.ttf"
)

# ground, worm, eye
PALETTES = {
    "marigold": ("#F6BC3B", "#10201A", "#FFFFFF"),
    "morning": ("#CFE6F7", "#1D4E89", "#FFFFFF"),
    "night": ("#10201A", "#7CC0F5", "#10201A"),
}
PALETTE = "marigold"

UP, DOWN, LEFT, RIGHT = (0, -1), (0, 1), (-1, 0), (1, 0)
EASE = 0.12  # how far a bend reaches into the legs, so they don't look pinched


def n(value):
    text = f"{value:.2f}".rstrip("0").rstrip(".")
    return "0" if text == "-0" else text


def bend(start, corner, end, radius):
    """A quarter turn round `corner`, through the same midpoint as a circle."""

    def reach(side):
        return radius * (1 + (EASE if side[1] else 0))

    def handle(length):
        return length * (1 - (4 - 2.3431 * radius / length) / 3)

    def point(side, length):
        return f"{n(corner[0] + side[0] * length)} {n(corner[1] + side[1] * length)}"

    a, b = reach(start), reach(end)
    return (
        f"L{point(start, a)}C{point(start, handle(a))} "
        f"{point(end, handle(b))} {point(end, b)}"
    )


def circle(x, y, r):
    return (
        f"M{n(x - r)} {n(y)}A{n(r)} {n(r)} 0 1 0 {n(x + r)} {n(y)}"
        f"A{n(r)} {n(r)} 0 1 0 {n(x - r)} {n(y)}Z"
    )


class Worm:
    """The mark. Feet at y = height, tail end at x = 0."""

    def __init__(self, inner=17, tail=30, step=60, ext=16):
        leg, flat, height, cut = 48, 46, 200, 4  # flats are thinner: they look heavier
        outer, half = inner + leg, flat / 2
        a = tail + inner
        b, c = a + leg, a + leg + 2 * inner
        d = c + leg
        chin = height - step
        head = d + inner + ext
        self.width, self.height = head + half, height
        self.eye = (head + 1, chin - half - 3, 11.5)
        self.body = (
            f"M{cut} {height - flat}"
            + bend(LEFT, (a, height - flat), UP, inner)
            + bend(DOWN, (a, 0), RIGHT, outer)
            + bend(LEFT, (d, 0), DOWN, outer)
            + bend(UP, (d, chin - flat), RIGHT, inner)
            + f"L{n(head)} {n(chin - flat)}A{half} {half} 0 0 1 {n(head)} {n(chin)}"
            + bend(RIGHT, (c, chin), UP, outer)
            + bend(DOWN, (c, flat), LEFT, inner)
            + bend(RIGHT, (b, flat), DOWN, inner)
            + bend(UP, (b, height), LEFT, outer)
            + f"L{cut} {height}A{cut} {cut} 0 0 1 0 {height - cut}"
            + f"V{height - flat + cut}A{cut} {cut} 0 0 1 {cut} {height - flat}Z"
        )

    def one_colour(self, fill, eye=True):
        hole = circle(*self.eye) if eye else ""
        return f'<path fill="{fill}" fill-rule="evenodd" d="{self.body}{hole}"/>'

    def two_colour(self, fill, eye):
        x, y, r = self.eye
        return (
            f'<path fill="{fill}" d="{self.body}"/>'
            f'<circle fill="{eye}" cx="{n(x)}" cy="{n(y)}" r="{r}"/>'
        )

    def centred(self, art, size, width, lift=0):
        """`art` scaled to `width`, centred in a square of `size`."""
        k = width / self.width
        x, y = (size - width) / 2, (size - self.height * k) / 2 - lift
        return f'<g transform="translate({n(x)} {n(y)}) scale({k:.4f})">{art}</g>'


def letters(weight=24, x_height=100):
    """"Daystrip" as one strip of constant width. Returns strokes and size."""
    h, r = weight / 2, (x_height - weight) / 2
    top, base = -40, x_height
    foot = x_height * 1.38
    q = (x_height - weight) / 4
    cap = (x_height - top - weight) / 2
    hook, arm = q * 1.15, r * 0.9
    s_width, t_width = x_height * 0.72, weight * 1.1 + h + hook

    def bowl(x):
        return f"M{n(x - r)} {n(x_height / 2)}a{n(r)} {n(r + 1)} 0 1 0 {n(2 * r)} 0a{n(r)} {n(r + 1)} 0 1 0 {n(-2 * r)} 0Z"

    round_width, stem = 2 * r + weight, h + 2 * r
    y_tail = r * 0.8
    glyphs = [  # strokes, width, space after
        (f"M{n(h + cap * 0.55)} {top + h}H{n(h)}V{n(base - h)}H{n(h + cap * 0.55)}a{n(cap)} {n(cap)} 0 0 0 0 {n(-2 * cap)}Z", 2 * h + cap * 1.55, 0.62),
        (bowl(h + r) + f"M{n(stem)} 0V{base}", round_width, 0.95),
        (f"M{n(h)} 0V{n(base - h - r)}a{n(r)} {n(r)} 0 0 0 {n(2 * r)} 0M{n(stem)} 0V{n(foot - h - y_tail)}a{n(y_tail)} {n(y_tail)} 0 0 1 {n(-y_tail)} {n(y_tail)}H{n(h + r * 0.35)}", round_width, 0.72),
        (f"M{n(s_width - 2)} {n(h)}H{n(h + q)}a{n(q)} {n(q)} 0 0 0 0 {n(2 * q)}H{n(s_width - h - q)}a{n(q)} {n(q)} 0 0 1 0 {n(2 * q)}H2", s_width, 0.52),
        (f"M{n(weight * 0.55 + h)} {n(top * 0.72)}V{n(base - h - hook)}a{n(hook)} {n(hook)} 0 0 0 {n(hook)} {n(hook)}H{n(t_width)}M0 {n(h)}H{n(t_width)}", t_width, 0.66),
        (f"M{n(h)} 0V{base}M{n(h)} {n(h + arm)}a{n(arm)} {n(arm)} 0 0 1 {n(arm)} {n(-arm)}H{n(h + arm + weight * 0.4)}", h + arm + weight * 0.4, 0.62),
        (f"M{n(h)} 0V{base}", weight, 0.95),
        (bowl(h + r) + f"M{n(h)} 0V{n(foot)}", round_width, 0),
    ]
    x, art = 0, []
    for index, (strokes, width, space) in enumerate(glyphs):
        art.append(f'<path transform="translate({n(x)} 0)" d="{strokes}"/>')
        if index == 6:  # the dot of the i, round like the eye
            art.append(f'<circle cx="{n(x + h)}" cy="-25" r="{n(weight * 0.6)}" fill="#000" stroke="none"/>')
        x += width + space * weight
    return f'<g fill="none" stroke="#000" stroke-width="{weight}">{"".join(art)}</g>', x, top, foot


def outline(strokes, box):
    """One merged outline from strokes, as path data."""
    source, target = OUT / ".strokes.svg", OUT / ".outline.svg"
    source.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}">{strokes}</svg>')
    subprocess.run(
        ["inkscape", str(source), "--actions=select-all:all;object-stroke-to-path;select-all:all;selection-ungroup;path-union;"
         f"export-plain-svg;export-filename:{target};export-do"], check=True, capture_output=True)
    text = target.read_text()
    source.unlink()
    target.unlink()
    paths = re.findall(r'\sd="([^"]+)"', text)
    if len(paths) != 1 or "transform" in text or "stroke:#" in text:
        raise SystemExit("Inkscape did not merge the letters into one plain path")
    return re.sub(r"-?\d+\.\d+", lambda m: n(float(m.group())), paths[0])


def set_line(text, size):
    """A line of the app's font as outlines, baseline at y = 0."""
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.ttLib import TTFont

    font = TTFont(FONT)
    glyphs, names = font.getGlyphSet(), font.getBestCmap()
    k, x, art = size / font["head"].unitsPerEm, 0, []
    for character in text:
        glyph = glyphs[names[ord(character)]]
        pen = SVGPathPen(glyphs, ntos=n)
        glyph.draw(pen)
        if pen.getCommands():
            art.append(f'<path transform="translate({n(x)} 0)" d="{pen.getCommands()}"/>')
        x += glyph.width
    return f'<g transform="scale({k:.4f} {-k:.4f})">{"".join(art)}</g>', x * k


def save(name, title, box, art, png=None, target=None):
    path = OUT / f"{name}.svg"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" role="img">\n'
        f"  <title>{title}</title>\n  {art}\n</svg>\n"
    )
    if png:
        subprocess.run(["rsvg-convert", "-w", str(png), str(path), "-o", str(target or path.with_suffix(".png"))], check=True)


def main():
    choice = sys.argv[1] if len(sys.argv) > 1 else PALETTE
    ground, ink, eye = PALETTES[choice]
    OUT.mkdir(parents=True, exist_ok=True)
    worm, small = Worm(), Worm(inner=20, tail=24, step=52, ext=14)

    save("mark", "Daystrip", "0 0 256 256", worm.centred(worm.one_colour("#000"), 256, 224))
    save("mark-small", "Daystrip", "0 0 256 256", small.centred(small.one_colour("#000", eye=False), 256, 232))

    strokes, width, top, foot = letters()
    word = outline(strokes, f"-10 {top - 10} {n(width + 20)} {n(foot - top + 20)}")
    save("wordmark", "Daystrip", f"-2 {top - 2} {n(width + 4)} {n(foot - top + 4)}", f'<path d="{word}"/>')

    # In the lockup the worm stands on the baseline and is a little taller than the D.
    k = 0.84
    left = worm.width * k + 40
    save("lockup", "Daystrip", f"-2 -70 {n(left + width + 4)} {n(foot + 72)}",
         f'<g transform="translate(0 {n(100 - worm.height * k)}) scale({k})">{worm.one_colour("#000")}</g>'
         f'<path transform="translate({n(left)} 0)" d="{word}"/>')

    for name, (g, w, e) in PALETTES.items():
        save(f"palettes/{name}", f"Daystrip, {name}", "0 0 512 512",
             f'<path fill="{g}" d="M0 0H512V512H0Z"/>' + worm.centred(worm.two_colour(w, e), 512, 344))

    # Android shows the middle 72 of 108 dp and may crop to a 66 dp circle.
    colour = worm.centred(worm.two_colour(ink, eye), 108, 49)
    save("android/foreground", "Daystrip icon, foreground", "0 0 108 108", colour, 1024, APP / "android-icon-foreground.png")
    save("android/background", "Daystrip icon, background", "0 0 108 108", f'<path fill="{ground}" d="M0 0H108V108H0Z"/>', 1024, APP / "android-icon-background.png")
    save("android/monochrome", "Daystrip icon, monochrome", "0 0 108 108", worm.centred(worm.one_colour("#000"), 108, 49), 1024, APP / "android-icon-monochrome.png")
    tile = worm.centred(worm.two_colour(ink, eye), 512, 344)
    square = f'<path fill="{ground}" d="M0 0H512V512H0Z"/>' + tile
    save("store-icon", "Daystrip", "0 0 512 512", square, 512)
    save("app-icon", "Daystrip", "0 0 512 512", square, 1024, APP / "icon.png")
    # The splash keeps its own ground, so one image works in light and dark.
    save("splash", "Daystrip", "0 0 512 512",
         f'<rect width="512" height="512" rx="116" fill="{ground}"/>' + tile, 1024, APP / "splash-icon.png")

    # README header: the worm walks along the hours.
    line, _ = set_line("Plan your day visually. Offline, no account.", 48)
    floor, scale = 436, 1.5
    ticks = "".join(
        f"M{x} {floor + 14}h6v{44 if i % 4 == 0 else 24}h-6Z" for i, x in enumerate(range(77, 1560, 36))
    )
    save("readme-header", "Daystrip. Plan your day visually. Offline, no account.", "0 0 1600 544",
         f'<rect width="1600" height="544" rx="32" fill="{ground}"/>'
         f'<path fill="{ink}" d="{ticks}"/>'
         f'<g transform="translate(80 {n(floor - worm.height * scale)}) scale({scale})">{worm.two_colour(ink, eye)}</g>'
         f'<path fill="{ink}" transform="translate(500 126) scale(1.38)" d="{word}"/>'
         f'<g fill="{ink}" transform="translate(500 {floor - 32})">{line}</g>', 1600)
    print(f"Drew the logo in {choice}")


if __name__ == "__main__":
    main()
