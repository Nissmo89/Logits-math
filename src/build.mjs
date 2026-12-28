// Build every Markdown lesson under Content/source into Logits's immutable
// built-lesson format:
//
//   dist/<lesson-id>.html          self-contained page shell (loads shared assets)
//   dist/assets/v1/...             shared CSS, JS, fonts, and licenses
//   dist/manifest.json             discovery file consumed by Logits
//
// Optional flags for GitHub Releases:
//   --source-commit <sha>          records the source commit in the manifest
//   --release <tag>                records the release tag in the manifest
//   --release-base <url>           uploads flat release asset copies under
//                                  dist/release/ and points manifest file URLs
//                                  at the immutable release tag
//
// Usage:
//   node src/build.mjs
//   node src/build.mjs --source-commit abc123 --release lessons-v1 --release-base https://github.com/OWNER/REPO/releases/download/lessons-v1
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {parseLesson} from './parse.mjs';

const root = path.join(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const katexDir = 'node_modules/katex/dist';
const katexFonts = path.join(root, katexDir, 'fonts');
const bundledFonts = {
  'inter-latin-wght-normal.woff2': path.join(root, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'),
  'jetbrains-mono-latin-wght-normal.woff2': path.join(root, 'node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2')
};

const args = process.argv.slice(2);
function option(name, fallback = '') {
  const index = args.indexOf(name);
  if (index === -1) return fallback;
  const value = args[index + 1];
  if (!value || value.startsWith('--')) throw new Error(`${name} needs a value`);
  return value;
}
const sourceCommit = option('--source-commit', process.env.GITHUB_SHA || 'local');
const release = option('--release', 'local');
const releaseBase = option('--release-base', '').replace(/\/+$/, '');
const outArg = option('--out-dir', 'dist');
const outDir = path.isAbsolute(outArg) ? outArg : path.join(root, outArg);

// KGJS uses eval() as a fallback, and needs it only for its own palette strings.
// Swap it for a palette lookup so lesson text can never execute.
function kgjs() {
  const src = read('vendor/kg.js');
  if (!src.includes('eval(name)')) throw new Error('KGJS changed: re-check the eval patch');
  return src.replace('eval(name)',
    '((m)=>m?d3[m[1]][+m[2]]:name)(/^d3\\.(scheme\\w+)\\[(\\d+)\\]$/.exec(name))');
}

// Shared pieces. katex.min.js loads after kg-lib.js so that one KaTeX version matches the CSS.
const katexCss = () => read(`${katexDir}/katex.min.css`)
  .replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]*/g, 'src:url($1) format("woff2")');
const bundle = {
  'core.css': () => `${katexCss()}\n${read('src/theme.css')}`,
  'core.js': () => `${read(`${katexDir}/katex.min.js`)}\n${read('src/runtime.js')}`,
  'graph.css': () => read('vendor/kg.css'),
  'graph.js': () => `${read('vendor/kg-lib.js')}\n${kgjs()}`
};

function page(lesson) {
  const graph = lesson.blocks.some(b => b.kind === 'playground');   // no graph, no KGJS
  const css = [graph && 'graph.css', 'core.css'].filter(Boolean);
  const js = [graph && 'graph.js', 'core.js'].filter(Boolean);
  const head = css.map(f => `<link rel="stylesheet" href="assets/v1/${f}">`).join('');
  const tail = js.map(f => `<script src="assets/v1/${f}"></script>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${head}</head><body><main id="app"></main>
<script type="application/json" id="lesson">${JSON.stringify(lesson).replace(/</g, '\\u003c')}</script>
${tail}</body></html>`;
}

function walkMarkdown(dir) {
  const files = [];
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkMarkdown(full));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) files.push(full);
  }
  return files;
}

function stringList(value) {
  if (Array.isArray(value)) {
    return value.map(item => String(item ?? '').trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value.split(',').map(item => item.trim()).filter(Boolean);
  }
  return [];
}

function positiveInt(value, fallback) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
}

