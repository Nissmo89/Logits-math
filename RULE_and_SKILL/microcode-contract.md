# Logits — Micro Challenge and Python Harness Contract

## 1. Purpose

A Micro Challenge is the point where the learner turns one small idea into working Python code. It is not a reduced Full Problem and it is not a visual playground pretending to execute code.

The learner should spend most of the activity reasoning about one skill, not managing a large editor or debugging unrelated setup.

## 2. Challenge size and learning goal

A Micro Challenge should normally:

- teach or assess one primary skill;
- require one short function or small code fragment;
- be understandable from a brief prompt;
- run in a short, predictable time;
- have a small deterministic testcase suite;
- expose useful public examples;
- give progressive hints;
- finish with narrow skill evidence.

Examples:

- Extract the last digit of an integer.
- Remove the last digit using integer division.
- Count the digits of a number.
- Calculate the sum of digits.
- Check whether an integer is even.
- Count vowels in a string.
- Find the largest number in a short list.
- Update an accumulator inside a loop.

A task that needs multiple functions, several unrelated edge cases, a complex algorithm, or a large input parser is probably a Full Problem.

## 3. Asset folder contract

```text
assets/
  extract-last-digit/
    meta.json
    content.md
    starter.py
    tests/
      public.json
    hints.md
    reference_solution.py       # authoring/CI only; never client-shipped
```

Optional private tests live in a private judge store or private repository, not in a public asset bundle.

### `meta.json` additions for Micro Challenge

```json
{
  "schema_version": 1,
  "id": "extract-last-digit",
  "type": "micro_challenge",
  "title": "Extract the Last Digit",
  "summary": "Use a remainder operation to return the final decimal digit.",
  "difficulty": "foundational",
  "primary_category": "math",
  "skills": [
    {"id": "modulo", "relationship": "practices", "importance": "primary"},
    {"id": "digit-extraction", "relationship": "practices", "importance": "secondary"}
  ],
  "runtime": {
    "language": "python",
    "version": "declared-by-runner-policy",
    "mode": "function",
    "entrypoint": "last_digit",
    "timeout_ms": 1000,
    "max_output_bytes": 16384
  },
  "test_config": {
    "public_file": "tests/public.json",
    "private_suite": "judge-managed"
  },
  "version": 1,
  "status": "draft"
}
```

The sample illustrates the intended separation. The runtime policy is centrally enforced by Logits; an asset may request a limit but cannot grant itself more privileges or override global safety caps.

## 4. Prompt format

A learner-facing task statement must state:

1. **Goal:** what the function or program must return or print.
2. **Input domain:** allowed types, ranges, empty/null behavior, sign, and assumptions.
3. **Output contract:** exact return type or output format.
4. **Examples:** at least one normal case and one boundary-relevant case.
5. **Constraints:** only constraints that affect implementation or evaluation.

Avoid vague wording such as “process the number” or “handle the string.” Avoid hidden assumptions. If negative integers are excluded, say so. If the input may be empty, define the result.

## 5. Execution modes

Use one of two explicit modes. Never guess which mode an asset expects.

### A. Function mode — default for Micro Challenges

The learner completes a named function. The runner imports or executes the learner code in an isolated process and calls the declared entrypoint with testcase arguments.

Example `starter.py`:

```python
def last_digit(number: int) -> int:
    """Return the last decimal digit of a non-negative integer."""
    pass
```

Function mode rules:

- The function name and signature are fixed by the asset.
- Tests pass structured `args` and optional `kwargs`.
- The result is compared with a structured expected value.
- The learner must not be required to write input parsing or output formatting unless that is the declared learning objective.
- Keep the function scope clean; do not depend on state from a previous run.

### B. Stdin / stdout mode

Use only when learning input parsing or a complete program shape is part of the objective.

Example:

```python
number = int(input())
print(number % 10)
```

Stdin/stdout mode rules:

- Each testcase supplies exact stdin text and expected stdout.
- Normalize only what the asset declares, typically line endings and trailing whitespace.
- Do not silently strip meaningful spaces or ignore extra output.
- Error messages and debug prints must not be treated as correct output.

Function mode should be the normal Micro Challenge path because it keeps attention on the intended logic. Stdin/stdout remains available for tasks where program I/O is genuinely the skill being practiced.

## 6. Testcase schema

Tests must be deterministic and machine-readable. The same testcase must produce the same expected result every time.

### Function-mode example

