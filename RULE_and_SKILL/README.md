# Logits — Learning Asset and UX Specification

This folder contains the first content, interface, and execution contracts for Logits' repository-backed learning assets.

## Documents

| File | Responsibility |
|---|---|
| [`template.md`](template.md) | Canonical lesson-content template for Math and Intuition assets. Includes the learner-facing order and writing rules. |
| [`design.md`](design.md) | UX audit of the supplied Deep-ML PDF and the parts Logits should adopt, change, or avoid. |
| [`token.md`](token.md) | Observed color/font evidence plus a practical Logits token set for spacing, typography, borders, radii, and states. |
| [`playground.md`](playground.md) | Playground design principles, reusable interaction families, data-driven configuration, and the learner experience for code activities. |
| [`asset-contract.md`](asset-contract.md) | Shared metadata, repository layout, publishing flow, AI-generation constraints, and validation rules for the three asset repositories. |
| [`microcode-contract.md`](microcode-contract.md) | Micro Challenge task format, Python starter code, testcase schema, runner/harness behavior, feedback, and security boundaries. |

## Product boundary

Logits has four learner-facing asset types:

1. **Math** — understand the mathematical relationship.
2. **Intuition** — build a mental model of a process or idea.
3. **Micro Challenge** — express one small idea in working Python code.
4. **Full Problem** — combine multiple skills in a complete programming problem.

The three repositories covered here are:

- `logits_math`
- `logits_intuition`
- `logits_microCode`

These repositories publish supporting learning assets. They do not replace the Full Problem judge or turn every asset into a coding problem. Full Problems remain the integrated assessment at the end of a learning route and should reuse compatible metadata and execution principles.

## Source basis and limits

- **Visual reference:** `Math Problems _ Deep-ML.pdf`, four pages. The main lesson is visible on pages 1–3; page 4 is mostly footer space. Page references in `design.md` refer to this PDF.
- **Existing Logits architecture:** the Library document `doc.md` (December 23, 2026), which defines Math, Intuition, Micro Challenges, Full Problems, skill relationships, learner evidence, incremental graph updates, and Python challenge execution.
- **User-provided lesson outline:** the structure in the request: Learning Path, Concept, Playground, Worked Example, Practice.

No existing `design.md` or `token.md` was present in the available Library search. The files with those names in this package are therefore new specifications, not audits of an unavailable source file.

The color samples in `token.md` were sampled from the rendered PDF. Layout measurements and some component dimensions are recommendations for Logits, not claims about Deep-ML's original CSS. The PDF demonstrates a light appearance; it does not provide enough evidence to specify a complete dark palette.

## Non-negotiable product rules

- A playground must make a concept easier to reason about. It is not decoration and is not automatically a chart.
- Math and Intuition assets may ask the learner to predict, manipulate, trace, or explain without requiring code.
- Micro Challenges ask the learner to write code. They need a real execution harness and real testcases, not a simulated output panel.
- A Full Problem is a separate integrated assessment. A Micro Challenge passing state must not be presented as the Full Problem `Solved` badge.
- The content graph recommends only assets that actually exist. AI may suggest links; it cannot silently create mandatory prerequisites or invent asset IDs.
- AI-generated assets start as drafts. They are validated and reviewed before publication.
- Keep each asset narrow. Remove filler, repeated explanations, decorative interactions, and generic motivational copy.

## Recommended implementation order

1. Freeze the shared metadata and folder contract in `asset-contract.md`.
2. Build the Markdown lesson renderer from `template.md`.
3. Build a small set of reusable playground renderers from `playground.md`.
4. Implement the Micro Challenge runner and testcase contract from `microcode-contract.md`.
5. Add repository validation and publishing only after the content contracts are stable.
