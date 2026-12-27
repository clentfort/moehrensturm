# Möhrensturm

[Spielen](https://clentfort.github.io/moehrensturm/) · [Intro als MP4 ansehen](https://clentfort.github.io/moehrensturm/moehrensturm.mp4)

König Glibber will die ganze Ernte. Ein Hase sagt Nö.

Ein endloser Pixel-Shooter, gespielt im Browser. Das Handy bleibt hochkant, auch wenn sich die Welt dreht. Beim ersten Start läuft ein überspringbarer Kurzfilm. Über die Filmrolle lässt er sich erneut ansehen. Musik und Effekte haben getrennte Schalter.

## Die letzte Ernte

Warum wollen gleich drei Könige dieselben Möhren? In vier Kapiteln erzählen kurze, überspringbare Szenen die Geschichte. Beim Lesen steht die Spielzeit still. Tippen zeigt die ganze Zeile, erneutes Tippen blättert weiter.

Die neue Kamera blickt dem Hasen über die Schulter. Im **Pausenmenü** wechselst du zur Draufsicht, schaltest Dialoge aus oder wählst das Tempo (55 %, 75 % oder 100 %). Bei den voreingestellten 75 % hast du ein Drittel mehr Zeit zum Reagieren. Der Hase wechselt die Spur so schnell wie vorher.

## Über die Brücke

- **Tippen oder ziehen:** Die Formation folgt deiner Spur und schießt automatisch. Am Rechner: Pfeiltasten oder WASD, Leertaste für den Boss, P für Pause.
- **Tore:** Bring den Anführer auf die Spur eines Tors. Grün addiert Stärke, Blau multipliziert sie, Lila gibt zwei zusätzliche Schussspuren. Eis, Schild und Feuer geben dir neun Sekunden lang besondere Kräfte. Normale Tore heilen und lösen einen Kettenblitz aus.
- **Möhrenrausch:** Folge der Schlange aus 20 goldenen +1-Toren. Jedes fünfte eingesammelte Tor verdoppelt deine Stärke und heilt ein Herz.
- **Luftpost:** Sammle in der ersten goldenen Kette einer Brücke mindestens fünf Tore. Im anschließenden Seitenflug hoch oder runter ziehen. Halten aktiviert das Fangfeld für Möhrenkisten. Loslassen feuert auf Minen, zerstört aber auch Kisten. Am Rechner: ↑/↓ und Leertaste halten. Jede gerettete Kiste heilt ein halbes Herz, alle drei verdoppeln deine Stärke.
- **Abzweigungen:** Die Eisfurt heilt und bremst die Armee. Am Glutpass gibt es doppelte Stärke, stärkere Multiplikatoren und mehr Beschuss. In der Mitte wartet eine Sackgasse. Halte den Anführer kurz auf jedes Schloss, um die Mauer zu sprengen.
- **Verteidigung:** Jeder durchgebrochene Trupp kostet ein Viertelherz. Rote Sprinter kosten ein ganzes Herz und brauchen einen direkten Treffer oder einen Torblitz. Du kannst Geschosse aus der Luft schießen.
- **Boss:** Holen die Schleimkönige zum Schlag aus, dreimal während des Countdowns tippen. Nach dem Sieg geht es um die Ecke.
- **Notwehr:** Nach drei Minuten Gesamtspielzeit kann der Lauf nicht mehr enden. Bei null Herzen rettet dich die Notwehr für bis zu 25 % Stärke. Mindestens die Hälfte der Stärke vom letzten Tor bleibt dir erhalten.
- **Feldbuch:** Entdecke acht neue Gegnertypen und sammle vier Abzeichen über mehrere Versuche hinweg.

Der Spielstand liegt nur in diesem Browser (`localStorage`). Wenn du die Seite verlässt, pausiert der Lauf. Kein Account, keine Installation, keine Analyse-Skripte.

## Lokal

Statische ES-Module, kein Build nötig. Mit `python3 -m http.server 8000 --bind 127.0.0.1` starten und `http://127.0.0.1:8000/` öffnen. Alle Simulationstests mit `node --test`.

`engine.js` rechnet in festen Zeitschritten von 1/60 s. `expedition.js` steuert Sonderstrecken, Regimenter und Beschuss, `flight.js` die Luftpost. `camera.js` rechnet zwischen Spuren und Bildschirmkoordinaten um. `main.js` kümmert sich um Eingabe, Zeit und Speichern, `scene.js` und `crossroads.js` um Kamera und Darstellung. Die Pixelgrafiken und der Film entstehen per Canvas. Der separate MP4-Export wird zum Spielen nicht heruntergeladen. `score.js` spielt eine eigene Komposition über Web Audio; die Musik wechselt taktgenau zwischen Marsch, Möhrenrausch und Bosskampf. Die lokal eingebundene Schrift Jersey 10 steht unter der [SIL Open Font License](FONT-LICENSE.txt).