```json
{
  "schema_version": 1,
  "mode": "function",
  "entrypoint": "last_digit",
  "tests": [
    {
      "id": "single-digit",
      "visibility": "public",
      "args": [7],
      "expected": 7,
      "purpose": "A one-digit value is its own last digit."
    },
    {
      "id": "trailing-zero",
      "visibility": "public",
      "args": [120],
      "expected": 0,
      "purpose": "A trailing zero must remain zero."
    },
    {
      "id": "multi-digit",
      "visibility": "public",
      "args": [583],
      "expected": 3,
      "purpose": "Return only the final decimal digit."
    },
    {
      "id": "zero",
      "visibility": "public",
      "args": [0],
      "expected": 0,
      "purpose": "Zero is a valid boundary input."
    }
  ]
}
```

### Stdin/stdout example

```json
{
  "schema_version": 1,
  "mode": "stdin_stdout",
  "tests": [
    {
      "id": "basic",
      "visibility": "public",
      "stdin": "583\n",
      "expected_stdout": "3\n",
      "normalization": "line_endings_and_trailing_whitespace"
    }
  ]
}
```

### Testcase requirements

A suitable suite should cover, as appropriate:

- a normal case;
- a minimum or maximum boundary;
- zero or empty input when valid;
- a single-element or single-character case;
- repeated values or trailing zeros where relevant;
- negative values only when the domain allows them;
- invalid input only when invalid-input behavior is part of the stated contract.

Do not add arbitrary tests just to increase the count. Every test should protect an explicit part of the specification.

### Visibility and repository privacy

- Public tests may be sent to the client and shown to the learner.
- Private tests must remain in a private judge environment and must never be included in a public GitHub repository, client bundle, downloadable asset archive, or browser response.
- A test is not hidden if the learner can inspect the repository or network payload that contains it.
- For an offline, fully client-side judge, do not claim that tests are secret. The learner controls the local machine and can inspect shipped files. Use local tests for feedback and integrity, not as a security boundary.

## 7. Reference solution and author validation

`reference_solution.py` exists for repository validation and author review. It must not be sent to the learner during the challenge.

CI should:

1. validate the starter file syntax;
2. validate the expected function or stdin/stdout entry contract;
3. run the reference solution against every public test;
4. run it against every private test available to CI;
5. verify that expected values have the correct type and structure;
6. reject duplicate testcase IDs;
7. reject malformed or unsupported testcase fields;
8. verify that the challenge's declared time/output limits fit the central runner policy.

A passing reference solution does not prove that the tests are complete. The reviewer must check that the suite covers the task's stated domain.

## 8. Runner and harness contract

### Request

A run request should contain only:

- asset ID and exact asset version;
- execution mode;
- learner source code;
- requested action (`run_examples` or `check_challenge`);
- an optional request/idempotency ID.

The runner loads the authoritative asset metadata and tests by ID/version. Never trust testcase definitions or limits supplied by the browser.

### Isolation

Student code is untrusted. Execute it outside the application process with a fresh isolated execution context per attempt.

At minimum, enforce:

- no network access;
- restricted filesystem access to an ephemeral working directory;
- no access to application secrets, user files, host credentials, or other learners' data;
- no privileged process or system calls beyond the sandbox policy;
- CPU/time limit;
- memory limit;
- stdout/stderr size limit;
- process cleanup on timeout or cancellation;
- bounded number of concurrent executions;
- no persistence of Python globals or imported modules across attempts unless a future, explicit stateful challenge type is introduced.

The runner should be deterministic and reproducible. The sandbox boundary is part of the correctness model, not an optional optimization.

### Fresh state

Each attempt starts from a clean execution context. One failing test must not corrupt the next test. Avoid carrying variables, modules, mutated objects, working directories, or global state between attempts.

### Output limits

Capture stdout and stderr separately. Truncate oversized output safely and return a structured `output_limit` result. Never let an infinite print loop freeze the UI or exhaust storage.

### Timeout and memory

The asset may declare a desired limit, but the runner applies a central maximum. A challenge cannot request an unlimited runtime. Return a distinct timeout or memory-limit status rather than a generic wrong answer.

## 9. Run versus Check

Use two separate learner actions.

### `Run examples`

- Executes the learner's code against public examples only.
- Shows input/arguments, actual output, and expected output for those public examples.
- Helps the learner debug.
- Does not award a completion state when the challenge has additional private checks.

### `Check challenge`

- Executes the full authorized challenge suite.
- Returns a summary such as `4/5 tests passed`.
- May include public failing case details.
- Does not reveal private input values, expected outputs, or reference code.
- Records the challenge attempt and its skill evidence.

Do not call both actions “Submit.” Reserve **Submit** for Full Problems, where the complete judge suite evaluates an integrated solution.

## 10. Structured result contract

The runner should return structured data, not UI-ready HTML.

Example:

