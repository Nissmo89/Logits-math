# Logits — Playground Design Exploration

## 1. What a playground is for

A Logits playground is a small, controlled learning environment in which the learner can manipulate or inspect a concept and see the consequences.

It is not:

- a decorative animation;
- a chart added because the page looks empty;
- a generic collection of sliders;
- a full coding IDE;
- a place to hide the lesson explanation;
- a one-off custom widget that cannot be validated or reused.

A good playground makes one relationship easier to see than it would be in static text. It should help the learner answer a question such as:

- What changes when this input changes?
- Why does this operation produce that result?
- What happens at the boundary?
- Which part of the process caused this output?
- What will the next state be?
- How do local steps combine into the final result?

The playground's interaction must be tied directly to the asset's learning objective.

## 2. The core interaction loop

Use this sequence as the default mental model:

```text
NOTICE → CHANGE / SELECT / STEP → PREDICT → OBSERVE → EXPLAIN
```

Not every playground needs all five stages as explicit buttons. The learner must, however, have a clear action and a visible consequence.

### 2.1 Notice

Show the initial model and explain what the important parts represent. Labels should be meaningful before the learner interacts.

### 2.2 Change, select, or step

Offer the smallest set of actions that reveal the relationship. Usually one to four controls are enough. Prefer direct manipulation over a form full of parameters.

### 2.3 Predict

When prediction improves understanding, ask the learner what will happen before revealing the result. Keep it lightweight: a choice, numeric estimate, next-state selection, or short answer.

### 2.4 Observe

Update the model and its dependent values together. Show the exact changed part, not only a global result number.

### 2.5 Explain

Give a short interpretation after the interaction. For example: “The last digit is unchanged when the number increases by 10 because the remainder after division by 10 is unchanged.” Do not narrate every animation frame.

## 3. Choose an interaction because of the concept

The renderer should be selected from the idea being taught, not from a desire to reuse one visual style everywhere.

| Concept shape | Suitable interaction | Example |
|---|---|---|
| Continuous numeric relationship | Parameter explorer with sliders and exact values | Change a coefficient and observe a linear function. |
| Discrete number behavior | Number line, place-value blocks, or table | Negative multiplication, remainders, integer division. |
| Causal dependency | Interactive node-and-edge graph | Backpropagation and chain rule. |
| Ordered process | Step-through trace with current state | Digit extraction, loop iteration, binary conversion. |
| Branching logic | Decision tree or truth-table explorer | Conditions, boolean expressions, constraints. |
| Geometry or vectors | Coordinate plane or vector canvas | Distance, dot product, projection. |
| Matrices and tensors | Editable grid with row/column operations | Matrix multiplication, broadcasting, softmax over rows. |
| Distribution or uncertainty | Histogram, probability bars, or sampling view | Probability, variance, sampling. |
| Sequence or recurrence | Indexed sequence with next-step control | Arithmetic/geometric sequences, recurrence relations. |
| Python implementation | Code cell with real execution and tests | Micro Challenge. |

Use one primary interaction family per playground. Secondary controls should support the primary model rather than create competing mini-apps.

## 4. Reusable playground families

Start with a small catalog. A new asset should configure a family before a developer creates a new renderer.

### A. Parameter Explorer

**Use when:** the concept is a relationship between a few inputs and one or more derived values.

**Structure:**

- One dominant formula, chart, number line, or compact visual.
- One to four controls, usually sliders or number inputs.
- Exact numeric value beside every slider.
- One primary derived result.
- Optional presets only when they demonstrate genuinely different regimes.
- Reset to declared defaults.

**Required behavior:**

- Changing a control updates every dependent result.
- Displayed precision is consistent and documented.
- Out-of-domain inputs are constrained or rejected with an explanation.
- Keyboard adjustment works for every slider.

**Avoid:** many sliders, unlabeled controls, and results that update without explaining what changed.

### B. Process Trace

**Use when:** order and state transitions are the concept.

