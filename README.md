# Gröönkram

Gemüsegarten planen: Beete, Fruchtfolge, Kalender und Ernte. Alle Daten bleiben auf dem Gerät.

## Veröffentlichen mit GitHub Pages

1. Neues Repository auf GitHub anlegen, zum Beispiel `groeoenkram`.
2. Den Inhalt dieses Ordners (nicht den Ordner selbst) ins Repository hochladen, also `index.html`, `sw.js`, `manifest.webmanifest`, `.nojekyll` sowie die Ordner `fonts` und `icons`.
3. Im Repository unter **Settings → Pages** als Quelle **Deploy from a branch** wählen, Branch `main`, Ordner `/ (root)`, speichern.
4. Nach ein bis zwei Minuten ist die App unter `https://<benutzername>.github.io/groeoenkram/` erreichbar.

## Installieren

- **iPhone/iPad (Safari):** Seite öffnen, Teilen-Knopf, »Zum Home-Bildschirm«.
- **Android (Chrome):** Seite öffnen, Menü, »App installieren« bzw. »Zum Startbildschirm hinzufügen«.
- **Computer (Chrome, Edge):** Installieren-Symbol in der Adressleiste.

Nach dem ersten Öffnen funktioniert die App auch ohne Internet.

## Neue Version veröffentlichen

1. In `index.html` steht die Versionsnummer (`APP_VERSION`); bei jeder Veröffentlichung erhöhen.
2. Neue Dateien hochladen. `sw.js` ändert sich dabei automatisch.
3. Geöffnete Apps zeigen dann »Eine neue Version von Gröönkram ist da« mit dem Knopf »Aktualisieren«.

## Daten

Alle Eingaben liegen nur im Speicher des Browsers auf diesem Gerät. Es gibt keinen Server und keine Weitergabe von Daten.
Sicherungen erstellt man in der App unter Einstellungen → Datensicherung.

## Schriften

Fredoka, Bricolage Grotesque und Nunito Sans stehen unter der SIL Open Font License 1.1 (siehe `fonts/LICENSE-OFL.txt`).
