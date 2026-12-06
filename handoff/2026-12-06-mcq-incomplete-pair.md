# MCQ incomplete pair deletion (2026-12-06)

Paired mode previously displayed the pattern delete button only on its first correct row. When a pattern has no correct rows, display the button on its first remaining row instead. Complete pairs retain the existing button placement and pattern-wide deletion behavior. Refresh the app script cache version.

Verified: `node --check app/mcq-webapp/app.js`, `node scripts/tests/test_translation_files.cjs`, `git diff --check`, and Chromium `scripts/tests/browser_mcq_incomplete_pair.cjs`. Browser cases cover wrong-only, multiple wrong branches, correct-only, complete/reversed pairs, multiple correct branches, preserving unrelated patterns and deleting the last pattern. User Chrome and Moodle operation were not tested; this change affects the authoring UI only.
