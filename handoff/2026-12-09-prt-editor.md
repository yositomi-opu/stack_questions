# 定型PRTの編集・評価（2026-12-09）

- 問題変数の評価にMCQのMaxima APIを共用。`qtext` とノードメッセージは基本言語の切り替えで編集する。
- `%_validate(ansL):=` と `%_chkfunc(ansL):=` の本体を個別欄で編集する。`ansL` は解答欄順に自動生成し、フィードバック変数は読取専用。Validationのヘルプを追加し、初期サンプルのノードメッセージを空欄にした。
- 最新mainで `PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=app/prt-template-webapp python3 -m unittest discover -s app/prt-template-webapp/tests` の25件と `node --check app/prt-template-webapp/web/editor.js` が成功。実ブラウザーで `browser_compact.cjs`、`browser_save.cjs`、`browser_layout.cjs`、問題バンクの `browser_prt_return.cjs` と、MCQ経由のMaxima評価を確認。Moodle実機でのインポートと採点は未確認。

- 「多言語対応」をMCQと同じくフォーム最下部に移動。解答変数欄を縮め、判定関数の説明に多項式・可変行列の例を追加。Validationのフィードバックは常時表示、正解時は折り畳み。
- 定型PRTのXML内の問題名を `011.問題名` とし、エディターでの再読込時には接頭辞を外す。ブラウザーで配置、翻訳、XML保存と再読込、接頭辞の重複防止を確認。Moodle実機インポートは未確認。

- 2026-12-10: qtextに加えて翻訳可能な問題文用変数を追加し、配置欄へCASText参照を挿入できるようにした。単体テスト27件、ブラウザーで翻訳JSON、CSV・XML、問題バンクへの保存と再編集を確認。AIプロバイダーへの実送信とMoodle実機インポートは未確認。

- 2026-12-10: 定型PRT・一般STACK・Parsons・True/Falseで問題変数の変更時に評価を促す。定型PRTは見出し横に評価ボタンを置き、Maximaの構文診断と、引数1個の判定関数2件の定義状況を表示する。可変行列付きXMLには高さ120px以上の入力欄を設定するコードを自動追加し、プレビューには固定CSSを使用。単体テストと4アプリのブラウザー評価、括弧不整合・関数欠落、iPad相当幅での高さを確認。Moodle・iPad実機は未確認。

- 2026-12-10: 問題テキストと内容のあるフィードバックへ選択言語の空のCASText宣言を補完。既存の翻訳本文を保持。単体テスト29件と、ローカルSTACKで en・ja の不足警告が消えることを確認。Moodle実機は未確認。

- 2026-12-10: 評価結果を定型PRT・一般STACK・Parsonsでポップアップ化。定型PRTの問題文をHTML形式で出力し、可変行列ごとの最小高さ（px、既定120）を設定可能にした。CSV・XML・プレビューで反映を確認。ローカルSTACKの描画と、ブラウザーで高さ150・175・120pxを検証。Moodle・iPad実機は未確認。

- 2026-12-10: Validation失敗・正解時のフィードバックを翻訳対象にし、XMLで %_fmsgVLD・%_fmsgC を %__lang で定義する。chkL は条件式の結果を直接代入し、旧定型式を保存時に更新する。テスト30件、ブラウザーで翻訳・保存、ローカルSTACKで日英描画、MaximaでValidationの通過・失敗両方を確認。Moodle実機は未確認。
