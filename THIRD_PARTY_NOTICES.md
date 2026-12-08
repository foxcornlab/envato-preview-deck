# Third-party notices

## Original application

Envato Elements — MP3 Downloader v3.1, credited to Agent-045.

- Original listing: https://greasyfork.org/en/scripts/583143
- Licence: Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International.
- Updated by foxcornlab: current Envato player support, local MP3 conversion, explicit song/version selection, redesigned UI, version filenames, GitHub distribution.
- Licence text: ../LICENSE (the LICENSE file in the repository root).

## lamejs 1.2.1

The encoder embedded inside `getBundledEncoder()` is the browser distribution of lamejs 1.2.1, an MP3 encoder by Alexander Zhukov, based on jump3r and LAME. The bundled encoder is unmodified and isolated inside a private function.

- Upstream: https://github.com/zhuker/lamejs
- Exact package: https://registry.npmjs.org/lamejs/-/lamejs-1.2.1.tgz
- Licence: GNU Lesser General Public License, version 3.
- Licence text: [LICENSES/LGPL-3.0.txt](LICENSES/LGPL-3.0.txt).
- Source distribution: [vendor/lamejs-1.2.1.tgz](vendor/lamejs-1.2.1.tgz), including source modules, build files and browser bundles supplied in that npm release. Extract with `tar -xzf vendor/lamejs-1.2.1.tgz`.

The application’s CC licence does not replace the encoder’s LGPL licence. You may inspect or replace the encoder independently in the userscript; preserve applicable notices when redistributing.

## GitHub mark

The inline GitHub mark is based on the GitHub/Octicons mark, distributed under MIT. See [LICENSES/Octicons-MIT.txt](LICENSES/Octicons-MIT.txt). GitHub is a trademark of its owner.
