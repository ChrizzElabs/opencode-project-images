# OpenCode Extension: Project Images

Independent plugin for OpenCode Desktop.

The editor follows the language selected in **Settings > Preferences** in
OpenCode. German and English are supported; other languages use English.

![Project Images editor showing the English interface, color palette and symbol library](https://github.com/ChrizzElabs/opencode-project-images/releases/download/v1.1.0/project-images-editor-en.png)

## Installation on Windows

Use OpenCode Desktop **2.5.0 or 2.5.1** (Windows x64).

### Setup

Run the x64 setup as your Windows user. It defaults to your Windows display
language (German or English, with English fallback). It installs to
`%USERPROFILE%\.config\opencode\plugins\opencode-project-images`, or to the
equivalent discovery directory under `OPENCODE_CONFIG_DIR` or
`XDG_CONFIG_HOME` if set in the setup process. It leaves OpenCode's settings
and project data alone.

If upgrading from a ZIP, remove the old `file:` entry for Project Images
from your configuration so only the setup copy is loaded. Close Desktop
and restart its local OpenCode service after changing versions. To roll
back, uninstall the setup from Windows Settings, restore the previous
ZIP registration and restart Desktop and its service. Keep the prior ZIP
until the upgrade has been verified.

### ZIP / CLI configuration

Extract the ZIP, then add a `file:`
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

## Customize a project

Open **Edit project**. The image picker, color palette and symbol library appear next to the project image. You can also choose a project under **Settings > Project Images**.

- Pick an image file (such as PNG or SVG), drag it onto the preview, or choose one of the twelve library symbols.
- The project color tints a selected library symbol. The library itself stays gray. Custom files keep their original colors.
- The preview and project header update immediately. **Save** applies the changes. Select the current color again to reset it, or remove the custom image to restore the default. Both resets take effect when saved.

## Source

`dist/gui-experimental.cjs` is the editable source and the GUI entry point.
It is loaded as-is and uses the GUI SDK and Solid provided by OpenCode.
No build step, vendored libraries, or server component are required.

## Support

[Support ChrizzElabs on Ko-fi](https://ko-fi.com/chrizzelabs) with a voluntary contribution. Contributions do not unlock access or perks.

## License

[MIT](LICENSE). External dependencies retain their own licenses.
