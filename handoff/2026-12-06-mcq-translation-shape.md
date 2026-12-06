# MCQ translation JSON import (2026-12-06)

The prompt example omitted the required outer `translations` object. Correct the example and accept older replies whose root is a language map. The existing per-language, row ID, completeness and protected-content checks still run before any data is applied. Bump the app script URL to refresh browser caches.

Verified: JavaScript syntax, translation file regression tests (including both reply shapes and atomic invalid-input rejection), and Chromium file upload of the reported unmodified reply. All six languages, six question texts and 30 feedback fields matched the reply, with no browser errors. The browser request example includes the outer object. Existing unrelated checkout changes were preserved.
