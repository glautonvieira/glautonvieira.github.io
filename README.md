# glautonvieira.github.io

Portfolio of Glauton Vieira, website creator for small businesses. The whole site lives inside a retro computer you can rotate: eight screens, a desktop with draggable shortcuts, Paint, and a playable copy of Freedoom.

Live at <https://glautonvieira.github.io/>.

## Run locally

Plain HTML, CSS and JavaScript, no build step.

```bash
python3 -m http.server 4320 --bind 127.0.0.1
```

## Where things are

- `index.html`: all the text, screen by screen (`<section data-name="…">`).
- `app.js`: pixel lettering, landscape, navigation, calculator, quote form, 3D scene.
- `desktop.js`: desktop shortcuts and their windows.
- `style.css`: everything visual. Sizes use `cqw`, so the scene scales as one piece.
- `assets/`: portrait, project previews and the share image.
- `game/`: Freedoom running on Dwasm, with licences and source code.

The quote form sends nothing by itself. It prepares a message that opens in the visitor's email app or can be copied.

Adding a screen means updating the fixed count of eight in `app.js` and the screen indexes in `desktop.js`. A new letter in the name needs a drawing in `glyphs` (`app.js`).

## Credits

- Concept and original code: [portfolio-memoravel](https://github.com/leonardoscorza/portfolio-memoravel) by Leonardo Scorza, adapted here.
- Game: [Freedoom](https://freedoom.github.io/) and [Dwasm](https://github.com/GMH-Code/Dwasm) (GPL v2). See `game/credits.html`.
