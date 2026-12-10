# PRT Template WebApp · Tree / Chain

上部の「アプリ一覧」から、ほかの作問アプリを開けます。表示言語は右端で日本語・英語を切り替えます。
Use Apps in the header to open another editor. The rightmost selector switches the interface between Japanese and English.

一般STACK問題を作成・編集する独立したローカルWebアプリです。問題変数、ライブラリー指定、複数の解答欄、Validation、正解判定、Tree／Chain型の誤答フィードバックを編集します。日本語・英語に対応します。

## 起動

Python 3.10以降を使用します。追加のPythonパッケージは不要です。リポジトリのルートから実行します。

```sh
python3 app/prt-template-webapp/server.py
```

ブラウザーで http://127.0.0.1:4175/ を開きます。別ポートは `--port` で指定できます。MCQ webappは既定4173、STACK APIは3080です。編集中の問題を表示・採点する場合は両サービスを起動してください。接続先は `--preview-server` と `--stack-api` で変更できます。

通常起動では、解空間の基底と次元を求める線形代数サンプルが編集フォームに入ります。問題文、問題変数、解答欄、7つのチェックをそのまま編集できます。再起動などで単独利用のセッションが失効すると新規サンプルへ復帰し、保存済みCSV/XMLから再開できます。問題バンク由来のセッションが失効した場合は自動で置き換えず、開き直す案内を表示します。読み込みに失敗した場合も「サンプルで新規開始」から独立した作業を始められます。

Fresh startup opens a populated linear-algebra sample about a nullspace basis and dimension, with question prose, variables, seven inputs and seven checks. Expired standalone sessions recover to a new sample; reload saved CSV/XML to continue. Expired bank sessions require reopening from the bank or explicitly starting an independent sample. Initialization failures display recovery controls rather than an empty editor.

## 作成・保存

- 新しい問題を作るか「XMLを開く」でSTACK問題1件を含むMoodle XMLを開きます。複数問題のバンク・バックアップXMLは問題バンクマネージャーで管理してください。対応しない入力は理由を表示して拒否します。
- `[[ans1]]` の直後にTabを押すと `[[input:ans1]][[validation:ans1]]` に展開します。
- 判定はValidation（Trueで不正として停止）、正解判定（Trueで満点として停止）、誤答チェックの順です。Treeは最初の一致で停止、Chainは全チェックを実行します。標準の空欄・構文検証はSTACKがPRTより前に行います。
- 「編集を適用」はサーバーの作業セッションへ反映します。単独利用では「作業を保存」で原本と現在XMLを含むZIPをダウンロードしてください。「XMLを保存」はMoodle用XML、「原本」は読み込んだ元バイトをダウンロードします。元ファイルは書き換えません。未知フィールド、テスト、添付XML、コメントは編集対象以外を保持します。
- 作業ZIPを再度開くと原本と現在の編集を再開できます。既存入力欄・PRTをテンプレートへ置き換える場合は確認します。自動保存はありません。セッションは最大2時間で、サーバー停止で消えるため、長時間の作業も適宜ZIPへ保存してください。

## 問題バンクとの連携

問題バンクマネージャーを次のように起動すると、別タブでこのEditorを開けます。

```sh
python3 server.py --stack-editor http://127.0.0.1:4175 --mcq-app http://127.0.0.1:4173
```

このコマンドは問題バンクマネージャー側のリポジトリで実行します。両アプリは別プロセスです。問題バンクから開いた場合、「編集を適用」で元の問題・版へ返却し、新規作成は指定カテゴリーへ追加します。原本・各版・undo/redoは問題バンク側が管理します。最後に問題バンク側でも作業ZIPを保存してください。編集中に別操作でバンクが更新された場合は反映を拒否し、編集中の内容は画面に残します。

localhostのセッションを使い、任意の外部URLへは転送しません。HTML／CASTextはソース編集で、実行プレビューは隔離した画面へ表示します。MCQ由来の問題は、問題バンクが識別してMCQ WebAppへ渡します。

---

# English

Run `python3 app/prt-template-webapp/server.py` from the repository root and open http://127.0.0.1:4175/. This standalone editor supports question variables, library includes, multiple inputs, Validation, correctness, and Tree/Chain feedback. Rendering/grading additionally requires the MCQ webapp (4173) and STACK API (3080).

