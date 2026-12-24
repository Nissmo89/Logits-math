# Lesson Content Template

This is the canonical learner-facing content structure for **Math** and **Intuition** assets. It follows the requested lesson outline while allowing the actual interaction to differ by concept.

The file is named `content.md` inside an asset folder. Machine-readable metadata belongs in `meta.json`; interactive configuration belongs in `playground.json`. Do not duplicate metadata in Markdown front matter.

---

# {Topic Name}

> {One or two sentences: what the learner will understand or be able to do after this lesson. Name the actual idea. Avoid generic claims such as “This is an important topic in programming.”}

---

## Learning Path

```mermaid
flowchart TD
    A["{Topic Name}"] --> B["Concept"]
    B --> C["Playground"]
    C --> D["Worked Example"]
    D --> E["Practice"]
    E --> F["Practice 1"]
    E --> G["Practice 2"]
    E --> H["Practice 3"]
```

The diagram describes the learner's route through this asset. Keep it accurate. Remove a node if the asset genuinely does not contain that activity; never leave a placeholder node just to preserve the diagram's shape.

---

## Concept

### Key Idea

{Explain the central relationship in plain, precise language. Start with what changes, what stays fixed, and why the operation or rule behaves as it does. Use one idea per paragraph.}

### Important Terms

| Term | Meaning |
| :--- | :--- |
| **{Term 1}** | {Short definition in the context of this lesson.} |
| **{Term 2}** | {Short definition in the context of this lesson.} |
| **{Term 3}** | {Short definition in the context of this lesson.} |

Include only terms the learner needs to understand the rest of the page. Do not pad this table with obvious words.

### Formula

```text
{Formula, rule, or a compact symbolic relationship.}
```

{Define every symbol that is not self-evident. State any domain restrictions, such as `n >= 0`, when they matter. If the lesson is conceptual and has no formula, replace this subsection with `### Rule` or remove it.}

> **Remember:** {One useful rule, boundary condition, or common misconception. It must prevent a real mistake.}

---

## Playground

{One sentence explaining what the learner should explore. State the relationship they should notice, not just “Experiment with the values below.”}

**Interaction:** `{playground-id}`  
**Main question:** {What should the learner discover by changing, selecting, or stepping through something?}

{The application renders the configured interactive component from `playground.json` here. Markdown is the fallback explanation if the interactive component cannot load.}

**Observe:** {Describe the one or two outcomes worth paying attention to. Do not pre-answer the activity.}

**Try this:** {A focused exploration prompt with a concrete starting value or action.}

---

## Worked Example

### Problem

{A representative problem that uses the exact concept taught above. Include all required values and constraints.}

### Solution

**Step 1 — {Action}**  
{Explain why this is the correct first move.}

```text
{Calculation, state trace, or small diagram.}
```

**Step 2 — {Action}**  
{Explain the next transformation and connect it to the key idea.}

```text
{Calculation, state trace, or small diagram.}
```

### Answer

```text
{Final result.}
```

> **Why this works:** {Explain the underlying reason in one or two sentences. Do not merely repeat the calculation.}

---

## Practice

Try each problem before revealing its answer. The three default questions should test different forms of understanding rather than repeat the same operation with new numbers.

### Practice 1 — Recognize

**Problem:** {A short question that checks whether the learner recognizes the relationship or rule.}

<details>
<summary>Show answer</summary>

**Answer:** {Correct answer.}

**Reasoning:** {A short explanation of why it is correct and why the most tempting alternative is wrong, if relevant.}

</details>

### Practice 2 — Apply

**Problem:** {A new input or variation that requires the learner to calculate, manipulate, or predict.}

<details>
<summary>Show answer</summary>

**Answer:** {Correct answer.}

**Reasoning:** {Show the essential steps.}

</details>

### Practice 3 — Transfer

**Problem:** {A small transfer question: a less familiar value, a boundary case, a changed condition, or a link to a later skill.}

<details>
<summary>Show answer</summary>

**Answer:** {Correct answer.}

**Reasoning:** {Explain the idea that transfers to the next asset.}

</details>

---

## Further Learning

Include this section only when a resource adds something that the lesson does not already explain.

- [{Resource title}]({URL}) — {What it adds and why it is worth opening.}

---

## Authoring rules

1. **One learning objective.** A lesson teaches one central concept or a tightly related pair. Split unrelated ideas into separate assets.
2. **A real mental model.** The playground must expose the relationship from the Key Idea. A table of editable numbers is not enough unless the changing result is explained and useful.
3. **No unearned complexity.** Use the learner's actual prerequisite level. Do not turn a secondary school idea into a nursery explanation, and do not introduce advanced terminology before it is needed.
4. **Worked examples must be complete.** Every step must follow from the previous step. Do not skip the transformation the learner is supposed to learn.
5. **Practice must progress.** Recognition → application → transfer is the default. Change the sequence only when the concept demands it.
6. **Answers must be checkable.** Numeric answers specify accepted precision or exactness; symbolic answers define equivalence; code tasks use the Micro Challenge contract instead of prose-only answer blocks.
7. **No filler.** Avoid “In this exciting lesson,” repeated summaries, generic encouragement, fake real-world applications, and obvious definitions.
8. **No fabricated resources.** Every external resource must have a working, author-verified URL and an accurate description.
9. **Notation is consistent.** Define variables, units, assumptions, and valid ranges. Verify every worked calculation and practice answer independently.
10. **Keep learner-facing copy short.** The interface should carry navigation and state. The lesson should carry the reasoning.

## Asset-type variation

### Math

- Teach a mathematical relationship, not a list of facts.
- Prefer a quantitative interaction: number line, parameter explorer, table, graph, geometry, vector, or matrix.
- Include domain restrictions and edge cases.
- The learner should make at least one prediction or compare two conditions.

### Intuition

- Teach a process or mechanism: state changes, traversal, accumulation, branching, transformation, or flow.
- Prefer step-through, trace, or causal graph interactions.
- Show the state before and after each meaningful step.
- Ask the learner to predict the next state at least once when prediction is meaningful.
- Do not force a formula section if it adds no value.

### Micro Challenge

Do not use this lesson template as the source of truth for executable tests. Use `microcode-contract.md`. A Micro Challenge may link back to a Math or Intuition asset, but it must have its own prompt, starter code, testcase set, and reference solution.
