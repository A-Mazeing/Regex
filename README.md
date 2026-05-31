# Regex-Lernspiel: Mission Muster

Ein browserbasiertes Lernspiel zum Einstieg in reguläre Ausdrücke (Regex).

## Ziele

- Einfache Regex lesen und interpretieren
- Metazeichen `.`, `[]`, `?`, `*`, `+`, `^`, `$` anwenden
- Anwendungen im Alltag erkennen (Suche, Formularprüfung, Datenanalyse)

## Ablauf im Spiel

- 7 Level mit je 2 Aufgaben
- Jedes Level startet mit einem kurzen Theorie-Text
- Danach geht es per Button „Zur Übung“ zu den Aufgaben
- Pro Aufgabe gibt es maximal 2 Versuche, dann wird die Lösung angezeigt
- Es gibt keine Punkte
- Ergebnis am Ende: Level „geschafft“ oder „nicht geschafft“
- CSV-Export der Ergebnisse

## Lokaler Start

```bash
npx serve .
```

Danach die angezeigte URL im Browser öffnen.

## Deployment auf GitHub Pages

1. Dateien in den `main`-Branch pushen
2. In GitHub unter `Settings -> Pages` den Branch `main` und Ordner `/ (root)` auswählen
3. Nach dem Build ist die Seite unter der Pages-URL erreichbar

## Projektstruktur

- `index.html` - Einstieg und App-Container
- `styles/main.css` - simples weißes Design
- `js/levels.js` - Level, Aufgaben, Hinweise, Lösungen
- `js/scoring.js` - Versuche, Fortschritt, Levelstatus
- `js/export.js` - CSV-Export
- `js/app.js` - Spielfluss (Kontext -> Theorie -> Übung -> Auswertung)
