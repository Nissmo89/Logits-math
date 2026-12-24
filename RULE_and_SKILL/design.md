# Logits — UX and Visual Design Notes

## 1. Scope and reference

This document audits the supplied four-page **Math Problems | Deep-ML** PDF. The lesson shown is **“Backpropagation and the Chain Rule.”** The design observations below come from the rendered page images and extracted content, not from access to Deep-ML's source CSS or component implementation.

The reference shows a light appearance. It does not provide enough evidence to reconstruct the dark theme, mobile layout, keyboard behavior, or screen-reader implementation. Those are Logits requirements to design and test separately.

## 2. The reference lesson's information architecture

The visible lesson has a deliberate sequence:

1. **Global header** — brand, level, premium status, profile, notifications, search, theme control, and menu.
2. **Lesson context** — back link, difficulty, subject/track, “What do I need first?” action, title, and reset-progress action.
3. **Concept** — a bordered reading surface with a concise explanation.
4. **Playground** — the largest instructional surface: a computational graph, clickable derivative edges, live values, a computed gradient, and parameter sliders.
5. **Worked Example** — a bordered, collapsed row containing the prompt and a disclosure chevron.
6. **Practice** — three numbered activities in separate cards; one multiple-choice question and two numeric-answer questions are visible in the PDF.
7. **Further Learning** — two external resources presented as compact resource rows.
8. **Site footer** — global navigation and social links, visually separated from the lesson.

The most important choice is that the playground follows the concept directly. The learner can test the idea before being asked to solve a worked example or practice question.

## 3. Page-by-page observations

### Page 1 — context, concept, and the main playground

**Lesson context**

- A back link appears first, followed by compact metadata pills for difficulty and track.
- “What do I need first?” is an obvious prerequisite-discovery action. It is relevant to Logits' adaptive learning graph and should be retained as a first-class lesson action.
- The lesson title is the strongest text element. Reset progress sits on the same horizontal line but is visually quieter.
- The metadata pills are outlined, not filled with saturated colors. Difficulty gets a small amber indicator rather than a large warning badge.

**Concept card**

- A small uppercase section label establishes the section without competing with the content.
- The explanation is short enough to scan and contains the essential mathematical relationship.
- The card has a white surface, thin neutral border, moderate corner radius, and no strong shadow.
- There is generous padding around the text. The explanation is not squeezed into a dense callout.

**Playground card**

- It receives more vertical space than the Concept card because the interaction is the main teaching instrument.
- A centered instruction tells the learner exactly what to do: tap an edge to inspect its local derivative.
- The computational graph is the focal point. Inputs `w`, `x`, and `b` feed `z`; `z` feeds the activation; the activation and target feed the loss.
- Nodes have restrained outlines, compact labels, and a monospaced treatment for symbols and values. Directed arrows make the dependency direction visible.
- Edge labels show local quantities. The expression for `dL/dw` is shown separately as the product along the path.
- Sliders sit below the graph, with a visible numeric value beside each control.
- The graph, derived value, and controls belong to one coherent card rather than three unrelated widgets.
- A small pixel-art helper sits in the lower-right corner. It is secondary to the learning task.

**What this achieves**

The learner is not merely shown the chain rule. The graph makes the chain of dependencies visible, and edge selection localizes one part of the derivative. The sliders let the learner change the system while keeping the mathematical consequence on screen.

### Page 2 — worked example and early practice

**Worked Example**

- The example is presented as a compact bordered disclosure card.
- Its prompt remains visible even while the detailed solution is collapsed.
- The chevron communicates that the card can be expanded.
- This is a useful space-saving pattern, but Logits should ensure that the existence of a solution is clear and that opening it does not lose the learner's place.

**Practice 1**

- The card identifies its position with “Practice 1 of 3.”
- The question is separate from its answer controls.
- Each multiple-choice option is a full-width outlined row with a radio control, making the entire row a comfortable target.
- The solved state is visible through a green outline, check icon, and “Solved” text. Success is not represented by color alone.
- “Show hint” is a secondary outlined action, not the primary action.
- In the PDF, the already-solved question still displays its options. Logits can improve this by preserving the question while adding compact feedback about the selected answer and reasoning.

**Practice 2**

- The numeric response uses a full-width field.
- “Check answer” is disabled until the input is usable, while “Show hint” remains available.
- This makes the next action obvious without overwhelming the card with controls.

### Page 3 — continued practice and further learning

**Practice 3**

- The third item continues the same card grammar as Practice 2.
- It asks for a derivative in a concrete computational expression rather than repeating a multiple-choice format.
- The card does not need a new visual treatment simply because the prompt is different.