**Structure:**

- Input or initial state.
- Current step indicator.
- State display (variables, indexes, accumulator, array, or other relevant data).
- Previous / Next / Reset controls.
- Optional Auto-play, always pausable.
- A short note explaining the current transition.

**Required behavior:**

- Every step is deterministic and reproducible.
- The learner can move backward and forward without losing state.
- The changed variables or elements are highlighted.
- Auto-play never runs at a speed that prevents reading.
- Provide a prediction checkpoint at a meaningful transition.

**Avoid:** long animations with no control, changing many values at once, or hiding the state that explains why the next state occurred.

### C. Graph Explorer

**Use when:** a relationship is naturally expressed through nodes and edges.

**Structure:**

- A directed or undirected graph with named nodes and edges.
- A small instruction describing the available interaction.
- Clickable/selectable nodes or edges.
- A selected-detail panel or inline explanation.
- A visible derived result or path computation.
- Optional parameter controls that update node values.

**Reference example: backpropagation**

The Deep-ML PDF's page 1 demonstrates a useful pattern: parameters `w`, `x`, and `b` feed a pre-activation node; this feeds an activation; the activation and target feed a loss. The learner can select an edge to inspect its local derivative. The derivative with respect to `w` is then displayed as the product of the local values along the path.

Logits should preserve the instructional logic while improving the contract:

- Clicking an edge highlights the edge and the complete path relevant to the selected derivative.
- The selected edge shows its local derivative and what it represents.
- The final derivative is calculated from the same graph state.
- Sliders or inputs update the graph's numeric values and the derivative together.
- The graph direction and edge meaning are visible without relying on color.
- Keyboard navigation can select every node and edge.
- On mobile, use a reflowed graph or a focused selected-edge detail view; do not scale all labels until unreadable.

**Avoid:** a static graph with fake clickable affordances, ambiguous arrow direction, or a computed result that cannot be traced back to its local factors.

### D. Matrix / Grid Lab

**Use when:** rows, columns, cells, shapes, or dimensions are part of the concept.

**Structure:**

- A clearly labeled grid with dimensions.
- Editable values only where editing teaches the concept.
- Highlighted active row, column, cell, or region.
- A result grid or operation output.
- Optional explanation of the operation order.

**Required behavior:**

- Keep row/column orientation explicit.
- Distinguish input cells from derived cells.
- Explain shape compatibility and invalid operations.
- Support keyboard entry and accessible cell labels.
- Provide a small preset set only when it exposes a meaningful pattern.

### E. Spatial / Coordinate Canvas

**Use when:** geometry, vectors, coordinates, or distances are central.

**Structure:**

- Coordinate axes or geometry primitives.
- Manipulable points/vectors with exact numeric readouts.
- A visible construction or relation (projection, difference vector, angle, distance).
- Reset and, where useful, snap-to-grid controls.

**Required behavior:**

- Direct manipulation must update precise numeric state.
- The diagram must remain understandable without color.
- Do not make drag the only way to set a value; provide numeric fields.
- Keep axes, scale, and units clear.

### F. Logic / Decision Explorer

**Use when:** conditions, constraints, and branches are the point.

**Structure:**

- Named boolean or numeric inputs.
- Visible condition or truth table.
- Highlighted active branch.
- Final outcome with the reason that branch was selected.

**Required behavior:**

- Make operator precedence explicit where relevant.
- Show which condition evaluated true or false.
- Support boundary values and contradictory conditions.

## 5. Math, Intuition, Micro Challenge, and Full Problem are different experiences

These types are connected, but they should not be visually or functionally collapsed into one universal component.

