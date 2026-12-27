# Möhrensturm

[Im Browser spielen](https://clentfort.github.io/moehrensturm/)

Ein Hase verteidigt eine Brücke gegen eine Schleimhorde. Das Handy bleibt hochkant, auch wenn sich die Welt dreht.

- Tippen oder ziehen, um die Spur zu wechseln. Geschossen wird automatisch.
- Bring den Anführer auf die Spur eines Tors, bevor es dich erreicht. Grün addiert Stärke, Blau multipliziert sie. Lila erweitert die Formation. Jedes Tor kann außerdem ein Herz heilen.
- Halte die gelb-schwarze Linie! Jeder durchgebrochene Trupp kostet ein Viertelherz. Rote Sprinter kosten ein ganzes Herz und brauchen einen direkten Treffer oder einen Torblitz.
- Wenn der Boss ausholt, dreimal während des roten Countdowns tippen. Nach dem Sieg geht es um die Ecke.
- Ab drei Minuten Gesamtspielzeit endet der Lauf nicht mehr. Die Notwehr rettet dich bei null Herzen, kostet aber bis zu 25 % Stärke. Mindestens die Hälfte der Stärke vom letzten Tor bleibt dir erhalten.
- Am Rechner: Pfeiltasten oder WASD, Leertaste für den Boss, P für Pause.

Der Spielstand liegt nur in diesem Browser (`localStorage`). Wenn du die Seite verlässt, pausiert der Lauf. Kein Account, keine Installation, keine Analyse-Skripte.

## Lokal

Statische ES-Module, kein Build nötig. Mit `python3 -m http.server 8000 --bind 127.0.0.1` starten und `http://127.0.0.1:8000/` öffnen. Simulationstests mit `node --test`.

`engine.js` rechnet in festen Zeitschritten von 1/60 s. `main.js` kümmert sich um Eingabe, Zeit und Speichern, `scene.js` um Kamera und Darstellung. Die Pixelgrafiken entstehen per Canvas, die Klangeffekte mit Web Audio. Die lokal eingebundene Schrift Jersey 10 steht unter der [SIL Open Font License](FONT-LICENSE.txt).
