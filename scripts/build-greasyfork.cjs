const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
let script = fs.readFileSync(path.join(root, 'envato-preview-downloader.user.js'), 'utf8');
const library = execFileSync('tar', ['-xzOf', path.join(root, 'vendor/lamejs-1.2.1.tgz'), 'package/lame.min.js']);
const hash = crypto.createHash('sha256').update(library).digest('base64');
script = script.replace(/^\/\/ @name\s+.*$/m, '// @name         Envato Preview Deck — Audio Downloads & MP3');
script = script.replace(/^\/\/ @(?:updateURL|downloadURL)\s+.*\n/gm, '');
script = script.replace('// @run-at', `// @require      https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js#sha256=${hash}\n// @run-at`);
const start = script.indexOf('    let bundledEncoder;');
const end = script.indexOf('    function pcm16(', start);
if (start < 0 || end < 0) throw new Error('Could not locate bundled encoder.');
script = script.slice(0, start) + `    function getBundledEncoder() {
        if (typeof lamejs === 'undefined') throw new Error('MP3 encoder did not load. Reinstall the script and reload Envato.');
        return lamejs;
    }
` + script.slice(end);
const target = path.join(root, 'dist/envato-preview-deck.greasyfork.user.js');
if (process.argv.includes('--check')) {
  if (fs.readFileSync(target, 'utf8') !== script) throw new Error('Greasy Fork build is stale.');
  console.log('PASS: Greasy Fork edition matches source and pins encoder integrity.');
} else {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, script);
}