**Further Learning**

- The section has its own small icon and clear heading.
- Each resource row has a compact leading icon, a title, and one sentence describing the value of the resource.
- The two rows represent different resource types but keep the same visual structure.
- This is a useful pattern for optional depth: the material is discoverable but does not interrupt the core lesson path.

**Footer**

- The footer is visually separate and much lighter in hierarchy than the lesson.
- The PDF's page 4 contains mostly footer tail and whitespace. Logits should not reproduce that amount of dead space in the lesson experience.

### Page 4 — end of document

The page contains only remaining footer links and copyright text. It provides no additional instructional interaction. Treat this as print/PDF pagination, not a desired application screen.

## 4. Visual language observed

### Overall character

- Light, quiet, neutral, and technical.
- A very pale gray page/workspace background surrounds white lesson surfaces.
- Strong dark text provides hierarchy; muted gray is used for section labels and helper text.
- Borders do most of the component separation. Shadows are minimal or absent.
- Blue is used for active slider progress and handles; green communicates successful completion; amber marks difficulty.
- The interface avoids ornamental gradients, large illustrations, heavy shadows, and card color fills.

### Typography

The PDF's embedded font list includes **Inter**, **JetBrains Mono**, **Consolas**, **Segoe UI**, and **Arial**. The visible application uses Inter-like sans-serif text for reading and headings, and JetBrains Mono/Consolas-like monospaced text for graph notation, variable values, and technical labels.

Recommended Logits roles:

- Inter: title, body, labels, buttons, instructions, feedback.
- JetBrains Mono: code, equations where alignment matters, graph node values, variable labels, test output, and numeric controls.
- Do not use a monospaced face for long explanatory paragraphs.
- Do not infer that every visible font in the PDF belongs to the site itself; some embedded fonts may come from browser rendering or captured interface elements.

### Shapes and components

- Lesson cards: white surfaces, 1px neutral border, about 12px corner radius.
- Inputs and option rows: outlined rectangular shapes with about 8–10px radius.
- Metadata: small outlined pills with full rounding.
- Buttons: compact outlined controls; the action hierarchy comes from label and placement, not bright filled buttons everywhere.
- Graph nodes: small rounded rectangles with a thin border and monospace content.
- The graph uses plain arrows and labels; avoid decorative node shadows or glow.
- Success: green outline/icon/text. A separate status word is present, so the user does not have to infer success from color.

## 5. Interaction audit and Logits requirements

| Pattern | What the reference does | Logits requirement |
|---|---|---|
| Lesson metadata | Difficulty and track appear above the title. | Keep difficulty, topic, and asset type compact. They must not crowd the title. |
| Prerequisite discovery | “What do I need first?” appears in lesson context. | Use the real graph and currently available assets. Explain why each recommendation fills a gap. |
| Reset progress | Reset is visible beside the title. | Require confirmation if reset deletes meaningful learner evidence; distinguish resetting this activity from deleting historical evidence. |
| Concept | Concise explanation in a bordered card. | One central idea, precise terminology, readable line length. |
| Playground | Interactive graph plus controls and computed result. | The graph and controls must update from one shared state model. Never show disconnected decorative output. |
| Worked example | Prompt visible; solution collapsible. | Keep the prompt visible. Use explicit step-by-step disclosure and preserve reveal state while the learner works. |
| Practice | Independent cards with count, answer input, hint, and solved state. | Each item gets its own answer state, validation, hint sequence, feedback, and accessibility labels. |
| Further learning | Short resource rows. | Show only relevant and verified resources; do not use generic link lists to fill space. |
| Floating helper | Small fixed pixel-art helper. | A tutor affordance may exist, but it must not cover content, controls, or navigation. |

## 6. What Logits should adopt

1. **A calm neutral foundation.** Use white learning surfaces on a subtle gray workspace, thin borders, clear typography, and generous spacing.
2. **A strong lesson hierarchy.** Context first, title second, then learning content in a predictable order.
3. **Concept-to-interaction proximity.** Place the interactive model immediately after the explanation it demonstrates.
4. **One dominant playground.** It should be the main visual object in the lesson, not one of many equal cards.
5. **Direct manipulation with visible consequences.** A learner changes a value or selects a part of a model and sees the relevant result.
6. **Small, independent practice cards.** Each question should have one clear task and one clear way to respond.
7. **Hints as a secondary path.** Make hints available without making them visually compete with the primary task.
8. **Explicit completion feedback.** Use text and iconography, not color alone.
9. **Optional further learning.** Keep resources below the core lesson and describe why each is useful.
10. **A genuine prerequisite action.** This is especially aligned with Logits: the learner should be able to ask what knowledge is missing before attempting a Full Problem.