| Asset type | Main learning action | Playground / execution role | Completion evidence |
|---|---|---|---|
| Math | Manipulate or reason about a mathematical relationship. | Quantitative visual explorer, graph, grid, number line, formula, prediction. | Correct predictions and concept checks. |
| Intuition | Understand how a process behaves over time or through a system. | Process trace, graph, state machine, causal animation, prediction. | Correct next-state predictions and explanation checks. |
| Micro Challenge | Write a small piece of Python that expresses one idea. | Code editor + isolated runner + test harness. | Passing the defined challenge tests and related skill evidence. |
| Full Problem | Independently combine multiple ideas. | Full statement + editor + public/private judge suite. | Accepted only after all required judge tests pass. |

A Math or Intuition playground may optionally include a tiny code check, but do not turn it into a second full editor. A code-writing requirement belongs in a Micro Challenge unless the lesson has a deliberate reason to teach code inline.

## 6. A playground must earn its space

Before building one, answer these questions in the asset specification:

1. What exact mental model should the learner build?
2. What is the initial state?
3. Which one to four variables or actions can the learner control?
4. What must visibly change when an action occurs?
5. What should the learner notice?
6. What misconception or boundary case can the interaction expose?
7. How can the learner reset and reproduce the result?
8. How will the interaction produce learning evidence, if any?

If these answers are vague, the playground is not ready to be generated.

### Minimal success criteria

A playground is useful when the learner can:

- identify what they are looking at;
- make a meaningful change or selection;
- see a correct and immediate consequence;
- connect the consequence to the concept;
- reset or retry;
- complete one prediction or comprehension check when appropriate.

## 7. Data-driven configuration, not one-off hand-coded widgets

Use a declarative `playground.json` to describe the asset's interaction. The application owns rendering, state updates, validation, and accessibility.

Example shape:

```json
{
  "schema_version": 1,
  "id": "last-digit-explorer",
  "renderer": "parameter_explorer",
  "learning_goal": "Show that the remainder after division by 10 identifies the last digit.",
  "instruction": "Change the number and watch its remainder after division by 10.",
  "controls": [
    {
      "id": "number",
      "kind": "number",
      "label": "Number",
      "initial": 583,
      "min": 0,
      "max": 999999,
      "step": 1
    }
  ],
  "derived": [
    {
      "id": "last_digit",
      "label": "number mod 10",
      "operation": "mod",
      "inputs": ["number", 10],
      "format": "integer"
    }
  ],
  "reset": true,
  "prediction_check": {
    "prompt": "What will the last digit be when the number is 120?",
    "answer": 0
  }
}
```

The example is illustrative; the exact schema must be versioned and validated before implementation.

### Configuration rules

- Configuration is data, not executable source code.
- Do not allow arbitrary JavaScript, Python, `eval`, or dynamic function bodies in `playground.json`.
- Use a small allowlisted operation vocabulary and validated references.
- Reject unknown renderer names, unknown controls, invalid ranges, dependency cycles, and missing labels.
- Declare units, precision, domain restrictions, default values, and reset behavior.
- The renderer owns accessible names, keyboard behavior, focus management, and error states.
- Use stable IDs so learner evidence can be associated with the correct asset version.
- Version the configuration schema independently from asset content.

## 8. State model and rendering rules

Every playground should define:

- `initial_state` — deterministic default input values.
- `controls` — user-editable values and their constraints.
- `derived_state` — values computed only from declared inputs.
- `selection_state` — selected node, edge, cell, step, or branch where relevant.
- `feedback_state` — prediction/check result if the playground includes one.
- `reset()` — restores the declared initial state and clears transient selection/feedback.

All displayed values must be derived from the same source of truth. Do not maintain a slider value and a separate graph value that can drift apart.

### Invalid and edge states

- Inputs outside a declared domain are rejected or clamped with a visible explanation; never silently display a stale result.
- Division by zero, invalid matrix dimensions, and impossible states must be handled explicitly.
- If a renderer fails to load, show a compact fallback with the learning goal and static example.
- If a calculation is asynchronous, show loading and error states; otherwise update synchronously.

## 9. Interaction density and visual balance

A substantial playground should have:

1. **Instruction:** one short sentence near the top.
2. **Primary model:** the largest region of the card.
3. **Controls:** visually close to the model, with current values.
4. **Derived result:** visible without scrolling where practical.
5. **Reset:** easy to find but secondary.
6. **Prediction/check:** included only when it improves the learning objective.

Do not add tabs, presets, toolbars, legends, and animation controls merely because the component supports them. Every control needs a pedagogical reason.

The reference's graph uses plenty of space and a small number of sliders. Preserve the focus, not necessarily its exact dimensions.

## 10. Micro Challenge editor and harness

A Micro Challenge is a different kind of playground because the learner authors executable code. It should not be faked with a static code screenshot or a precomputed output.

### Suggested composition

```text
┌───────────────────────────────────────────────────────────┐
│ MICRO CHALLENGE · {skill}                                  │
│ {One focused task statement}                               │
│                                                           │
│ Starter code                                               │
│ ┌───────────────────────────────────────────────────────┐ │
│ │ def target(...):                                       │ │
│ │     ...                                                │ │
│ └───────────────────────────────────────────────────────┘ │
│                                                           │
│ [Run examples]  [Check challenge]  [Reset code]            │
│                                                           │
│ Output / testcase results                                  │
│ 3 of 4 visible tests passed                                │
│                                                           │
│ {Show hint}                                                 │
└───────────────────────────────────────────────────────────┘
```

### Required behaviors

- The editor starts with the declared starter code.
- The learner can run visible examples and inspect output.
- The learner can check the challenge against the configured test suite.
- The UI distinguishes syntax, runtime, timeout, output, and assertion/test failures.
- A failed test points to a useful public example when permitted.
- Hints reveal progressively more specific guidance.
- Reset restores the original starter code, with a confirmation if it would discard edits.
- A passed Micro Challenge records narrow skill evidence. It does not award a Full Problem Solved badge.

The actual runner, isolation rules, testcase structure, and feedback limits are specified in `microcode-contract.md`.

## 11. Harness flow

```mermaid
flowchart TD
    A["Learner edits code"] --> B["Run examples or check challenge"]
    B --> C["Validate request and asset version"]
    C --> D["Create isolated execution"]
    D --> E["Run starter contract and tests"]
    E --> F["Collect output and per-test result"]
    F --> G["Normalize result and redact private data"]
    G --> H["Render feedback"]
    H --> I["Record learning evidence"]
```

The client never decides whether a solution passes. The runner returns a structured result, and the application derives the UI state from that result.

## 12. Performance and reliability

- Render the default state immediately; avoid blocking the lesson on optional animation or remote resources.
- Keep visuals lightweight. Prefer SVG, canvas, or DOM primitives before introducing a 3D renderer.
- Do not continuously animate an idle playground.
- Debounce expensive calculations, but do not make simple arithmetic feel laggy.
- Clean up event listeners, animation frames, observers, and worker/process resources on unmount or reset.
- Cache static lesson content; do not cache learner-specific execution results as though they were global content.
- Preserve the learner's current code and state when appropriate, but always make reset behavior predictable.

## 13. Authoring checklist for AI-generated playgrounds

An AI-generated playground specification must provide:

- one precise learning goal;
- one chosen renderer family and a reason for choosing it;
- the declared initial state;
- all controls, labels, types, valid ranges, and defaults;
- exact operations for derived values;
- the visible model and how it changes;
- the instruction shown to the learner;
- at least one meaningful exploration prompt;
- a reset definition;
- edge cases and invalid-state behavior;
- an accessibility description;
- a static fallback description;
- any prediction-check prompt, answer, and rationale.

Reject specs that use vague phrases such as “make it interactive,” “add a cool animation,” or “show the result dynamically” without describing the actual state transition.

## 14. Final design test

Before accepting a playground, hide the explanatory paragraph and ask whether the interaction itself still makes the concept easier to notice. Then hide the animation and ask whether the learner can still understand the state and result. A good playground should not rely on decoration or narration to make its logic legible.