```json
{
  "asset_id": "extract-last-digit",
  "asset_version": 1,
  "execution_id": "run_01J...",
  "status": "wrong_answer",
  "action": "check_challenge",
  "tests_passed": 3,
  "tests_total": 4,
  "duration_ms": 12,
  "output_truncated": false,
  "tests": [
    {
      "test_id": "single-digit",
      "visibility": "public",
      "status": "passed"
    },
    {
      "test_id": "trailing-zero",
      "visibility": "public",
      "status": "passed"
    },
    {
      "test_id": "multi-digit",
      "visibility": "public",
      "status": "passed"
    },
    {
      "test_id": "zero",
      "visibility": "public",
      "status": "failed",
      "expected": 0,
      "actual": null,
      "message": "The function did not return a value."
    }
  ]
}
```

Allowed high-level statuses should include:

- `passed`
- `wrong_answer`
- `syntax_error`
- `runtime_error`
- `timeout`
- `memory_limit`
- `output_limit`
- `invalid_request`
- `runner_error`

Keep internal stack traces and private test details out of learner-facing responses. Log detailed diagnostics securely for maintainers.

## 11. Learner feedback design

### Passed

Show:

- a clear `Passed` or `Completed` state;
- the number of tests passed;
- one sentence naming the skill demonstrated;
- an optional next step or related asset.

Do not award the Full Problem `Solved` badge.

### Wrong answer

Show:

- how many public checks passed;
- the first useful failing public case;
- expected and actual result when safe;
- a short hint about the class of mistake, not a reference implementation.

### Syntax or runtime error

Show:

- the error category;
- a concise, line-focused message where possible;
- the relevant source line;
- one action the learner can take next.

### Timeout or output limit

Explain that the program exceeded a defined limit. Do not label it as a wrong answer. Offer a hint about loops, recursion, or output volume only when the failure supports that diagnosis.

### Progressive hints

Hints should be authored in levels:

1. **Nudge:** direct attention to the relevant concept.
2. **Strategy:** identify the operation or sequence of steps without writing the code.
3. **Near-solution:** explain the structure or key expression, but still leave meaningful work for the learner.

Do not show the full implementation as the first hint. The reference solution remains author-only.

## 12. UI states

The code activity must implement:

- `ready` — prompt, starter code, and actions visible.
- `editing` — source changed; no stale pass state presented as current.
- `running` — actions disabled or safely cancelable; progress visible.
- `passed` — explicit success and test count.
- `wrong_answer` — failed public result and useful next step.
- `syntax_error` — source location and parse feedback.
- `runtime_error` — safe error summary.
- `timeout` — distinct time-limit result.
- `runner_error` — recoverable infrastructure issue; do not blame learner code.
- `reset_confirmation` — protect unsaved edits when resetting starter code.

If the learner edits code after passing, the old pass result must be marked stale. It must not remain visible as though it applies to the modified source.

## 13. Learning evidence

Record evidence from the runner as an immutable event containing at least:

- learner ID;
- asset ID and version;
- declared skill IDs;
- execution action;
- status;
- tests passed and total;
- attempt number;
- hints used;
- runtime result category;
- timestamp.

A successful Micro Challenge provides evidence for its declared skill or skills. It does not prove broad mastery from a single small task. Combine evidence from later variations and other assets when updating the learner model.

Opening the editor, running examples, or viewing hints is activity data, not proof of mastery.

## 14. Full Problem boundary

A Full Problem uses the same principles—versioned task contract, deterministic tests, isolated execution, structured results—but has a different scope:

- complete statement;
- input/output format;
- constraints;
- starter code where appropriate;
- larger public and private judge suite;
- language/runtime selection if supported;
- submission history;
- accepted/rejected judge status.

Award the Full Problem `Solved` badge only when every required judge test passes and no runtime, timeout, memory, or output policy is violated. A partially passing Full Problem is not solved.

Keep these outcomes distinct:

- **Micro Challenge passed:** a narrow implementation check.
- **Full Problem solved:** one complete problem accepted by the judge.
- **Skill mastery:** an evidence-based learner-model decision across suitable activities.

## 15. Acceptance checklist

- [ ] Every task declares one primary skill and a precise objective.
- [ ] Function or stdin/stdout mode is explicit.
- [ ] Starter code matches the declared entrypoint.
- [ ] Public testcases are deterministic and meaningful.
- [ ] Private tests stay outside all public/client artifacts.
- [ ] Reference solution passes the full authoring suite.
- [ ] Student code runs in a fresh isolated context.
- [ ] Time, memory, filesystem, network, and output are constrained.
- [ ] `Run examples` and `Check challenge` have distinct semantics.
- [ ] Structured results distinguish wrong answer, syntax, runtime, timeout, and runner failures.
- [ ] Feedback helps the learner debug without exposing private tests or reference code.
- [ ] Editing after a pass invalidates the old pass state.
- [ ] Micro Challenge completion is not confused with a Full Problem Solved badge.