## 7. What Logits should improve or avoid

- Do not force every asset into the same oversized card stack. Keep one content hierarchy, but allow different playground forms.
- Do not collapse the entire worked example by default on narrow screens if it hides the only worked reasoning. A visible prompt plus a clear “Show steps” disclosure is acceptable.
- Do not make the playground depend on a pointer-only gesture such as “tap an edge.” Every graph edge must also be keyboard-focusable and expose the same derivative detail.
- Do not allow sticky lesson navigation to overlap sliders, code editors, or practice buttons. Reserve layout space for it.
- Do not let a floating mascot or tutor cover interactive content. On small screens, move it into the page flow or hide it behind an explicit help action.
- Do not use success green as a large background fill. A restrained border and status label are enough.
- Do not make disabled controls look like active controls. Explain why an action is disabled when that is not obvious.
- Do not treat “opened,” “watched,” or “scrolled to the bottom” as evidence of mastery.
- Do not expose hidden judge cases in the client bundle or in a public repository.
- Do not make a graph playground a static illustration. Every control and selectable part must have defined behavior.

## 8. Recommended Logits lesson layout

### Desktop

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Global header                                                            │
├─────────────────────────────────────────────────────────────────────────┤
│ ← Back to {collection}                                                   │
│ {difficulty}  {topic}  {asset type}             {What do I need first?}  │
│ {Lesson title}                                      {Reset this activity}│
│                                                                         │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ CONCEPT                                                             │ │
│ │ Key explanation, terms, formula, one useful caveat                  │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ PLAYGROUND                                                          │ │
│ │ Short instruction                                                   │ │
│ │                                                                     │ │
│ │                 Dominant interactive model                          │ │
│ │                                                                     │ │
│ │ Controls / derived values / selected-part explanation               │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ WORKED EXAMPLE                                                      │ │
│ │ Problem prompt                                      {Show steps}     │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│ PRACTICE                                                                │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ Practice 1 of N · question · response · check · hint · feedback     │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│ FURTHER LEARNING (only if useful)                                       │
└─────────────────────────────────────────────────────────────────────────┘
```

The diagram is a structural guide, not a requirement that all content be centered or use identical card heights.

### Mobile

- Keep the lesson title and primary context action near the top.
- Stack concept and playground content in one column.
- Let wide graphs or matrices pan within their own bounded viewport; do not make the entire page scroll horizontally.
- Place numeric values next to or below sliders so the current value remains visible.
- Keep primary controls reachable without covering the visualization.
- Collapse secondary explanations, not the essential task or the current result.
- Do not shrink graph labels below a readable size to force a desktop graph into a phone viewport. Reflow or provide a focused detail panel.

## 9. Interaction states that every asset must define

At minimum, the renderer must handle:

- `idle` — default values and a clear instruction.
- `interacting` — selected control, node, edge, or step is visibly identified.
- `changed` — derived values update from the changed state.
- `invalid` — out-of-domain input is rejected or constrained with an explanation.
- `reset` — a deterministic way to restore the declared starting state.
- `loading` — only when computation or asset loading is genuinely asynchronous.
- `error` — a recoverable message with a retry path; never silently show stale values as current.
- `completed` — only when a defined learning check has been passed.

For code tasks, use the more specific execution states in `microcode-contract.md`.

## 10. Accessibility and quality bar

- Use semantic headings and a logical reading order.
- Every control has a label, current value, keyboard operation, and visible focus state.
- Graph edges and nodes must expose accessible names and selected state.
- Sliders need keyboard increments and a nearby numeric input or exact value display.
- Do not convey correct/incorrect states by color alone.
- Respect reduced-motion preferences. Animation must explain a transition, not run continuously for decoration.
- Keep contrast readable for muted labels and thin borders; the border is structural, not the only source of information.
- Keep focus visible after checking an answer or revealing a hint.
- Verify at 320px, 768px, and wide desktop widths. Test keyboard-only operation and screen-reader labels.

## 11. Acceptance criteria

A Logits lesson passes the UX review when:

- The learner can identify the topic, objective, and next action immediately.
- The concept explanation is concise and the playground demonstrates that exact concept.
- Changing a control updates all dependent values consistently.
- The worked example is complete and understandable when expanded.
- Practice questions test different aspects of the objective and provide clear feedback.
- A hint reveals a useful next step, not the complete solution immediately.
- Completion state is explicit and accessible.
- The page remains usable on small screens and with a keyboard.
- No sticky control, floating helper, or animation obscures the learning task.
