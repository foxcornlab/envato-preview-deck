# Envato Preview Deck

A compact, colourful Tampermonkey panel for Envato audio previews. Select the exact song or version, download its original audio, or convert it to a real MP3 in your browser.

[![Install userscript](https://img.shields.io/badge/Install-userscript-D6F46A?style=for-the-badge&labelColor=20221E)](https://raw.githubusercontent.com/foxcornlab/envato-preview-deck/main/envato-preview-downloader.user.js)
[![Greasy Fork](https://img.shields.io/badge/Greasy_Fork-Install-670000?style=for-the-badge)](https://greasyfork.org/en/scripts/609817-envato-preview-deck-audio-downloads-mp3)
[![Get Tampermonkey](https://img.shields.io/badge/Get-Tampermonkey-FF795E?style=for-the-badge&labelColor=20221E)](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
[![Script checks](https://github.com/foxcornlab/envato-preview-deck/actions/workflows/checks.yml/badge.svg)](https://github.com/foxcornlab/envato-preview-deck/actions/workflows/checks.yml)

## Watch the deck in action

![Actual Envato workflow: select a version, convert and request the MP3 download](docs/media/envato-demo.gif)

*A silent walkthrough made from real Envato page captures: start screen → version 01 → version 02 → local encoding → download requested. Sampled states, not a speed benchmark. [Capture notes](docs/media/README.md).*

| Before selection | Selected version | Current GitHub edition |
| :---: | :---: | :---: |
| <img src="docs/media/deck-start.jpg" width="240" alt="Start screen asks you to play the required song"> | <img src="docs/media/deck-selected.jpg" width="240" alt="Selected song, author, version and download options"> | <img src="docs/media/deck-current.jpg" width="240" alt="Version 4.6 panel with the GitHub icon"> |

<details>
<summary>See the deck on the actual Envato page</summary>

![Envato native player and Preview Deck together](docs/media/envato-overview.jpg)

</details>

## Install

1. Install **[Tampermonkey from the Chrome Web Store](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)**. The same store listing works in Brave and other compatible Chromium browsers.
2. Click **[Install Envato Preview Deck](https://raw.githubusercontent.com/foxcornlab/envato-preview-deck/main/envato-preview-downloader.user.js)**. Tampermonkey should open an installation page; review it and choose **Install** or **Update**.
3. Open or reload **[Envato Music](https://app.envato.com/music)**.
4. The panel appears at the bottom right. Press Play on the exact song or version you want.

Only keep one copy of this script enabled. If the install link displays source text, confirm Tampermonkey is enabled, then open the link in a normal browser tab. You can also use **Tampermonkey → Utilities → Install from URL** with the same direct link.

If your browser reports userscripts are disabled, follow [Tampermonkey’s official browser setup guidance](https://www.tampermonkey.net/faq.php). Browser and extension versions can have different requirements.

## Use

The first screen says **“Play the required song to start download.”** Download options appear after the selected row starts playing and the script confirms its audio source.

| Control | Result |
| --- | --- |
| **↓ Original** | Saves the selected preview in its actual format, such as `.m4a` or `.mp3`. |
| **↗ Convert to MP3** | Fetches and decodes the selected preview, then encodes a **192 kbps, 44.1 kHz MP3** locally. |
| **− / +** | Collapses or expands the panel. |
| **GitHub icon** | Opens this repository. |

The panel displays the song title, author and version label when available. To select another song or alternate version, use **that row’s Play control**. An unidentified change to the player invalidates the selection. The audio URL and filename are captured together when you start a download, so switching tracks during conversion does not change a conversion already in progress.

### Filenames

When Envato exposes a version label, that exact label becomes the filename:

```text
alexshulgin_funky_main-01_full.mp3
alexshulgin_funky_main-02_full.mp3
```

For rows without a separate version label, the song title is used, such as `Funky.mp3`. No `preview`, author or bitrate suffix is added. An author already included in the version label stays there. Original downloads use the same basename with their original extension.

Spaces, capitalisation and Unicode are preserved. Characters invalid in filenames are replaced with `_`. A browser may add a number when a file with that name already exists.

## Automatic updates — no local server

Updates are hosted on GitHub:

- **[Install / download URL](https://raw.githubusercontent.com/foxcornlab/envato-preview-deck/main/envato-preview-downloader.user.js)**
- **[Update metadata URL](https://raw.githubusercontent.com/foxcornlab/envato-preview-deck/main/envato-preview-downloader.meta.js)**

Tampermonkey checks the metadata according to its update settings and downloads newer versions. Use **Check for updates** to check sooner, then reload Envato. GitHub raw content may take a short time to refresh after a release.

### Moving from the localhost version

Install/update once using the GitHub install link above. This replaces the old `localhost` update URLs with GitHub URLs. After that, the local updater is unnecessary. If you use your existing local updater to receive this version first, it also carries the new GitHub URLs. You do not need to copy and paste future releases.

The script name and namespace are retained to help Tampermonkey recognise the existing installation. If a duplicate is created, disable the older copy.

## Privacy and permissions

Audio decoding and MP3 encoding happen on your computer. Audio is fetched from the preview host; the script does not upload it to a conversion service. The MP3 encoder is bundled, so conversion does not require downloading an encoder from a CDN at runtime. Normal GitHub update checks still require internet access.

| Permission | Purpose |
| --- | --- |
| `GM_download` | Save original preview files through Tampermonkey. |
| `GM_xmlhttpRequest` | Fallback preview fetch when ordinary browser CORS fetch fails. |
| `@connect public-assets.content-platform.envatousercontent.com` | Limits that privileged fallback to the verified Envato preview host. |
| `@sandbox DOM` | Requests a DOM-access sandbox for the panel and player controls. |

The script runs on `app.envato.com` and `elements.envato.com`. Current player selection has been developed against the current `app.envato.com` music layout. The older domain match is retained for compatibility; old layouts are not comprehensively tested. The GitHub icon is an inline SVG and opens this repository only when clicked.

## Limits

- Downloads are **preview audio**, not Envato’s licensed source package. Use Envato’s official download flow for licensed assets.
- MP3 conversion changes the format; it does not improve source quality or remove watermarks.
- Direct HTTPS preview files are supported. Blob URLs, segmented streaming and unrecognised formats show an error.
- Mono and stereo previews are supported. Long files can take more CPU and memory.
- English Play/Pause labels and the current Envato DOM are used to associate the selected row with audio. Other locales and future site redesigns may need changes.
- The panel’s success message for converted MP3s means a browser download was requested. Check your Downloads folder or browser prompt to confirm the save.

## Troubleshooting

**Panel missing:** reload the Envato tab after installation, check the script is enabled for the site, and disable duplicate copies. Follow any browser userscript setup notice shown by Tampermonkey. If it still fails, check the browser console for `[Envato Preview Deck]` messages.

**Still on the start screen:** press Play on the specific song/version row. Playback must start before the script can confirm a selection. An arbitrary already-loaded preview is not selected automatically.

**Download blocked or failed:** check Tampermonkey’s download settings and the browser’s download prompt. Replay the track to refresh its preview URL, then try again.

**Conversion failed:** try Original to confirm the preview is accessible. The browser must be able to decode the source audio. Streaming/blob sources are not supported.

**Wrong or missing version label:** report the page URL, selected row and expected label in [Issues](https://github.com/foxcornlab/envato-preview-deck/issues). Do not include account cookies, tokens or private audio URLs.

## Development

Node.js 22+ is sufficient; the checks require no npm dependencies.

```sh
git clone https://github.com/foxcornlab/envato-preview-deck.git
cd envato-preview-deck
npm test
```

After editing the userscript metadata or version:

```sh
npm run metadata
npm run build:greasyfork
npm test
```

The metadata check prevents publishing a stale update manifest. Tests cover isolated startup, duplicate injection, the repository link, PCM clipping and actual mono/stereo MP3 encoding. Browser checks additionally exercised the selection screen, two song rows, alternate version labels and conversion. They are not a substitute for testing a new Envato layout in Tampermonkey.

## Credits and licences

Based on **Envato Elements — MP3 Downloader v3.1**, credited to **Agent-045**, originally distributed under **CC BY-NC-SA 4.0**. The updated application code retains that licence. The original listing is [Greasy Fork script 583143](https://greasyfork.org/en/scripts/583143).

The bundled **lamejs 1.2.1** MP3 encoder is a separate third-party component under **LGPL-3.0**. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), [LICENSE](LICENSE), and [LICENSES](LICENSES). No claim is made that third-party code is relicensed under the application licence.

This is an independent community script, not affiliated with or endorsed by Envato or Tampermonkey. Use audio in accordance with the rights and licence applicable to it.

## Greasy Fork edition

Install from **[the official Greasy Fork listing](https://greasyfork.org/en/scripts/609817-envato-preview-deck-audio-downloads-mp3)**.

The `dist/envato-preview-deck.greasyfork.user.js` edition keeps the application code readable and loads lamejs 1.2.1 from jsDelivr with a pinned SHA-256 integrity hash to follow Greasy Fork’s library rules. It omits GitHub update directives so Greasy Fork can provide its native updates. The main GitHub edition bundles its encoder and uses GitHub updates. Install one edition at a time.