Open a single-question Moodle STACK XML or start a new question. Apply edits updates an in-memory session. Download **Save project** to preserve both the original bytes and the current XML; reopen that ZIP to resume. **Save XML** exports the current Moodle question. Unknown fields, attachments, question tests and comments outside the edited settings are retained. Sessions expire after two hours and are lost when the server stops; there is no automatic save.

Configure qbank with `--stack-editor http://127.0.0.1:4175 --mcq-app http://127.0.0.1:4173`. For a question opened from qbank, Apply edits returns changes to the original version or creates a new question in the chosen category. Qbank retains originals, versions and undo/redo, and rejects edits if the bank changed in the meantime. Save the qbank project ZIP as well. Qbank identifies MCQ provenance and opens MCQ WebApp for those questions.

## ノード編集・CSV/XMLファイルメニュー

新規作成では固定パターンのノード編集を使用します。Validation関数はtrueで有効、チェック関数は `[正解判定, チェック1, …]` を返します。各ノードでテスト・配点・スキルID・言語別のTrue/Falseフィードバックを編集します。件数・配点リスト・フィードバック変数は自動生成します。ノードの追加・削除・並べ替え後は、チェック関数の戻り値も対応させてください。旧テンプレートも引き続き読めます。

CSV/XMLそれぞれに「読込・表示・保存・上書」があります。保存・表示は未適用の編集中の値を使用します。対応ブラウザーでは保存先を選択でき、上書きはその形式で読み込んだファイルまたは直前の保存先へ書き込みます。CSVとXMLの保存先は別々に保持し、新規作成・別ファイル読込で解除します。非対応ブラウザーではダウンロード保存になり、上書きは無効です。CSV一つに問題設定・ノード・原本XMLを保存します。[CSV仕様](CSV_FORMAT.md)を参照してください。

メッセージは引用符やcastext()を付けずCASText本文を入力します。MCQと同じcastext()・%__mcq_langの形へ生成します。言語コードを追加でき、手動翻訳JSONの作成・反映と、MCQの設定を共用するAI翻訳に対応します。数式・タグ・プレースホルダーが変わった翻訳は反映を拒否します。AI翻訳はボタンを押したときだけ設定済みサービスへフィードバック本文を送信します。問題変数内の多言語文字列はそのまま保存し、問題変数欄で編集します。

## Node editing and file menus

New questions use the fixed node-list pattern. Validation returns true when valid; the check function returns correctness followed by checkpoint flags. Edit answer tests, weights, skill IDs and multilingual True/False CASText per node. Counts, weights and feedback variables are generated. Align the function result list after changing checkpoint order/count. Legacy templates remain readable.

CSV and XML each provide Open, View, Save as and Overwrite, including unapplied current edits. Supporting browsers retain independent file handles per format; other browsers download files and disable Overwrite. Opening another file or creating a question resets handles. One CSV retains the question, nodes and original XML. See [CSV format](CSV_FORMAT.md).

Enter CASText prose without quotes or castext(). Generated messages use MCQ's castext() and %__mcq_lang interface. Add languages, prepare/apply manual translation JSON, or explicitly request AI feedback translation using shared MCQ provider settings. Math, tags and placeholders are checked before applying translations. Multilingual strings already in question variables remain editable source code.

## ページ内の編集画面

編集はMCQと同様にページ内で行います。ライブラリーはチェックボックスで選択し、XML生成時に読み込みます。`multilang_library`は必須で、一括版`ky_linear_algebra`と分割ライブラリーは相互に選択を解除します。選択操作で問題変数の本文は書き換えません。

基本言語の問題文は `qtext` 欄に入力します。「＋ 問題文用変数」で見出しなどの翻訳対象を追加し、「配置欄に挿入」で `{@変数名@}` を配置欄に入れられます。選択した展開言語への手動翻訳・AI翻訳はMCQ共通の保護処理を使い、問題文、Validationエラー時・正解時のフィードバック、各ノードの真・偽メッセージをまとめて扱います。生成する`qtext`とメッセージの定義は問題変数の末尾に置きます。本文中の変数名・TeX・HTML・STACKプレースホルダーは保持します。未翻訳の言語を選択したままのXML出力は理由を表示して拒否します。翻訳途中の状態もCSVへ保存・再読込できます。

