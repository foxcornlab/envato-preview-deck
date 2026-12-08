const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'envato-preview-downloader.user.js'), 'utf8');
const metadata = script.split('// ==/UserScript==')[0] + '// ==/UserScript==\n';
const target = path.join(root, 'envato-preview-downloader.meta.js');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== metadata) {
    throw new Error('Metadata is out of date. Run npm run metadata.');
  }
  if (!metadata.includes('@updateURL    https://raw.githubusercontent.com/foxcornlab/envato-preview-deck/main/')) throw new Error('Update URL must point to GitHub.');
  if (metadata.includes('localhost')) throw new Error('Production metadata must not depend on localhost.');
  console.log('PASS: metadata matches script and uses GitHub updates.');
} else {
  fs.writeFileSync(target, metadata);
}
