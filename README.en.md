<p align="center">
  <img src="web/public/favicon.svg" width="72" height="72" alt="">
</p>

<h1 align="center">Vinovim Windows Format</h1>

<p align="center">Formats and reinstalls Windows 10 and 11 <b>without a USB stick</b>, or repairs a broken "Reset this PC".</p>

<p align="center">
  <a href="https://vinovimwindows.vercel.app/?lang=en">Website and download</a> ·
  <a href="../../releases/latest">Latest version</a> ·
  <a href="#how-it-works">How it works</a>
</p>

<p align="center"><a href="README.md">Português (Portugal)</a> · <b>English</b> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português (Brasil)</a></p>

---

## What it does

A 4-step wizard that runs with administrator privileges:

| Step | What happens |
| --- | --- |
| 1. Diagnostics | Free space (min. 15 GB), power, x64/ARM64 architecture, Windows key and activation, disk health, BitLocker |
| 2. Mode | **Mode 1** temporary partition and boot into the installer · **Mode 2** setup.exe (clean or keep files) · **Mode 3** repair (DISM, SFC, reagentc) |
| 3. ISO | Official Microsoft ISO, SHA-256 check, architecture, language and edition compatibility |
| 4. Confirmation | Type FORMAT, restore point, backup of drivers, Wi-Fi and BitLocker key, live log, test mode |

## What's new in version 4.0.0

- **New sidebar**, collapsible (`Ctrl+B`), with an elastic highlight, shortcut tooltips and only app information.
- **Notification centre** (`Ctrl+N`): new version, diagnostic warnings, ISO ready and operation finished. Each type can be switched on or off in Settings.
- **Storage meter** in the diagnostics, with a shortcut to Disk Cleanup.
- **Drop the ISO** into the window, with a progress ring and a green tick. Downloads show their steps like an assistant.
- **Hold to delete** the chosen ISO, with no accidental clicks.
- **Animated text** while the app prepares or runs each step.
- **4 languages** in the app, the website and the installer: Portuguese (Portugal), English, Spanish and Portuguese (Brazil). Change it in Settings, no restart needed.
- **Real full screen** (`F11`), covering the taskbar, and flat buttons without focus outlines.

## How it works

Mode 1 replaces the USB stick with a partition on the disk itself:

1. Shrinks `C:` by about 8 GB and creates the `VINOVIM_BOOT` partition (NTFS, no drive letter).
2. Copies the ISO contents there.
3. Creates a BCD entry that boots `boot.wim` into a ramdisk, only on the next restart (`bcdedit /bootsequence`).
4. In the new Windows, `SetupComplete.cmd` deletes the partition, gives the space back to `C:` and removes the boot entry.

If anything fails before restarting, the app undoes the partition by itself.

## Languages

The original text is European Portuguese. Each language is a dictionary (`app/VinovimFormat/Idiomas/` in the app, `web/lib/traducoes.ts` on the website). A text without a translation shows in European Portuguese, never blank. The detailed technical log (commands and Windows output) stays in European Portuguese to make support easier. On the website use the menu selector or `?lang=en`, `?lang=es`, `?lang=pt-BR`.

## Structure

```
vinovim-windows-format/
├── app/                          Windows apps (C#)
│   ├── VinovimFormat/            Main app (.NET 10, WPF)
│   │   ├── Controls/             Sidebar, notifications, meter, ISO drop zone, hold to delete
│   │   ├── Idiomas/              Translations (en, es, pt-BR)
│   │   ├── Models/               Diagnostics, ISO, phases and notification data
│   │   ├── Services/             Diagnostics, partition + BCD, setup, repair, ISO, backup, languages
│   │   ├── MainWindow*.cs        Main window in parts (sidebar, diagnostics, ISO, execution, notifications)
│   │   └── App.xaml              Theme (colours, buttons, Lucide icons)
│   └── VinovimSetup/             Installer (.NET Framework 4.8, built into Windows)
├── web/                          Official website (Next.js, on Vercel)
│   ├── app/                      Pages and /api routes
│   ├── components/               Hero, app preview, how it works, language selector
│   ├── lib/                      GitHub Releases, Supabase (server), translations
│   └── middleware.ts             Fail-closed maintenance
├── supabase/migrations/          "winformat" schema (maintenance and download counter)
└── .github/workflows/
    ├── ci.yml                    Builds the app and the website on every push
    └── release.yml               Produces the installers and SHA256SUMS.txt on every vX.Y.Z tag
```

## Publishing a version

Update `<Version>` in both `.csproj` files and run the **Release** workflow with the tag (for example `v4.0.0`), or push the tag:

```bash
git tag v4.0.0
git push origin v4.0.0
```

GitHub Actions builds the x64 and ARM64 installers (single file, no dependencies), generates `SHA256SUMS.txt` and creates the release. The website shows the new version by itself (it queries the GitHub Releases API).

**Digital signature (optional):** add the secrets `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `AZURE_SIGNING_ENDPOINT`, `AZURE_SIGNING_ACCOUNT` and `AZURE_SIGNING_PROFILE` (Azure Trusted Signing). Without them the .exe files are unsigned and Windows shows the SmartScreen warning.

## Development

**App** (Windows, .NET 10 SDK):

```powershell
dotnet run --project app/VinovimFormat
```

Always test in a virtual machine first (Hyper-V or VirtualBox) with "Test mode" on in step 4.

**Website** (Node 20+):

```bash
cd web
npm install
npm run dev
```

Variables on Vercel: `ADMIN_PATH` (secret address of the admin login, required to sign in). The others have defaults (see `web/.env.example`).

## Data (Supabase)

The website uses its own schema, `winformat`, separate from everything else:

| Object | Purpose |
| --- | --- |
| `winformat.definicoes` | Maintenance switch for this website |
| `winformat.downloads` | Download counter by architecture |
| `winformat_manutencao_ativa()` | Public. No answer = maintenance (fail-closed) |
| `winformat_contar(arquitetura)` | Public. Adds one download |
| `winformat_definir_manutencao(ativa)` | Owner only |
| `winformat_downloads()` | Owner only |

## Licence

MIT. Uses [Lucide](https://lucide.dev) icons (ISC).
