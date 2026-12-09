# Project Images for OpenCode

Independent plugin for OpenCode Desktop. Public release candidate. No open-source license is granted.

## Installation on Windows

Use OpenCode Desktop **2.5.0** (Windows x64). Extract the ZIP, then add a `file:`
URL for the folder containing `package.json` to `plugins` in the global
OpenCode configuration (`%USERPROFILE%\.config\opencode\opencode.json` by
default; edit `opencode.jsonc` instead if that is your existing config).
Keep any other settings and unrelated plugin entries:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["file:///C:/Plugins/opencode-project-images"]
}
```

An older Session Manager with its own image editor should be disabled before
using this plugin. Reopen OpenCode Desktop after editing the config. To
uninstall, remove this plugin's entry and reopen Desktop. Your saved images and
colors remain in the project; library symbols use their neutral artwork without
the plugin's display styles.

## Projektbilder bearbeiten

Öffne **Projekt bearbeiten**. Bildauswahl, Farbpalette und Symbolbibliothek
erscheinen direkt am Bildfeld. Du kannst auch über **Einstellungen →
Projektbilder** ein Projekt wählen.

- Wähle eine eigene Bilddatei (z. B. PNG oder SVG), ziehe sie auf die Vorschau
  oder wähle eines der zwölf Bibliothekssymbole.
- Die Projektfarbe färbt gewählte Bibliothekssymbole ein. Die Bibliothek
  bleibt grau. Eine eigene Bilddatei behält ihre Originalfarben.
- Die Vorschau und der Projektkopf reagieren sofort. **Speichern** übernimmt
  nur die geänderten Felder. Klicke dieselbe gewählte Farbe erneut, um sie
  zurückzusetzen, oder **Eigenes Bild entfernen**, um zum Standardbild
  zurückzukehren. Beide Änderungen werden erst beim Speichern übernommen.

## Source

`dist/gui-experimental.cjs` is the editable source and the GUI entry point.
It is loaded as-is and uses the GUI SDK and Solid provided by OpenCode.
No build step, vendored libraries, or server component are required.
