# 定型PRTの編集・評価（2026-12-09）

- 問題変数の評価にMCQのMaxima APIを共用。`qtext` とノードメッセージは基本言語の切り替えで編集する。
- `%_validate(ansL):=` と `%_chkfunc(ansL):=` の本体を個別欄で編集する。`ansL` は解答欄順に自動生成し、フィードバック変数は読取専用。Validationのヘルプを追加し、初期サンプルのノードメッセージを空欄にした。
- 最新mainで `PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=app/prt-template-webapp python3 -m unittest discover -s app/prt-template-webapp/tests` の25件と `node --check app/prt-template-webapp/web/editor.js` が成功。実ブラウザーで `browser_compact.cjs`、`browser_save.cjs`、`browser_layout.cjs`、問題バンクの `browser_prt_return.cjs` と、MCQ経由のMaxima評価を確認。Moodle実機でのインポートと採点は未確認。
