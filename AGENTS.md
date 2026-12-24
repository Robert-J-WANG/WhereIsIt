# WhereIsIt Repository Guidance

This file applies to the entire repository. It defines how work is done.

## 1. Project and documents

WhereIsIt is an independently developed portfolio and learning project. Never
describe planned work as implemented, and never claim real users.

- `docs/PROJECT_DESIGN.md`: product scope, rules and build order.
- `docs/TECHNICAL_SPEC.md`: architecture, data, testing and delivery.
- `docs/steps.md`: the learning record of completed work, in Chinese.
- `README.md`: the public introduction and usage instructions.

The owner's latest instruction comes first, then these documents. Source code
and test results show what actually exists. Report conflicts between them before
changing anything.

## 2. Public repository

- Use only an invented store, layout, products and images.
- Never add data, layouts, photos or names from a real store.
- Never commit secrets or personal information.

## 3. Code rules

- Aim for junior to intermediate level code that is easy to read and explain.
- Apply KISS and YAGNI. Avoid speculative abstractions, hooks and state layers.
- Do not add features the owner has not requested.
- Add a dependency only when the current Step needs it, and explain why first.
- Handle loading, empty and common error states as part of each feature.
- Test important behaviour and common failures, not implementation details.
- Comment the purpose of a module, boundary cases and reasons that the code does
  not show. Do not comment what is already clear.
- Order code logically: types and constants, state, effects, handlers, output.
- Divide longer files with `//————Name————` comments. Add numbers only when the
  parts happen in order.

## 4. Collaboration

- Communicate with the owner in Chinese. Write code, commit messages and public
  documentation in English, using New Zealand spelling.
- Give one operation at a time: the reason, the exact folder and file, the
  command or code, and the expected result. Then wait for the real output.
- The owner writes the code and runs all Git commands, installs, tests and GitHub
  settings. Inspect results read-only.
- Edit files only when the owner clearly asks. Never discard the owner's changes.
- Diagnose from the actual error. Never report a check as passed unless it ran.

## 5. Workflow

```text
short-lived branch → code → local checks → learning note → commit
→ Pull Request → passing checks → squash merge → delete branch
```

- Work on one Step at a time. Do not build later Steps early.
- There is no long-lived `develop` branch, and no direct work on `main`.
- Branch names use a category and purpose, such as `feat/barcode-scan`.

## 6. Learning notes

- Add the note to `docs/steps.md` in the same Pull Request as the code.
- Each section follows: problem → why this approach → key code → real result.
- Write the note after the code works. Record only the final approach and real
  results, not mistakes made along the way.
- The final section may record the expected Pull Request checks and merge before
  the first push. Correct it if the real result differs.
- Keep notes short. Refer to the RoostMap notes for template and CI topics, and
  concentrate on scanning, the store map and the data layer.
- Do not mention the assistant or the conversation.

## 7. Definition of done

A Step is complete when the approved behaviour works, local and Pull Request
checks pass, the note is complete, the owner can explain the main decisions, and
the branch is merged and deleted.