「問題文・解答欄の配置」には`<p>{@qtext@}</p>`や`[[ans1]]`を書きます。XML生成時に選択言語の空の`[[lang]]`ブロックを`<p>…<br></p>`で囲んで先頭へ追加し、短い解答タグをinput/validationタグへ展開します。入力設定は変数名・4種のタイプ・正解例・サイズ・allowempty/hideanswerを1行で編集します。可変行列では、入力欄の最小の高さをpx単位で指定できます（既定120px）。狭い画面では入力行の内部を横スクロールできます。

「問題変数を評価」は、起動中のMCQ WebAppと同じMaxima環境で問題変数を評価します。「判定関数」には `%_validate(ansL):=` と `%_chkfunc(ansL):=` に続く本体を入力します。解答変数を表示順に並べた `ansL` と定型の採点処理は自動生成します。説明は「?」のホバー・キーボードフォーカスで確認できます。個別の判定テストを持つ旧問題は自動変換せず、既存設定を保持する基本編集となります。

## Page editor

Author questions directly on the page, as in MCQ. Library checkboxes are applied at XML generation; `multilang_library` is mandatory and the linear-algebra bundle replaces its individual modules. Choosing libraries does not edit the source textarea.

Use the base-language `qtext` field for CASText question prose. Add translatable headings or labels with **＋ Question-text variable** and use **Insert into layout** to add a `{@variableName@}` reference. Choose target languages with the language checkboxes. The editor uses MCQ translation protection for question text, Validation and correct-answer feedback, and each checkpoint’s True and False messages. Generated `qtext` and message definitions are appended to question variables. Missing translations block XML export with a reason; incomplete translation work can still be saved and reopened as CSV.

Write layout source such as `<p>{@qtext@}</p>` and `[[ans1]]`. Export adds the selected empty language blocks inside `<p>…<br></p>` and expands short inputs into input/validation tags. Each input occupies one row with name, one of four types, teacher's answer, size, allowempty and hideanswer. For a variable-size matrix, enter a minimum input height in pixels (120 by default). Narrow screens scroll these rows horizontally.

Evaluate question variables using the running MCQ WebApp and its Maxima runtime. Enter the function bodies after `%_validate(ansL):=` and `%_chkfunc(ansL):=`. The editor generates `ansL` in answer-field order and the fixed scoring program. Hover or focus “?” for help. Legacy custom tests are preserved without automatic conversion. `tests/browser_compact.cjs` exercises the page UI with Playwright and a disposable session; set `PRT_TEST_URL` to choose a test server.

## コンパクトな編集とスキル分類

問題名は空欄から入力し、右側でTree/Chainを選択します。タイトル・ファイルメニュー・プレビュー・適用はスクロール中も上部に残ります。CSV/XMLメニューを開くと読込・表示・保存・上書を選べます。日本語／英語の画面切替は右端です。

各ノードには短いスキルID欄と「参照」があります。↑↓で移動、+↑/+↓でその位置にノードを挿入します。順序や数を変更した場合、チェック関数が返すリストとの対応は問題作成者が調整してください。本文とメッセージには基本言語の内容が表示されます。フォーム最下部の「多言語対応」で基本言語を切り替えると同じ欄で翻訳を編集できます。出力対象の言語も同じ場所で選択します。

