# Logits-math lessons

This repository owns the authored Markdown lessons and the build/publish pipeline that delivers them to the Logits app.

- `Content/source/**/*.md` — authored lesson source. This is the hand-edited input.
- `vendor/logitsmd/` — git submodule pinned to the shared [`logitsmd`](https://github.com/Nissmo89/LogitsMD) compiler. It validates Markdown lessons and emits built HTML pages, shared CSS/JS/fonts, and `manifest.json`.
- `.github/workflows/publish-lessons.yml` — continuous delivery. On every push to `main` it builds the lessons and publishes an immutable GitHub Release containing `manifest.json` and all built files.

Logits never compiles Markdown and never reads raw source files from this repository. It fetches the `manifest.json` from the latest GitHub Release, verifies every built file's size and SHA-256, caches the files locally, and serves them from its `/lessons/` route.

Lessons use renderer `1.0` unless their frontmatter opts into a newer version. Renderer `1.1` adds plug-in playground components (`::matmul` and `::dot`); see `vendor/logitsmd/KEYWORDS.md` for the authoring syntax.

## Author a lesson

Create or edit a Markdown file under `Content/source/`. Subfolders are discovered recursively. The file must start with YAML frontmatter, and its `id` must be unique, stable, and use only letters, digits, `_`, and `-`. The built page is named `<id>.html`.

```markdown
---
id: vector-operations
title: Vector Operations
summary: One or two sentences describing the learning outcome.
difficulty: easy
primary_category: math
tags: [vectors, linear-algebra, dot-product]
skills: [vector_addition, scalar_multiplication, dot_product]
estimated_minutes: 8
version: 1
track: Linear Algebra for Machine Learning
---

:::concept
Explanation with Markdown, `$inline$` math, and `$$display$$` math.
:::

:::playground
Interactive description.

```kg
params:
  - {name: ux, value: 3, min: -5, max: 5, round: 0.1}
calcs:
  dot: (params.ux * params.vx + params.uy * params.vy)
layout:
  OneGraph: {}
```

::readout{label="u · v" value="dot" digits=2}
:::

:::example{title="Worked example"}
Step-by-step solution.
:::

::::practice{type=choice id="dot-sign"}
Question text.

- [ ] Wrong answer
- [x] Correct answer

:::hint
Optional hint shown before trying an answer.
:::
::::

::::practice{type=numeric id="dot-value" answer=11 tolerance=0}
Compute the value.
::::

:::further
- [Reference title](https://example.com/lesson) Optional note.
:::
```

### Frontmatter fields

| Field | Required | Notes |
|---|---|---|
| `id` | Yes | Stable identifier (`^[\w-]+$`). Do not rename an existing lesson; it is the learner-progress key and output filename. |
| `title` | Yes | Display title. |
| `difficulty` | Yes | `easy`, `medium`, `hard`, or a starter/foundational value; Logits normalizes and displays it. |
| `summary` | Recommended | Short learner-facing description. |
| `primary_category` | Recommended | Topic category, e.g. `math`, `logic`, `bits`, `strings`, `arrays`, `patterns`, `algorithms`, `structures`, `grids`. Defaults to `math`. |
| `tags` | Optional | YAML list or comma-separated string. |
| `skills` | Optional | YAML list or comma-separated string of stable skill IDs. |
| `estimated_minutes` | Optional | Positive integer; defaults to `5`. |
| `version` | Optional | Positive integer; defaults to `1`. Increment it when changing practice questions/answers so Logits resets saved answers for that lesson. |
| `track` | Optional | Display grouping such as a learning track. |
| `renderer` | Optional | Quoted string selecting the compiler renderer, e.g. `renderer: "1.1"`. Defaults to `1.0`. |

### Body directives

Top-level blocks must appear in this order (some may repeat, e.g. multiple `:::practice` blocks): `concept` → `playground` → `example` → `practice` → `further`. `concept`, `example`, and `practice` are required.

- `:::concept` — Markdown explanation with TeX (`$...$`, `$$...$$`). TeX is validated at build time.
- `:::playground` — prose plus one fenced ```` ```kg ```` YAML block. Allowed `kg` keys: `params`, `calcs`, `layout`, `colors`, `aspectRatio`. Expressions are allow-listed (no HTML, JavaScript, or unsafe identifiers). Add `::readout{label="..." value="calcName" digits=2}` leaf directives for displayed `calcs` values.
  - With `renderer: "1.1"`, a playground may also use components such as `::matmul{a="1 2; 3 4" b="5 6; 7 8"}` or `::dot{a="1 2 3" b="4 -1 2"}`. See `vendor/logitsmd/KEYWORDS.md` for attribute limits and examples.
- `:::example{title="..."}` — worked example content.
- `:::practice{type="choice" id="..."}` — choice question with a Markdown checklist; exactly one item must be marked `[x]`.
- `:::practice{type="numeric" id="..." answer="11" tolerance="0"}` — numeric question; `answer` is required, `tolerance` defaults to `1e-6`.
  - `id` is optional; if omitted the builder generates `practice-<blockIndex>`. Prefer explicit, stable IDs so saved progress matches existing answers. IDs must be unique within the lesson.
  - Nest an optional `:::hint` block inside a practice block. When nesting directives, use a longer outer fence such as `::::practice` and close with `::::`.
- `:::further` — Markdown bullet list where each item starts with an `http(s)` link, optionally followed by a note.

Links and images must use `http(s)://` URLs. Build failures report the source file and line number and stop before publishing.

`Content/source/vector-operations.md` is a complete working example. The files under `RULE_and_SKILL/` remain useful design notes, but the older workflow assets in `assets/` and the legacy root `manifest.json` are not built or published by this pipeline.

## Build locally

Requirements: Node.js 22+, npm, and Git (to initialize the submodule).

```powershell
cd C:\Users\khali\Code\logits_assets_repo\logits_math
git submodule update --remote --init --recursive
npm ci --prefix vendor/logitsmd
npm run build
```

The compiler lives in the `vendor/logitsmd` submodule and keeps its own dependencies in `vendor/logitsmd/node_modules`. `npm run build` invokes the CLI from this repository:

```powershell
node vendor/logitsmd/bin/build.mjs `
  --source-dir ../../Content/source `
  --out-dir ../../dist `
  --repository logits_math
```

The CLI resolves relative `--source-dir`/`--out-dir` paths against `vendor/logitsmd`, hence the `../../` prefix. It writes `dist/` (gitignored and not committed):

```text
dist/<lesson-id>.html                 page shell with embedded lesson JSON
dist/assets/v1/core.css               shared CSS (including KaTeX CSS and theme)
dist/assets/v1/core.js                shared runtime (KaTeX + lesson runtime)
dist/assets/v1/graph.css|graph.js     included for 1.0 lessons with a playground
dist/assets/v1/fonts/...              bundled fonts
dist/assets/v1/*LICENSE*              bundled license files
dist/assets/v1.1/...                  only if a lesson uses renderer 1.1
dist/manifest.json                    discovery manifest for Logits
```

`npm run validate` runs the same build into `.build-check/` (also gitignored) without touching `dist/`.

To test the exact GitHub Release layout locally:

```powershell
npm run build -- `
  --source-commit local-test `
  --release lessons-v1.1 `
  --release-base http://127.0.0.1:8872
```

With `--release-base`, the builder also writes flat upload-ready copies to `dist/release/` (path separators become `__`, e.g. `assets/v1/core.js` becomes `assets__v1__core.js`) and writes those release URLs into `manifest.json`. GitHub Releases requires flat asset filenames, while the manifest keeps the logical `path` used by Logits's local cache.

### Manifest shape

`dist/manifest.json` contains:

- Top level: `schemaVersion` (`1`), `repository`, `assetType`, `sourceCommit`, `release`, `generatedAt`.
- `lessons[]`: `id`, `type`, `title`, `summary`, `difficulty`, `primaryCategory`, `tags`, `skills`, `estimatedMinutes`, `version`, `entry`, `size`, `sha256`, `contentHash`, `track`, `rendererVersion`.
- `files[]`: `path` (logical cache path), `url` (download URL; relative for local builds, immutable release URL for CI builds), `size`, `sha256`.

The builder scans and validates all Markdown files before writing anything, rejects duplicate lesson IDs, sorts lessons and file entries deterministically, and includes every built file in `files[]`.

## GitHub setup and Releases

Do these once in the GitHub repository (`Nissmo89/Logits-math`):

1. **Make the repository public.** Logits downloads releases without authentication, which works for public repositories. A private repository's release assets require credentials; if you must keep it private, host `manifest.json` and the built files behind an authenticated URL you control and set `LOGITS_LESSONS_MANIFEST_URL` in Logits.
2. **Enable Actions** (Settings → Actions → General → Actions permissions → allow Actions).
3. **Allow the workflow token to write releases:** Settings → Actions → General → Workflow permissions → **Read and write permissions** → Save. The workflow already declares `permissions: contents: write`, but repository/org policy can still block it.
4. **Push to `main`** (or run the workflow manually). GitHub creates releases and tags automatically; do not create them by hand.

Publish a new/updated lesson:

```powershell
cd C:\Users\khali\Code\logits_assets_repo\logits_math
npm run validate
git add Content/source package.json package-lock.json .gitmodules vendor/logitsmd .github/workflows/publish-lessons.yml .gitignore README.md
git commit -m "Add lesson title"
git push origin main
```

You can also trigger a rebuild without a source change from the GitHub **Actions** tab → **Publish lessons** → **Run workflow**.

The submodule is configured with `branch = main` in `.gitmodules`. The publish workflow updates `vendor/logitsmd` to the latest `Nissmo89/LogitsMD` `main` commit on every run, so new lessons always build with the newest compiler. Locally, run `git submodule update --remote vendor/logitsmd` to move the checkout to the latest compiler; verify `npm run validate`, and commit the updated `vendor/logitsmd` gitlink if you want plain checkouts to record that revision.

### What the workflow does

`.github/workflows/publish-lessons.yml` runs on pushes to `main` that touch `Content/source/**`, `vendor/**`, `.gitmodules`, `package.json`, `package-lock.json`, or the workflow file, plus manual dispatch. It:

1. Checks out the repository, then runs `git submodule update --remote --init vendor/logitsmd` to fetch the latest LogitsMD `main` commit and logs the commit hash used.
2. Installs Node.js 22 with npm caching keyed on the updated `vendor/logitsmd/package-lock.json`.
3. Installs the compiler dependencies inside the submodule with `npm ci --prefix vendor/logitsmd`.
4. Computes an immutable release tag `lessons-v${GITHUB_RUN_NUMBER}.${GITHUB_RUN_ATTEMPT}` and the release URL base `https://github.com/${GITHUB_REPOSITORY}/releases/download/${TAG}`.
5. Runs `node vendor/logitsmd/bin/build.mjs --source-dir "$GITHUB_WORKSPACE/Content/source" --out-dir "$GITHUB_WORKSPACE/dist" --repository "${{ github.event.repository.name }}" --source-commit "$GITHUB_SHA" --release "$TAG" --release-base "$BASE_URL"`.
6. Validates that `dist/manifest.json` lists lessons and that every flat release asset exists.
7. Uploads the full `dist/` folder as a workflow artifact.
8. Runs `gh release create "$TAG" dist/manifest.json dist/release/* --latest ...`, creating a release whose assets include `manifest.json` and every built file.

The `--latest` flag makes GitHub's `/releases/latest/download/...` URL resolve to this release. The stable manifest URL consumed by Logits is:

```text
https://github.com/Nissmo89/Logits-math/releases/latest/download/manifest.json
```

Each release's `manifest.json` points its file URLs at that same immutable tag (`/releases/download/lessons-v.../...`), so a sync can never mix files from different builds.

Verify the published manifest after the workflow finishes:

```powershell
curl.exe -L https://github.com/Nissmo89/Logits-math/releases/latest/download/manifest.json
```

The GitHub **Releases** page shows each published build; the newest non-prerelease becomes **Latest**. Old releases are kept, so previous build files remain downloadable and verifiable. The workflow artifact under the Actions run also retains the unflattened `dist/` tree for debugging.

### How Logits picks up releases

Logits checks the manifest in the background on startup and downloads only new or changed files (by SHA-256), skipping files already cached. It writes the built files under `<user data>/lessons/` and registers each lesson in the Library. Bump frontmatter `version` for a lesson to reset learners' saved answers for that lesson when the new release is synced.

For Logits-side configuration (`LOGITS_LESSONS_MANIFEST_URL`, sync APIs, cache locations, local/bundled fallback), see the Logits repository's `parts/lesson-feed-sync.md`.