function sha256(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function flatAssetName(filePath) {
  return filePath.replace(/[^A-Za-z0-9._-]/g, '__');
}

const sourceDir = path.join(root, 'Content', 'source');
const sourceFiles = walkMarkdown(sourceDir).sort();
if (!sourceFiles.length) {
  console.error(`No Markdown lessons found under ${path.relative(root, sourceDir)}. Add Content/source/<lesson>.md first.`);
  process.exit(1);
}

// Parse and validate every lesson before writing anything.
const parsed = [];
const seen = new Set();
let failed = false;
for (const file of sourceFiles) {
  try {
    const lesson = parseLesson(fs.readFileSync(file, 'utf8'));
    const id = String(lesson.meta.id);
    if (!/^[\w-]+$/.test(id)) throw new Error(`id may use letters, digits, _ and - only: ${id}`);
    if (seen.has(id)) throw new Error(`duplicate lesson id: ${id}`);
    seen.add(id);
    const meta = lesson.meta;
    const version = positiveInt(meta.version, 1);
    // Runtime state is versioned so changing this value resets learner progress.
    meta.version = version;
    parsed.push({file: path.relative(root, file), id, version, lesson});
  } catch (error) {
    failed = true;
    console.error(`${path.relative(root, file)}: ${error.message}`);
  }
}
if (failed) process.exit(1);
parsed.sort((a, b) => a.id.localeCompare(b.id));

fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(outDir, {recursive: true});

const files = new Map();
function addText(relativePath, content) {
  const bytes = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');
  files.set(relativePath, bytes);
}

const assetRoot = path.join(outDir, 'assets', 'v1');
fs.mkdirSync(path.join(assetRoot, 'fonts'), {recursive: true});
for (const [name, make] of Object.entries(bundle)) addText(`assets/v1/${name}`, make());
for (const font of fs.readdirSync(katexFonts).filter(name => name.endsWith('.woff2')).sort()) {
  addText(`assets/v1/fonts/${font}`, fs.readFileSync(path.join(katexFonts, font)));
}
for (const [name, source] of Object.entries(bundledFonts)) {
  addText(`assets/v1/fonts/${name}`, fs.readFileSync(source));
}
addText('assets/v1/KGJS-LICENSE', fs.readFileSync(path.join(root, 'vendor/KGJS-LICENSE')));
for (const [pkg, out] of [['inter', 'Inter-LICENSE.txt'], ['jetbrains-mono', 'JetBrainsMono-LICENSE.txt']]) {
  addText(`assets/v1/${out}`, fs.readFileSync(path.join(root, `node_modules/@fontsource-variable/${pkg}/LICENSE`)));
}

const lessons = [];
for (const item of parsed) {
  const {id, version, lesson} = item;
  const meta = lesson.meta;
  const html = page(lesson);
  const entry = `${id}.html`;
  addText(entry, html);
  const entryBytes = files.get(entry);
  const contentHash = sha256(entryBytes);
  const assetType = String(meta.asset_type || meta.assetType || meta.type || 'math').trim() || 'math';
  const primaryCategory = String(meta.primary_category || meta.primaryCategory || meta.category || 'math').trim().toLowerCase() || 'math';
  const difficulty = String(meta.difficulty || 'easy').trim().toLowerCase() || 'easy';
  const summary = String(meta.summary || meta.description || '').trim();
  lessons.push({
    id,
    type: assetType,
    title: String(meta.title),
    summary,
    difficulty,
    primaryCategory,
    tags: stringList(meta.tags),
    skills: stringList(meta.skills),
    estimatedMinutes: positiveInt(meta.estimated_minutes ?? meta.estimatedMinutes, 5),
    version,
    entry,
    size: entryBytes.length,
    sha256: contentHash,
    contentHash,
    track: meta.track == null ? null : String(meta.track)
  });
  console.log(`ok ${path.relative(root, path.join(outDir, entry))} (${(entryBytes.length / 1024).toFixed(1)} KB)`);
}

const sortedPaths = [...files.keys()].sort();
const releaseDir = path.join(outDir, 'release');
const releaseNames = new Map();
if (releaseBase) fs.mkdirSync(releaseDir, {recursive: true});
const manifestFiles = sortedPaths.map(filePath => {
  const bytes = files.get(filePath);
  const checksum = sha256(bytes);
  let url = filePath;
  if (releaseBase) {
    const flat = flatAssetName(filePath);
    if (releaseNames.has(flat)) {
      throw new Error(`release asset name collision: ${flat} (${releaseNames.get(flat)} and ${filePath})`);
    }
    releaseNames.set(flat, filePath);
    fs.writeFileSync(path.join(releaseDir, flat), bytes);
    url = `${releaseBase}/${encodeURIComponent(flat)}`;
  }
  return {path: filePath, url, size: bytes.length, sha256: checksum};
});

for (const filePath of sortedPaths) {
  const target = path.join(outDir, ...filePath.split('/'));
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.writeFileSync(target, files.get(filePath));
}

const manifest = {
  schemaVersion: 1,
  repository: path.basename(root),
  assetType: 'math',
  sourceCommit,
  release,
  generatedAt: new Date().toISOString(),
  lessons,
  files: manifestFiles
};
const manifestPath = path.join(outDir, 'manifest.json');
fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`manifest ${path.relative(root, manifestPath)} (${lessons.length} lesson${lessons.length === 1 ? '' : 's'}, ${manifestFiles.length} files)`);