スキル分類はこのプロジェクト独自の試案で、公式な知識IDではありません。IDは英大文字2文字と数字6桁（LA:線形代数、CL:微積分、ST:統計、OD:常微分方程式）です。初期分類の分野構成は[金沢工業大学・数学ナビゲーション](https://w3e.kanazawa-it.ac.jp/math/kousiki/henkan-tex.cgi?pcview=0&target=/math/kousiki/index.html)を参考にしています。本文の転載や公式IDの流用はしていません。「参照」のダイアログから検索・選択・登録できます。追加はブラウザー内保存です。分類JSONを保存／読込して別の環境と共有できます。同一IDの異なる定義は上書きせず拒否します。共有IDの削除機能はありません。問題内の既存スキルIDは自動変更しません。

「作業ZIP」は原本XMLと現在の編集済みXMLをまとめた再開用ファイルです。「作業ZIPを読込」で再開できます。「原本XML」は読込時のXMLを変更せず保存する機能で、編集内容を含みません。Moodle用の出力にはXMLメニューを使います。未完成の編集はCSVに保存してください。

## Compact editing and skill catalog

Enter a question title and choose Tree/Chain beside it. The title, menus, preview and apply actions stay at the top while scrolling; UI language is at the far right. CSV/XML menus provide Open, View, Save as and Overwrite. Japanese and English UI labels are provided.

Nodes offer inline skill IDs, ↑/↓ movement and +↑/+↓ insertion. Keep the check-function result list aligned after changing node order/count. Question prose and node messages show the base language. Switch the base language under Languages at the bottom of the form to edit a translation in the same fields, and select export languages there.

The skill catalog is a project-defined draft, not an official knowledge-ID system. IDs use two uppercase letters plus six digits: LA (linear algebra), CL (calculus), ST (statistics), OD (ODE). Its topic organization references [KIT Mathematics Navigation](https://w3e.kanazawa-it.ac.jp/math/kousiki/henkan-tex.cgi?pcview=0&target=/math/kousiki/index.html); descriptions and official IDs are not copied. Browse, select and register skills in the dialog. Additions are browser-local; export/import catalog JSON to share them across environments. Conflicting definitions of an existing ID are rejected. Shared IDs cannot be deleted here, and existing question IDs are preserved.

Project ZIP bundles the original XML and current edited XML for resuming with Open project ZIP. Original XML downloads the unchanged imported source, excluding edits. Use the XML menu for Moodle output; use CSV for incomplete work.


## 初期サンプルと保存名

初期サンプルは `samples/011.PRT_template-ch.xml` と、それを編集可能なCSVへ変換した `samples/BasisDimNullSpace.csv` です。提供されたXMLを原本としてそのまま保持しています。CSVの問題名は `BasisDimNullSpace` です。行列生成・検査関数はテキストのまま保持し、ブラウザーでは実行しません。このサンプルのチェック関数は固定フラグを返す雛形です。原本のフィードバック変数側の配点リストは8項目ありますが、アプリ出力は7ノードの配点設定から生成します。現行のCSVは修正版で、基底の6解答変数はすべてvarmatrix型です。埋め込まれた原本XMLは変更せず保持しています。

保存時には問題名が必要です。CSVは `問題名.csv`、XMLはChainなら `011.問題名-ch.xml`、Treeなら `011.問題名-tr.xml` を候補名にします。Moodleで表示されるXML内の問題名には `011.` を付けます。ファイル名に使えない文字は `_` に置き換えます。上書は選択済みファイルを更新します。問題名の左の `*` は未保存の変更を示します。ファイル保存で消え、入力欄の位置は動きません。「編集を適用」だけではディスクへの保存にはならないため、変更マークは保持します。保存成功の通知は約3.5秒で消えます。

`%_Num_Nodes` はValidationと正解判定を除く本質的なチェック数として、出力時に自動生成します。セッションURLは作業中の参照先を表し、再起動後に編集内容を復元するものではありません。再起動前にCSVまたは作業ZIPで保存してください。

## Starter sample and save names

The starter is `samples/011.PRT_template-ch.xml`, with an editable CSV at `samples/BasisDimNullSpace.csv`. The supplied XML bytes are retained as the original; the CSV title is `BasisDimNullSpace`. Matrix-generation and validation source remain text and are never executed in the browser. The sample check function returns fixed flags as a scaffold. Its original feedback-variable weights have eight entries; app exports generate weights from the seven checkpoint settings. The current revised CSV uses varmatrix for all six basis inputs; its embedded original XML remains unchanged.

Saving requires a title. Suggested names are `title.csv`, `011.title-ch.xml` for Chain and `011.title-tr.xml` for Tree. The question name inside the XML is `011.title` for display in Moodle. Unsupported filename characters become `_`; Overwrite updates the selected file. A fixed-width `*` beside the title indicates unsaved changes and clears after a file save. Applying edits to the server does not clear this disk-save indicator. Save notifications disappear after about 3.5 seconds.

The app generates `%_Num_Nodes` from checkpoint count, excluding Validation and correctness. Session URLs refer to in-memory work, not durable recovery. Save CSV or project ZIP before restarting the server.

## 問題バンクから開いた場合 / Opened by qbank

「保存して終了（問題バンクへ戻る）」またはXML保存で、編集を問題バンクへ返し、受理後にタブを閉じます。単独起動の保存はファイル出力です。競合時は編集を残し、XMLのローカル退避も可能です。問題バンク側の作業ZIPは別途保存してください。MCQで入力・PRTを変更して返却する場合は最新版のqbankが必要です。

Save and close / XML Save returns edits only for qbank sessions, closing after acceptance. Standalone saving downloads a file. On conflicts the tab remains open and a local XML copy is available. Save the bank project ZIP separately. Update qbank to return MCQ structural edits.
