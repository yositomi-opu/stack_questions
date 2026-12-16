# 開発引き継ぎ

更新日: 2026-12-16

この文書は、別のMac・別の開発者・新しいCodexタスクでも開発を再開するための現在地です。作業開始時に読み、作業終了時に更新してください。継続的な開発ルールは [AGENTS.md](AGENTS.md)、利用方法は [WebApp README](app/mcq-webapp/README.md) を参照してください。

## MCQ 0.83の参考情報と高校数学50題（2026-12-16）

- Titleの下に日英の折りたたみ式「参考情報」を追加。新規時は閉じ、CSVに `config,reference_info` がある場合は開く。複数行の原文をCSVとXMLの編集用メタデータで保持。旧ファイル・クリアでは欄を空にする。バージョン表示と利用案内を0.83へ更新。
- `001_HSJP/README.md` と日本語の単一選択CSV50題を追加。数学Ⅰ・Ⅱ・Ⅲ・A・B・Cに配分し、全選択肢に解説を収録。文部科学省の高校学習指導要領解説を範囲の参考、MazurのConcepTestsを形式の参考とし、作問由来（GPT-6・2026-12-16）とともに全CSVに記載。
- 検証成功: `node --check`（app.js、i18n.js）、`node scripts/tests/test_<対象>.cjs`（editor_metadata、csv_schema_v3、csv_cli、library_includes、legacy_xml_import、translation_files、ai_translation、startup_languages）、`git diff --check`。ヘッドレスChromiumで初期閉じ、CSV/XML読み込み、クリア、日英と、50題の問題文・選択肢・解説・参考情報のCSV→XML→CSV完全一致を確認。 `python3 -B scripts/mcq_csv2xml.py 001_HSJP/*.csv --output-dir <一時ディレクトリ>` の50出力をElementTreeで検証。
- 教材XML移行後も `test_variant_parameters.cjs` が旧includeラッパーの読込処理を直接呼んでいたため、補助パラメータを取得できなかった。テストは現行XMLの通常読込と旧include用の独立データの両方を検証するよう修正。現行メタデータ・選択肢定義、「新規」の表示、共通ライブラリURLの設定にもテストを合わせた。
- 修正後の検証成功: `node scripts/tests/test_<対象>.cjs`（variant_parameters、editor_metadata、csv_schema_v3、csv_cli、legacy_xml_import、library_includes）、`git diff --check`。Moodle実機とMac上のserver.pyは未確認。反映状況はGit履歴を参照。

## MCQの翻訳対象文字列配列（2026-12-15）

- 問題文の下に初期状態で閉じた「翻訳対象文字列配列」を配置。日英のヘルプ、変数名と長さ、最大5項目の横並び、確認付き削除を実装。長さを縮めると確認後に末尾の項目を全言語から削除する。新規登録はリスト。既存CSV/XMLの単一文字列型は長さ1で編集でき、出力時も元の型を保持する。
- 検証成功: `node --check`（MCQの app.js・i18n.js）、`node scripts/tests/test_<対象>.cjs`（translation_files、translation_cas、ai_translation、csv_schema_v3、csv_cli、legacy_xml_import、startup_languages）、`git diff --check`。一時HTTPサーバーとヘッドレスChromiumで添付CSVの取込・再読込、MapTypeのXML出力、初期折りたたみ、ヘルプ、6項目の折り返し、長さ変更と削除の確認、日英切り替えを確認。
- 作問用の server.py はMac上で起動する。この環境では静的HTTP配信で画面を検証した。Mac上の server.py とMoodle実機での確認は未実施。

## MCQ問題文用変数と001教材の統合（2026-12-14）

- 変換元 e0a999a の直下XML 51件を 121fa1d、対応CSV 51件を 45eb547 としてGitHub mainに通常pushし、git ls-remote で確認。backupは除外。PythonのElementTree・csv.readerで構文と対応名を確認し、git diff --exit-code e0a999a origin/main -- '001/001.*.xml' '001/001.*.csv' で一致。Macのmainは早送り済み。別環境の作業ツリーでも教材102件のSHA-256一致を確認。
- app/mcq-webapp で埋込リストを解釈する実験を撤回。STACK埋込は全体を保護。問題文用変数を明示登録し、文字列・リストの各項目を var_ で始まるIDでファイル／API翻訳。CSVの任意設定 text_variables、XMLの編集メタデータ、問題文より前の %__mcq_lang 定義に対応。旧CSVの埋込表示文は自動変換しない。既存テストのwindowと関数スタブ、依頼文に続くJSONの抽出も修正。今回のmainへの反映対象はアプリ修正・テスト・利用案内・本メモ。送信状況はGit履歴を参照。
- 検証成功: node scripts/tests/ 以下の test_translation_files.cjs、test_translation_cas.cjs、test_ai_translation.cjs、test_csv_schema_v3.cjs、test_choice_capacity.cjs、python3 -B scripts/tests/test_ai_translation.py（12件）。Macでさらに test_csv_cli.cjs、test_legacy_xml_import.cjs、test_startup_languages.cjs、test_pattern_editing.cjs、test_pair_swap.cjs、JS構文と git diff --check -- HANDOFF.md app scripts。別環境のChromiumで追加・リスト・挿入・言語切替を確認。
- 写像教材は別ファイルで変数方式を試行。既存Dockerが作業ディレクトリを参照できず、ホストMaximaもメモリ確保失敗。設定は触らず一時Dockerで評価・XML生成し、生成定義をMaximaで5言語×4通り照合。外部AIの実通信・Moodle表示と採点は未確認。次はMoodleでの検証。
- 開発環境の同期前に、変更・削除・未追跡の251件を非公開で保全。練習サイト管理、Synology向け配備、起動関連などの独自差分は今回の公開対象外。同期時はmainを早送りし、独自作業を未コミットで維持する。

## 現在の対象と状態

- 主な開発対象: `app/mcq-webapp`（CSV/XLSXや編集画面からMoodle STACK用の多肢選択問題XMLを生成）。
- 直近の変更: インポート前の問題プレビューを追加。STACK APIで描画・採点し、編集時点のパラメータとinclude内容を反映。コミット・送信状態は `git log` と `git status` で確認すること。
- 最新版をNextcloud外へ新規cloneして `make setup` を実行し、利用者からセットアップ完了・WebAppの起動成功の報告あり。
- 日本語サンプルCSVを `app/mcq-webapp/samples.ja` 直下へ統合。看護学の重複10件をNUR識別子へ統一し、全6分野60問を収録。

## 直近の変更と決定事項

- 2026-10-21: 編集画面のパターン番号変更で、使用中番号に変更すると暗黙にグループが統合されていた。変更先の番号と入れ替え、正誤・候補・翻訳・説明を保持するよう修正。固定真偽モードは同じ真偽側のみ入替。共有フィードバックは全行で編集可能にし既存の同期処理を使用。一対モードの選択肢数超過エラーに指定数・内容のあるパターン数・番号一覧を追加、日英・キャッシュ識別子・READMEを更新。
- 保存時の全言語空欄候補削除は既存実装を維持。test_csv_schema_v3.cjsで空欄削除・翻訳のある候補保持・枝番詰め・説明保持を再確認。報告画像では番号1/2/4の3種類に見え、4選択肢を指定するとエラーになる。元CSV未入手のため空欄が残った個別原因は未確定。GitHubの公開Issue一覧は#1/#2のみで今回3件に対応するIssueは取得できなかった。
- 検証: node scripts/tests/test_pattern_editing.cjs、test_csv_schema_v3.cjs、test_pair_swap.cjs、test_choice_capacity.cjs成功。app.js/i18n.js構文・git diff --check成功。実ブラウザ操作・元CSV再現は未実施。今回変更は利用者の依頼でcommit/push対象。送信状態はGit履歴で確認。NAS側コピーへの反映・公開サイトの配備確認は未実施。既存の練習サイト等の未コミット変更を保持。

- 2026-10-04: 展開言語ALLを全選択／基本言語以外解除のトグルへ変更。日英ツールチップ、README、キャッシュ識別子を更新。`node scripts/tests/test_startup_languages.cjs`に基本言語を維持した往復切替・保存/更新呼出しを追加して成功。JS構文・差分チェック成功。ブラウザ実機は未確認。利用者のc-p依頼により直前の初期言語修正とともにcommit/push対象とする。送信状態はGit履歴で確認。

- 2026-10-04: 初期サンプルにja/enしかない一方、restoreLanguageSettingsが保存されたfr等も復元し、init末尾のXML生成で翻訳不足になる経路を確認。init時のみDEFAULT_QUESTION_TEXTSの言語に復元を制限、対応外の基本言語はINITIAL_LOCALEへ戻す。localStorageは書換えず、ファイル読込や通常の翻訳不足検証は維持。README/CHANGELOG・app.jsキャッシュ識別子を更新。`node scripts/tests/test_startup_languages.cjs`（ja/en/fr/pt基本言語、選択絞込み、保存値維持）、`node scripts/tests/test_csv_schema_v3.cjs`、JS構文・`git diff --check`成功。ブラウザ実機確認は未実施。利用者のc-p依頼によりcommit/push対象とする。

- 2026-10-04: Ubuntu VPSへのゲスト練習サイトの導入準備。`practice_server.py` は登録カタログだけを受け付ける独立HTTPサーバー（既定127.0.0.1:4174）。エディターのAPI・ファイルを非公開とし、出題時XML/seed/langをランダムtokenに紐付け1時間メモリ保持、採点はtokenと回答のみ。永続成績なし、同時計算2件、セッション最大1024件/定義合計32MiBを目安に旧セッション破棄。`practice.html/js` と既存preview.jsの任意アダプターで日英UI・言語変更・採点・再出題を提供。エディターの通常プレビューは維持。
- `scripts/mcq_practice_catalog.py` で教員指定CSV/XMLを一括登録。CSVは既存CLIを使用し、includeはclone内で解決・埋込、不明/動的includeを拒否。ファイル名由来の安定ID、原子的なカタログ置換、`--check-api`で各登録言語のseed=1描画確認、`--evaluate`で必要なCSVリスト評価を指定可能。カタログは非公開領域。`deploy/practice` にUbuntu24.04/systemd/Nginx/HTTPS・問題登録更新手順。README/CHANGELOG追記。利用者のc-p依頼により本変更と検証記録をcommit/push対象とする。送信状態はGit履歴で確認。VPS配備は未実施。
- 検証: `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -p test_practice.py` 9件、同 `test_stack_preview.py` 7件、`node scripts/tests/test_preview_ui.cjs`（既存プロキシ経路と練習アダプター）、JS構文、両CLI --help、`git diff --check` 成功。Nginx設定は一時ラッパーで `nginx -t` 成功（Mac、Ubuntuのsystemdは未検証）。同梱sample.csvと001.mcq_sample01.xmlでカタログ生成＋ローカルSTACK API全登録言語描画検査成功。実ブラウザでCSV由来Radio問題の100%/0%採点・フィードバック・seed変更再出題、XML由来問題のen→ja問題文切替・英語UIを確認、ブラウザエラーログなし。実HTTPで編集API/ソースファイル404、任意XML指定400、カタログにXMLなしを確認。検証用4184サーバーとタブは終了。既存編集サーバー・STACKコンテナ・利用者のky_linear_algebra変更等は変更していない。
- 未確認/次: VPS契約後に実際のUbuntuへ配備、DNS/TLS、教材でCheckbox/部分点/未回答/数式・解説等の一連の動作、授業規模の負荷試験。HTTPのhealthzはPython稼働のみ。公開時には教員確認済み問題だけ登録し、編集用ポートは開かない。外部includeファイルはGitHub公開に加えcloneへの配置も必要。既存sample.csvの旧CAS言語警告は変換時に通知し、保持したまま登録。

- 2026-10-02: `make repair-docker` / 管理スクリプトrepair-docker追加。WebApp停止→現在のREPO_ROOTを共有するCompose up --force-recreate --pull missing→API起動待ち・WebApp再起動→Maxima評価確認。通常start/restartの挙動は維持。評価ファイルnot foundのエラー案内に復旧コマンド追記。WebApp READMEに管理コマンド・FAQ、英語ルートREADMEに対処案内を追加。コンテナ一時状態は破棄、リポジトリ・保存設定・取得済みイメージは保持。利用者が手動の同等操作で復旧したことを確認済み。
- 検証: `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -p test_docker_startup.py`、`make -n repair-docker`、管理スクリプト --help、git diff --check。Docker呼出しはモックで再作成フラグ・現在cloneの共有・実行順・評価失敗伝播を検証。稼働中サービスに影響するため新コマンドによる実コンテナ再作成は未実施。利用者のc-p依頼により本変更と検証記録をcommit/push対象とする。送信状態はGit履歴で確認。既存ky_linear_algebra.txt/macの変更、CLIモード変更、未追跡ファイルは対象外。

- 2026-09-28: 固定パターン編集を改行結合のtextareaから候補別の行に変更し、パターン番号下に枝番、パターン単位の共通フィードバックをrowspanで表示。一対モードにも枝番表示・追加対応。型選択の左に枝番追加＋?、右に型の?（日英title）を追加。追加候補は独立した文字列、同一パターンの候補としてXMLでリスト化。入力欄内の改行を候補区切りとして扱わない。CSV/XML保存・上書の直前に全言語空の候補を削除し、そのグループを全言語一括で再採番。翻訳だけある候補は保持、削除行のパターンフィードバックを残存候補へ移送。全候補空ならグループ削除。評価結果・翻訳依頼欄をクリアし旧依頼再生成を案内。表示・CLI変換の既存識別番号は維持。新仕様で空候補削除時のみ番号保持規則を変更しCSV_SCHEMA_V3/README/CHANGELOG更新。
- 検証: test_csv_schema_v3.cjs（候補追加、全言語空判定、翻訳のみ保持、再採番、共通フィードバック移送、改行保持を追加）、test_import_evaluation.cjs、test_file_overwrite.cjs、JS構文・git diff --check成功。実ブラウザで枝番追加01/02、候補の複数行編集でも行数維持、英語ボタン表示、コンソールエラーなしを確認。OS保存操作・Moodle実機は未確認。検証サーバー終了。利用者のc-p依頼により本変更と検証記録をcommit/push対象とする。送信状態はGit履歴で確認。

- 2026-09-27: CSV/XMLメニューを読込・表示・保存・上書に変更し、見本UIと見本取得処理を撤去（サンプル資産/APIは保持）。File System Access対応環境では「保存」で保存先を選び、成功した読込/保存先を形式別に保持して「上書」で更新。未指定なら保存先選択。キャンセル/書込失敗では保存成功と表示せず、書込ストリームをabortし以前の保存先を維持。別問題への読込・クリアで両形式の上書き先解除、処理途中のリセットでも古い保存先を再登録しない。Excel/TSV読込は上書き先として保持せずCSV保存先を選ぶ。非対応ブラウザは上書無効＋日英説明、保存は既存ダウンロード。include保存は既存動作。README・CHANGELOG・キャッシュ識別子更新。
- 検証: `node scripts/tests/test_file_overwrite.cjs`（保存APIモックで形式別保持、Save As、クリア、Excel/TSV保護、キャンセル、書込失敗、非対応fallback）、test_import_evaluation.cjs、test_csv_schema_v3.cjs、app.js/file-ui.js/i18n.js構文確認、git diff --check成功。ローカル検証サーバーの実ブラウザでCSV日本語・XML英語の4項目表示、コンソールエラーなしを確認。実際のOSファイル選択・ディスク上書きは未確認。検証サーバー終了。利用者のc-p依頼により本変更と検証記録をcommit/push対象とする。送信状態はGit履歴で確認。既存CLIモード変更・未追跡メモ等は対象外。

- 2026-09-27: qvar省略CSVについて、利用者ファイルは修正前のCLI・ブラウザ双方で読込可能であり、空欄になる事象は再現せず。空の問題変数・補助パラメータ（コメントのみを含む）かつCAS選択肢なしの場合、CSV/XML読込直後の自動評価を省略し、日英で評価対象なしを表示するよう改善。共通ライブラリ選択だけでは自動評価しない。手動評価は維持。qvar省略仕様をREADMEに追記。検証: test_import_evaluation.cjs、test_csv_schema_v3.cjs、test_library_includes.cjs、app.js/i18n.js構文確認、git diff --check成功。利用者CSVを一時見本経由で実ブラウザ読込し、問題変数空欄・タイトル・正解1行/誤答8行・評価対象なし表示を確認。CLIでXML生成も成功。STACK/Moodleでの問題実行は未確認。検証用CSV・サーバーは撤去。利用者のc-p依頼により本変更と検証記録をcommit/push対象とする。送信状態はGit履歴で確認。

- 2026-09-26: 共通ライブラリ見出し・?・チェック項目を同じflex行に配置（狭い画面では項目単位で折返し）。常時表示のファイル名を各項目の説明ポップアップに移動し、hover／キーボードフォーカスで表示。?と項目のポップアップをセクション左端基準にして左へのはみ出しを防止。日英翻訳対象の説明文を維持し、READMEとキャッシュ識別子更新。検証: `node --check app/mcq-webapp/app.js`、`node scripts/tests/test_library_includes.cjs`、`git diff --check` 成功。実ブラウザ確認は未実施（検証サーバーの起動がsandboxのポートbind制限で失敗）。利用者のc-p依頼により本変更と検証記録をcommit/push対象とする。送信状態はGit履歴で確認。

- 2026-09-26: 問題変数下に共通ライブラリ選択UIを追加。6分割＋旧一括版、日英の機能説明とファイル名表示。チェックで選択したincludeをXML冒頭に出力し、テンプレートの固定ky_linear_algebra読込を生成時に置換。新規・クリアは未選択、include_libraries設定のない旧CSVは互換用一括版を選択。分割版と一括版はチェック操作で相互切替。CSV config include_librariesは識別子→URLのJSON、XMLは本文の実includeを優先して復元。問題変数・パラメータの独立した手書きincludeを認識し、チェック解除時は対応文のみ除去（コメント・条件式内は対象外）。別ファイルの問題変数とは別に外側XMLで共通ライブラリを読み込み、二重読込を回避。評価リクエストとheadless CLIにmanagedLibrariesを追加し、サーバーの無条件旧一括版preloadを抑止。旧クライアントは従来動作。README・CSV_SCHEMA_V3・CHANGELOG・キャッシュ識別子更新。
- 検証: `node scripts/tests/test_library_includes.cjs`（選択、旧CSV、CSV/XML往復、本文優先、手書きinclude解除、クリア、別ファイル、評価コード）、test_csv_schema_v3.cjs、test_variant_parameters.cjs、test_preview_ui.cjs、test_legacy_xml_import.cjs、test_language_declarations.cjs、test_csv_cli.cjs、`PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -p test_evaluation_diagnostics.py`（4件）成功。JS構文・git diff --check成功。別ポートの検証サーバーで実ブラウザの日英UI・配置とrref_lib選択時のSTACK APIプレビュー成功。Docker評価は起動済みコンテナのworkspaceがこのcloneと異なるため一時評価ファイルを参照できず失敗（既存環境の問題）。システムMaximaを指定して同じevaluate_payloadを実行し、rref_libありではnullspace2が長さ1のベクトルリスト、なしでは未評価式になることを確認。大学Moodleは未確認。サーバー変更反映にはmake restartが必要。利用者のc-p依頼により本変更と検証記録をcommit/push対象とする。送信状態はGit履歴で確認。既存CLIファイルのモード変更・未追跡メモ・バックアップは変更していない。

- 2026-09-26: 利用者によるpolynomial_dispの降順定数項判定修正（cL1[k]の±1判定）を確認し、編集時に抜けたmakelistの範囲引数 `k, 1, ln)` を補完。`make` でpolynomial_disp.macと結合txt/macを更新。`make -q`、`git diff --check` 成功。ローカルMaximaで7式（x^3-3*x^2-1、x^2+1、2*x^2-1、x^2+2、定数±1、正の分数係数を含む式）を昇順・降順の計14通り実行し、符号・定数項・項順が正しい出力を確認。STACK/Moodle実機は未実施。今回の変更と引き継ぎを利用者依頼によりcommit/push対象とする。既存CLI変更・メモ・バックアップは除外。

- 2026-09-26: 6分割txtを正本とし、Makefileで各macを生成後、txt同士／mac同士を指定順（genmatrix_lib, trans_mat, rref_lib, polynomial_disp, texput_W, linalg_misc）で結合するよう変更。`scripts/concat_libraries.py` を追加。`make ky_linear_algebra.mac` でも両結合ファイルを更新する。日英READMEに編集先・生成手順を記載。利用者によるnullspace2のrref_libへの移動、echelonp追加、polynomial_dispのsL代入コメント解除を収録。元ファイルの行末空白のみ整理し、関数内容は変更なし。多項式表示には定数項判定でsL[1]を使う問題が残り、修正済みとは扱わない。検証: `make -j4`、`make -q`、`git diff --check` 成功。Pythonで両結合出力と6ファイル連結の完全一致を確認。一時ディレクトリでmac無しからの並列生成と、rref_lib.txt更新時に対応mac・両結合ファイルだけが再生成されることを確認（makeの時刻判定精度を考慮して更新間隔を確保）。全103文の静的照合一致。Maxima/Moodle実行は未実施。利用者のc-p依頼で本変更をcommit/push対象とする。既存CLI変更、未追跡メモ、バックアップは除外。include選択UIはまだ未実装。

- 2026-09-26: 利用者が分割した `genmatrix_lib.txt`、`trans_mat.txt`、`rref_lib.txt`、`polynomial_disp.txt`、`texput_W.txt`、`linalg_misc.txt` と作業ツリーの `ky_linear_algebra.txt` を静的比較。Pythonの一時比較スクリプトでコメント・文字列外の空白を除き、文字列内容を保持してトップレベル文を照合。元の102文はすべて完全一致し、欠落・重複なし。分割側は103文で、追加は `rref_lib.txt` の `echelonp(M):=isechelon(M);` のみ。各分割ファイル内の既存定義の相対順も一致。別途、両版のdisplay_polynomial_tex1にsL代入をコメントアウトしたままsL[1]を参照する箇所が残ること、linalg_miscのnullspace2がrref_libのredeche/get_first_non_zero_columnに依存することを確認。ライブラリ本文は変更せず、Maxima実行・mac再生成・commit/pushは未実施。

- 2026-09-25: 利用者作成の `texput_W.txt` と生成した `texput_W.mac` を追加。MakefileのTXTFILESへ登録し、通常の `make` と `make texput_W.mac` の両方で生成可能にした。既存の `ky_linear_algebra` は互換性のため変更しない。検証: `make texput_W.mac`、`make -q texput_W.mac` 成功、`make -n all` は生成残なし。Pythonで33個のtexput定義が原文と完全一致し、コメントのみ除去されることを確認。`git diff --check` 成功。Moodleでの新includeの実機確認は未実施。今後の分割include選択UI（関数・設定の説明、依存関係・読込順の管理）は設計候補にとどめ、利用者指定により今回は未実装。利用者のc-p依頼によりこの4ファイルをcommit/push対象とする。送信状態はgit履歴で確認。既存のCLI変更・未追跡メモ・バックアップファイルは対象外。

- 2026-09-24: `mcq_template_pre_cas.txt` のSELPROMPT分岐でelse前のセミコロン2個を除去し、`%__mcq_lang2` の参照言語変数を `%__STACK_LANG` から `%_STACK_LANG` に訂正。`make mcq_template_pre_cas.mac` で再生成し、txt/macとも差分はこの3行のみ。提供の10言語CSVは変更せず、CLIで一時XMLを生成、ローカルSTACK APIでseed=1・ja/enの両方のプレビューに成功。問題文内の動的な操作説明が日本語／英語へ切り替わることと8選択肢を確認。`make -q mcq_template_pre_cas.mac`、`git diff --check` 成功。大学Moodle・他8言語の実機確認は未実施。利用者のc-p依頼によりテンプレート修正と検証記録をcommit/push対象とする。送信状態はgit履歴で確認。既存のscripts/mcq_csv2xml.pyの変更と未追跡mcq_readme.txtは対象外。

- 2026-09-24: `scripts/mcq_csv2xml.py` と `app/mcq-webapp/headless.cjs` を追加。Python CLIからNode.js 18+を呼び、app.js全体を画面なしのホストで実行する。正規表現による関数切出しや変換ロジックの複製は行わない。app.jsは初期化・画面生成の4箇所だけheadless分岐。ルートXMLテンプレートを直接参照し、schema 1〜3・rb/cb/rb2・多言語検証・パターン上限を共有する。動的listは未評価のまま推測せず、`--evaluate` で起動済みWebAppの `/api/maxima/evaluate` を利用。標準ではコードを実行しない。出力名・stdout・明示上書き・入力保護・XML構文検証に対応。README・ChangeLogを更新。
- 検証: `node scripts/tests/test_csv_cli.cjs`（変換、対モード、3形式、翻訳不足・型/構文/上限、リスト、mock評価、CLI出力名・stdout・別cwd・上書き保護）成功。既存のtest_csv_schema_v3.cjs / test_preview_ui.cjs / test_language_declarations.cjs / test_variant_parameters.cjs / test_choice_capacity.cjs / test_legacy_xml_import.cjs、JS構文、git diff --check成功。同梱CSVは59件を無評価で変換し、動的リストのSTA10は実WebApp評価付きで変換成功。利用者CSVのコピーも評価なし／あり双方で変換し、CLI出力XMLをローカルSTACK APIで描画、8選択肢を確認。今回ブラウザ操作と大学Moodle実機確認は未実施。CLIはXML生成・任意評価用で、include公開や自動翻訳は行わない。利用者のc-p依頼により本変更と検証記録をcommit/push対象とする。送信状態はgit履歴で確認。未追跡mcq_readme.txtは対象外。

- 2026-09-24: プレビュー／CASTextビューアの `\boldsymbol` 読込失敗を修正。MathJax 3.2.2公式配布のboldsymbol拡張をvendorに同梱し、両画面で `[mathjax]` 基準のローカルURLから明示ロード。HTMLのJSキャッシュ識別子も更新。CSV/XMLとMoodle出力は変更なし。
- 検証: `node scripts/tests/test_preview_ui.cjs`、`node scripts/tests/test_castext_viewer.cjs`、両JSの `node --check`、`git diff --check` 成功。実ブラウザ＋ローカルSTACK APIでビューアと問題プレビューに `A\boldsymbol{x}=\boldsymbol{0}` を描画し成功。プレビューSVGで太字斜体x（1D499）・太字0（1D7CE）を確認。初回に旧HTMLキャッシュを確認したため更新版URLで再検証。Moodle実機は未実施。利用者のc-p依頼により本修正と検証記録をcommit/push対象とする。送信状態はgit履歴で確認。利用者の未追跡mcq_readme.txtは対象外。

- 最終方針: 利用者が「直接タグを削除すればよい」を撤回。変数参照だけではSTACKが言語を認識せず英語表示になっていたとの実機報告。generateXmlで問題文・specific/general/true/falsefeedback内の専用langcode参照と空langブロックを選択言語の直接宣言1組へ置換する方式を採用。本文付き翻訳ブロックと空フィードバックを保持。既存の問題変数内langcode定義は互換性のため維持するが、出力の表示欄では参照しない。原本テンプレートのマーカーは生成時に展開。README・ChangeLog・キャッシュ更新。
- 検証: `node scripts/tests/test_language_declarations.cjs`（4テンプレート、en/ja→pt、PRT、重複除去、非空翻訳保持）、`node scripts/tests/test_variant_parameters.cjs`、`node scripts/tests/test_csv_schema_v3.cjs`、app.js構文・git diff --check成功。利用者P02のコピーで問題文とPRT3欄の計4箇所だけ変換し、元ファイルは未変更。ローカルSTACK APIでseed=1のja/enをそれぞれ指定し、問題文が指定言語になり他方の言語ではないことを検証して両方成功。大学Moodle上での警告消滅は未確認。利用者のc-p依頼により本変更と検証をcommit/push対象とする。送信状態はgit履歴で確認。未追跡mcq_readme.txtは対象外。

- 2026-09-23 c-p: 全言語一括ファイル翻訳・依頼文の検証手順強化・API翻訳の文章スロット方式をまとめてcommit/push対象とする。直前検証は `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -p test_ai_translation.py`（11件）、`node scripts/tests/test_ai_translation.cjs`、`node scripts/tests/test_translation_cas.cjs`、`node scripts/tests/test_translation_files.cjs`、`node scripts/tests/test_csv_schema_v3.cjs`、app.js/i18n.jsの構文検査、`git diff --check` がすべて成功。Claude Pro・Gemini無料版の実ファイル検証結果は下記。以前の「未実施」は各作業時点の記録であり、現在の送信状態はgit履歴で確認する。利用者の未追跡mcq_readme.txtおよび私的なテスト入出力はコミット対象外。利用環境は更新後 `make restart` とブラウザ再読込が必要。

- 利用者提供のGemini無料版の一括翻訳JSONも、同じ元CSVとアプリ本体関数を使うNodeハーネスで検証し成功。10言語・計210項目の充足、候補ID、数式・STACK記法・プレースホルダー保持、1回の反映とstale解除、CSV/XML再出力・XML構文解析を確認。元データは未変更。これでClaude ProとGemini無料版の提供結果で成功例を確認（具体的モデル名は不明）。利用者の方針により訳文品質は今回の検証対象外とし、将来各言語の編集者が確認・修正する。ブラウザ操作・STACKプレビューは未実施。追加API呼出しなし。commit/push未実施。

- 利用者がClaude Proのチャットから生成した一括翻訳JSONを検証（2026-09-23）。元CSVを実際のparseDelimited/applyRecordsで読み込むNodeハーネスで、readTranslationFile/validateTranslationFile/applyTranslationResultを実行し、10言語（en/fr/it/de/pt/zh/ko/ru/sv/es）を1回で正常反映。各言語の問題文・10選択肢・10フィードバック、計210項目の充足と保護構文検査を通過し、stale解除。以前失敗した最終誤答フィードバックも通過した。generateXmlとcurrentCsvRecordsによる再出力、およびXML構文解析も成功。元CSV・提供JSONは変更せず、生成物はリポジトリ外。英語の主張の肯否などを確認したが、全言語の訳文品質を精査したものではない。ブラウザ操作・STACKプレビューは今回未実施。Claudeの具体的モデル名は不明で、Proは利用者申告。この実例では一括ファイル方式が成功したが、他モデルでの成功率は未検証。追加API呼出しなし。commit/push未実施。

- 一括ファイル再テストの保存済みAIツール応答を精査したところ、AIは検査を作成していたが、途中で照合元source_rowsの数式区切りを変更し、その後訳文からも開始区切りを削除、最後の保存では数式検査を省略していた。プロンプト改善が不可能とする結論は早計。原文JSONを解析して固定の検証基準にする／原文の手入力再構成・基準や検査の変更禁止／訳文だけを修正／意図的な誤答も保持／保存した最終ファイルを再読込して全検査、を日英依頼に追加した。追加の有料API呼出しは実施していないため、改善後の実AI成功率は未検証。test_translation_cas.cjs、test_translation_files.cjs、JS構文・差分検査成功。commit/push未実施。

- 利用者CSVによる一括ファイル実テスト（2026-09-23）: アプリが作成した依頼を登録済みOpenAI gpt-6-luna + Responses Code Interpreterへ送り、10言語・10選択肢とフィードバック入りJSON（約44KB）の生成・ダウンロードは2回とも完了。しかし両回とも同じフィードバックの数式区切りが欠落し、実際のreadTranslationFile / validateTranslationFileで拒否。全翻訳の正常反映・CSV/XML再保存の成功は未確認。元CSVは変更していない。無料版ChatGPT UIのテストではない。
- 1回目の結果を受け、日英の依頼文に数式区切り全体の保持と、アプリと同じtranslationProtectedParts関数による保存前照合を追加。再生成でも欠落したため、依頼文だけでは解決していない。手動ファイル方式にも、API翻訳と同じく保護構文をローカル保持し文章だけ受け取る方式を検討する必要がある。検証を緩めたり、欠落を黙って補正したりしていない。
- 追加検証: test_translation_cas.cjs / test_translation_files.cjs、app.js・i18n.js構文、git diff --check成功。ブラウザのテスト用タブではCSVファイル選択がタイムアウトし、実画面での一括読込確認は未完了。アプリ本体関数を使ったNodeハーネスで上記拒否を再現。API再送信は自動承認レビューに一度拒否された後、利用者が内容送信と課金を明示許可し実施した。秘密情報・問題本文・生成結果はリポジトリに保存していない。commit/push未実施。

- 手動JSONファイル翻訳の既定対象を「選択した全言語（一括）」へ変更。依頼payloadに全対象言語を含め、mcq-translations-all.jsonを1ファイル作成する指示へ変更。AI側で分割処理して最終結合・全言語全候補を確認し、未完成は完成扱いしない旨を依頼。個別言語指定はフォールバックとして維持。1回の読込で全言語を反映し、部分ファイルでは不足言語名を通知。日英UI・README・ChangeLog・キャッシュ更新。
- 検証: `node scripts/tests/test_translation_cas.cjs`（all既定、全対象payload、単一ファイル名、個別言語も保持）と `node scripts/tests/test_translation_files.cjs`（複数言語1回反映、stale解除、原子的エラー拒否）成功。app.js/i18n.js構文・git diff --check成功。AIチャットでの全言語ファイル実生成・実ブラウザ確認は未実施。ファイル化はAI生成上限をなくすものではない。利用者からAPI翻訳zhまで進行との報告あり、実行中の画面・サーバーには操作していない。前の文章スロット修正とともにcommit/push未実施。

- v0.82の保護マーカー方式でもoption5Cで欠落エラーとの利用者報告を受け、API翻訳を文章スロット方式へ変更。数式・STACK・HTML・プレースホルダーをローカル保持し、全項目の文脈と文章スロットを送り、応答schemaは必要な文章キーのみを必須にする。AIは保護文字列を返さない。数式等を同じ順序で再結合するため、原文で空の前後スロットへの文章移動も許可する。キー不足・未知キー・型不正・構文追加・文章全欠落は拒否し、再構成後も既存検証。旧マーカー処理は削除。CSV/XML・手動JSON形式は変更なし。
- 検証: `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -p test_ai_translation.py` 11件成功（3社mock、新schema、再構成、欠落／構文注入／空文拒否、語順調整、数式のみ、null）。test_ai_translation.cjs、test_translation_files.cjs、git diff --check成功。利用者CSVの日本語21項目の分離→再構成が完全一致。登録済みOpenAI gpt-6-lunaで、失敗報告のoption5Cを英訳し成功、最終バッチ相当のoption5C/Wとfeedback5C/Wをイタリア語訳して検証成功（計2リクエスト、利用料金あり）。元CSVは変更していない。全言語・全バッチ連続実行、実ブラウザ、Claude/Geminiの実接続は未確認。文意の完全保証ではなく、数式順序固定による語順制約はREADMEに記載。サーバー再起動が必要。commit/push未実施。

- 利用者のc-p依頼により、v0.82のAPI翻訳・JSONファイル方式・取得ガイド・保護マーカーと通知修正をまとめてcommit/push対象とする。検証結果は以下の記録を参照。送信状態はgit履歴で確認。利用者の未追跡mcq_readme.txtは対象外。

- 利用者のOpenAI実翻訳で一部言語まで進み、it付近で保護構文検査エラーとの報告。元応答は保存していないため具体的な変更箇所・誤判定は未特定。対策としてAPI送信前に保護構文をランダム接頭辞＋項目別の一意マーカーへ置換し、同じ項目内の個数一致を確認して完全復元後に既存検証。欠落・重複・別項目からの混入は拒否。生応答／キーは表示せず、エラーに候補ID・choice/feedback/question_text、画面に言語・バッチ番号を追加。
- 翻訳途中の言語反映ごとにupdateOutputがXMLを生成しstale警告していたため、API実行中はXML出力を空にして生成を保留し、finallyで再生成。途中CSV保存・既存言語の保持は継続。README・ChangeLog・キャッシュ更新。
- 検証: test_ai_translation.py 10件（3社mock、保護復元とマーカー欠落・重複・混入）成功、test_ai_translation.cjs（言語・バッチ表示、終了時フラグ復帰、実updateOutputの生成保留）成功。JS構文・git diff --check確認。修正版の実API翻訳・実ブラウザ通知は未確認。利用者の課金・キーには操作していない。commit/push未実施。

- `ai-guide.html` に日英のAPIキー取得・登録ガイドを追加し、AI設定・READMEからリンク。2026-09-23の公式OpenAI／Claude／Gemini資料で取得先・キー作成・課金案内を確認。モデルIDと構造化出力対応、localhost限定、保存と実接続の違い、削除と失効の違い、エラー対処を説明。Claudeはworkspace ID欄がないため単一workspaceに限定したキーを案内。ChangeLog・i18nキャッシュ更新。
- 検証: Python HTMLParserで日英アンカー・アプリからのリンク確認、`node --check app/mcq-webapp/i18n.js`、`git diff --check`成功。ガイドの実ブラウザ表示と各社へのサインイン・キー取得・実API接続は未実施。先行変更を含めcommit/push未実施。

- v0.82へ更新し `app/mcq-webapp/CHANGELOG.md` を追加。翻訳結果の貼付欄を廃止し、依頼のコピー／テキスト保存→AIが生成するUTF-8 JSONファイル→「翻訳JSONを読込」の方式へ変更。依頼表示は読取専用、1言語ずつ完全なファイルの作成を要求。ファイル方式は公開静的サイトでも利用可能。API設定・自動翻訳はlocalhost以外で非表示。commit/pushだけで公開サイトのAPI利用が可能になるものではない。
- ファイル読込は4MB制限、JSON構文、対象言語、全候補ID・重複・翻訳欠落、数式／STACK／プレースホルダー／HTML保持を検査し、全言語の検証後に反映。未完成ファイルや読込中の原文変更は既存データを変更せず拒否。原文更新後は必要な全言語がそろうまで未更新状態を保持。日英UI・README・キャッシュを更新。
- 検証: `node scripts/tests/test_translation_files.cjs` 成功（BOM、複数言語の順次反映、全体検証、欠落・重複・保護構文・不正JSON・容量・原文変更、旧ID互換）。test_translation_cas.cjs、test_ai_translation.cjs、test_csv_schema_v3.cjs、test_editor_metadata.cjs、JS構文・git diff --check成功。ブラウザでv0.82、読取専用依頼、英語JSONファイルの反映、途中で切れたJSONの拒否を確認。実AIへの依頼・ファイル生成、実APIキーでの翻訳は未検証。公開サイトへの配備も未実施。先行変更を含めcommit/push未実施。利用者のmcq_readme.txtは未変更。

- AI API自動翻訳を追加。ai_translation.pyがOpenAI Responses／Claude Messages／Gemini generateContentの構造化JSON出力を呼び出す（各社公式ドキュメントを確認）。AI設定ダイアログでprovider・任意モデルID・キーを登録、公開設定には登録有無だけを返す。キーはリポジトリ／Web配信領域外のユーザー設定ファイルに0600で保存、環境変数も対応。APIルートはloopback・Host・Origin・JSON content-typeを検査し、固定の各社HTTPS URLのみ、リダイレクトを拒否。LAN／Pagesでは未提供。
- ai-translation.jsは選択言語を順番に最大4行ずつ送信。1言語の全バッチが検証されてから反映、出力打切り・空欄・候補ID欠落重複・保護構文変更で停止。完了言語は同一画面／同一原文で再開時に省略、全完了後の再実行は再翻訳。原文変更時の遅延応答は拒否。停止・135秒タイムアウト・進捗表示。キーや問題変数定義は翻訳本文に送らない。実行中の原文更新・残る古い翻訳のstale状態を考慮。日英UI、README、キャッシュ更新。新規依存パッケージなし。
- 検証: `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -p test_ai_translation.py` 9件成功（3社リクエスト／応答mock、未完了、保護構文、欠落重複、0600、キー非露出・環境変数、ローカル経路制限）。`node scripts/tests/test_ai_translation.cjs`成功（分割、言語単位反映、再開、原文変更、停止）。test_translation_cas.cjs、test_csv_schema_v3.cjs、test_stack_preview.py 7件、test_app_cache.py 3件、JS構文・git diff --check成功。確認用サーバー4174で設定ダイアログ、Gemini選択、キー未設定の案内をブラウザ確認。キー保存は一時ディレクトリ内テストのみ。実APIキーによる3社接続・実翻訳・課金は未検証。利用にはサーバー再起動が必要。commit/push未実施。先行の1言語手動翻訳変更も未commitのまま含まれる。

- 多言語展開の依頼を1言語ずつ作成する方式へ変更。「今回の翻訳先」ドロップダウンと「依頼を作成」を追加し、展開先チェックから基本言語を除いた対象を選択。依頼は原文・schema・設定の再掲を禁止し、translationsだけの完全なJSONを要求。例示IDを実際の候補IDに統一。「依頼をコピー」は現在の入力と翻訳先から必ず再生成。既存の複数言語／原文付き回答の読込、他言語の翻訳保持は維持。日英UI、README、JSキャッシュ更新。
- 検証: `node scripts/tests/test_translation_cas.cjs`成功（単一対象、最小回答指示、候補ID、en→pt順次反映で他言語保持、対象なし、依頼文の誤反映拒否を追加）。`node scripts/tests/test_csv_schema_v3.cjs`、app.js/i18n.js構文、git diff --check成功。ブラウザでen/frチェック→展開→enのみの依頼、frへ切替→再生成、日英UI表示を確認。ChatGPTへの実送信は未実施のため、出力完了を保証するものではない。commit/push未実施。

- CSVの引用セル内で二重化されていないMaxima文字列の引用符が、旧parseDelimitedで黙って除去され、プレビュー時の構文エラーにつながることを確認。利用者もCSVの不備を確認。parseDelimitedは閉じ忘れ／引用符後の不正文字／非引用セル内の引用符を物理行番号付きで拒否し、既存編集状態を保持。正常なCSV/TSV・複数行・BOM・CRLFは維持。日英エラー・schema説明・JSキャッシュを更新。
- 検証: test_csv_schema_v3.cjs（引用符、改行、行番号、エラー時状態保持を追加）、test_variant_parameters.cjs、app.js/i18n.js構文、git diff --check成功。同梱CSV61件のparse成功。利用者CSVの引用符だけ修正した一時コピーからXMLを生成し、ローカルSTACK APIプレビューでHTTP 200・ok=true・選択肢4件を確認。元CSVは変更していない。実ブラウザ操作は未実施。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。

- CSV保存時、設定・問題文・問題変数の後に、数値パターン順でoptionNC→optionNW→feedbackNC/feedbackNW（共通はfeedbackN）をまとめる。各項目内の候補・言語順と候補IDは保持。読込仕様・schema番号は変更しない。README・schema文書更新。アプリ表示をv0.81（開発版）に更新し、日英表記・更新日時・JSキャッシュを更新。
- 検証: `node scripts/tests/test_csv_schema_v3.cjs`成功（1/2/10の数値順、共通／個別FB、複数候補と言語対応、qvar順序、保存→読込→保存の完全一致を追加）。`node scripts/tests/test_editor_metadata.cjs`、`node --check app/mcq-webapp/app.js`、`node --check app/mcq-webapp/i18n.js`、`git diff --check`成功。実ブラウザ確認は未実施。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。利用者のmcq_readme.txtは未変更。

- CSVのTitle設定を正式に `config,title,...` へ変更。旧question_id/idを互換読込し、併記時は行順によらずtitle優先。保存・生成見本はtitleを使用。内部DOM/メタデータのquestionIdは互換性のため維持。XML問題名は既存の001.(Title)-(cb/rb/rb2)、保存ファイル名の初期値も従来どおり。rk2等はTitleへ手動追加し、補助パラメータから自動命名しない。schema文書・README・キャッシュ更新（READMEの保存schema2という残存記述も修正）。
- 検証: node scripts/tests/test_csv_schema_v3.cjsにtitle/旧alias読込・title優先・保存・接頭辞/接尾辞除去・XML問題名を追加して成功。test_editor_metadata.cjs、node --check app/mcq-webapp/app.js、git diff --check成功。今回実ブラウザ確認は未実施。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。

- CSV/XLSX schema 3を確定し`app/mcq-webapp/CSV_SCHEMA_V3.md`を追加。正式な候補識別子ja_01/en_01/n/a_01（最低2桁、欠番維持）、ja01/ja1等は読込正規化。重複は元の最大番号＋1へ警告付き再採番。同一候補の言語対応を行順とは別に保持。CSVは編集標準、XLSXは同一セル構成で読込、出力はCSV。旧アプリによる新schema読込は保証しない。
- 保存schema 3、list出力／旧cas_list読込、未知schema拒否。旧casの静的CASText・文字列・変換可能sconcatをstringへ移行。新cas/listはverbatimフラグで自動変換・自動翻訳を除外。旧言語別のCAS/listは警告して言語コードと式を保持。旧listは分解せず保持する互換例外。手動CAS/list選択時は既存の異なる言語値がなければ言語非依存へ設定。CSVは未翻訳も候補番号と空欄を保持して途中保存可能、保存時に通知。XMLは翻訳不足を拒否。翻訳JSONのidをoption+候補番号へ変更し、旧行番号idも互換読込。
- 一対／通常モードともopt1C・msg1C等の段階で言語を選び、%__CoptL1/%__Cmsg1等には選択済みの値を渡す。複数行はopt1C_1等から候補リストを構成し、単体・候補リスト・CASText内部構造を混同しない。生成変数名衝突を検出。新旧XMLの参照解決、固定モード生成範囲マーカー、複数string候補の編集ヒントと番号復元を追加。本文直編集を優先する既存方針を維持。README・日英通知・JSキャッシュ更新。
- 検証: node scripts/tests/test_csv_schema_v3.cjs（別表記、重複max+1、未翻訳CSV往復/XML拒否、通常／一対XML候補ID往復、n/a番号、旧言語CAS、verbatim、翻訳ID）成功。test_editor_metadata.cjs（新変数名等へ期待値更新）、test_variant_parameters.cjs、test_choice_capacity.cjs、test_import_evaluation.cjs、test_translation_cas.cjs、test_legacy_xml_import.cjs、test_casttext_migration.cjs、test_pair_swap.cjs成功。app.js/i18n.js構文・git diff --check成功。MCQ_SCHEMA3_REQUEST付きテスト出力をローカルSTACK API previewへPOSTし、英語の問題文Chooseと候補Correct B/Wrongを確認。ブラウザで複数行編集→CSV表示がschema3、ja_01/ja_02となることを確認。新schemaのXLSX実ファイル読込と全11言語の実表示、今回の採点は未確認。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。利用者のmcq_readme.txtは未変更。

- `mcq_template_pre_cas.txt` に `mcq_castextp(x)` の保守的な実装例を追加し、`make mcq_template_pre_cas.mac` で生成。文字列、再帰的な%root、smlt、%cs/commonstringの構造を判定。lang/ifは評価後の内容で判定。拡張・未知ブロックはfalse。CASText由来の証明やHTML検証ではなく、同形の手作りリストと区別不能。制約・使用例をソースコメントに明記。既存の選択肢処理には接続していない。
- 検証: 稼働中STACK 2026062900のstackstrings.mac／CASText processorと各ブロックを参照。`node scripts/tests/test_mcq_castextp.cjs request`でリクエストを作成し、ローカル `/api/stack/preview` にcurl POST、`node scripts/tests/test_mcq_castextp.cjs response <応答JSON>`で27ケース成功。文字列・埋込数式・行列入りCASText・lang/if/commonstring・空root・不正構造・通常リスト／行列／未定義変数を含む。`PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -p test_mcq_pre_castext.py` 5件、`git diff --check`成功。生成.macと.txtのコメント除去後一致を確認。実ブラウザ操作は未実施。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。

- 独立ページ `app/mcq-webapp/castext-viewer.html` と専用JS/CSSを追加。既存 `/api/stack/preview` とconfig.jsを利用し、MCQテンプレート不要の最小XMLで変数定義・最大30式を評価。描画・HTMLエスケープしたstring内部表現・listp/stringpを並記。内部表現にはMathJaxを適用しない。CASTextのリストは通常のSTACK埋め込み結果を表示し、要素描画は添字式で確認する仕様。
- 日英UI、11描画言語、seed、式追加削除、見本、クリア、専用localStorage復元、90秒タイムアウト、編集時の旧結果非表示、APIエラーログを実装。結果は既存preview同様のsandbox iframeとCSP内に表示。対話型図は対象外。READMEにアクセス先・書式・制約を追記。既存MCQ編集画面・サーバー・テンプレートは変更なし。
- 検証: `node scripts/tests/test_castext_viewer.cjs`（独立XML・終端・エスケープ・型判定・不正入力）と `node --check app/mcq-webapp/castext-viewer.js`、`git diff --check` 成功。テストの `CASTEXT_VIEWER_REQUEST` 出力をローカル `/api/stack/preview` にcurl POSTし、CASText内部リスト、true/false、HTML文字列のrawエスケープを確認。実ブラウザで見本の数式・行列・内部表現・型判定、構文エラーログ、日英切替、入力復元、幅560pxを確認。最終版をreloadして再評価成功。言語ごとの翻訳ブロックとseed別乱数の実確認は未実施。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。

- 一対モードのXMLを、パターンIDごとのoptC/optW/msgC/msgW変数へ言語連想配列を定義して%__mcq_lang(...,%_STACK_LANG)で選ぶ形式へ変更。source/feedback配列には変数参照のみ、単独候補は[optC1]、候補リストはoptC2で保持。抽出・PRT引渡しロジックは維持。固定モードの生成は変更なし。問題変数／補助パラメータの同名トップレベル定義は上書きせず日英で通知。README・キャッシュ更新。
- namedChoiceAssociationで生成参照だけを解決し、旧インポート形式へ一時展開。本文中のユーザーCAS変数は解決しない。新旧のsourceL形式、metadata有無、include、直接編集、単体／リスト、多言語の往復を維持。
- 検証: node scripts/tests/test_editor_metadata.cjs（名前付き定義・配列参照・直編集優先・旧sourceL読込・衝突検出を追加）、test_variant_parameters.cjs、test_choice_capacity.cjs、test_import_evaluation.cjs、test_translation_cas.cjs、test_legacy_xml_import.cjs成功。JS構文／git diff --check成功。ローカルSTACK API previewで15文脈から5候補・文脈重複なし・正解2、gradeでscore1とC15/C6の対応FB・errors/fverrors空を確認。実ブラウザ編集操作は未確認。追加のローカルSTACK API previewでlistp(castext("abc"))はfalse、listp(castext("a={@2+3@}"))はtrueを確認。単独候補を明示的にリストで包み、postの言語連想配列用変数とは分ける設計を維持する。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。

- 問題変数textareaの手動拡大でinclude設定に重なる不具合を修正。旧左右分割用qvars-fieldのflex:4 1 0／minmax(0,1fr)が親の高さを固定していたため、flex:0 0 auto／auto行に変更。textareaの高さ100%指定も撤去。CSSキャッシュ識別子更新。
- 実ブラウザで修正前にtextarea高さ220→401pxでも次欄の位置が変わらないことを再現。修正後は同じドラッグでinclude欄が下がり、縮小時も上に戻り重ならないことをスクリーンショットで確認。修正後のDOM座標取得はブラウザツールがタイムアウトしたため目視確認。git diff --check成功。CSSのみの修正でデータ処理の変更なし。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。

- 通常版mcq_template_post.txtとCASText版mcq_template_pre_cas.txtのSELPROMPT ONE/ALL/ANY（各11言語）から末尾の句点・ピリオドのみ削除。文中カンマ・括弧・語順・SELTYPEは保持。make mcq_template_pre_cas.mac mcq_template_post.macで生成ファイルを更新。日英ヘルプ・READMEに句読点は問題文側で指定し、挿入位置は各言語の語順に合わせる旨を追記。既存問題文は一括変更していない。
- 検証: 変更前後をPythonで比較し両版3モード×11言語の差分が末尾句読点のみ、定義外のコード不変を確認。PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -p test_mcq_pre_castext.py（5件成功）、node --check app/mcq-webapp/i18n.js、git diff --check成功。実STACK API表示は未確認。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。

- WebApp v0.8（開発版、1.0正式リリース予定）へ画面再構成。版情報に2026-09-21 17:42 JSTを表示。左右分割・幅設定／保存処理・CASText切替checkbox・API動作確認UI／フロントのcheck/test呼出しを削除。CASText設定は互換import用アクセサで常時true（旧false設定を受けても無効化しない）。旧形式パーサとサーバーAPIは維持、プレビューは継続。問題文はCASText本文に統一し旧CAS変換UIを撤去。
- 縦順: 問題変数→include設定→選択肢設定→補助パラメータ→問題文→選択肢データ→多言語対応。include設定は広い画面1行／狭い画面で折返し。上部のCSV前に「クリア」。Title／XML保存名を約6:4配置、タイトル・形式変更で001.Title-(cb|rb|rb2).xmlへ更新、手動名はCSV xml_filename・XML編集メタデータへ保存。クリア時に削除。rb2接尾辞の読込・出力対応。
- 評価横「評価結果」で名前付き別windowを開き、結果・ログを安全なDOM複製で表示、更新追従・再利用・閉じる・popup拒否案内あり。日本語／英語、READMEを更新。
- 検証: node scripts/tests/{test_editor_metadata,test_results_window,test_variant_parameters,test_casttext_migration,test_choice_capacity,test_import_evaluation,test_translation_cas,test_legacy_xml_import,test_pair_swap}.cjsの9件成功。editor_metadataに常時CASText／旧false読込／rb2名／手動名CSV・XML往復／クリア追加、results_windowは生成・更新・再利用・閉じる・拒否を検証。JS構文、git diff --check成功。
- ブラウザ実確認: 日本語／英語、1280px／760px配置（include2行）、タイトル変更とrb2／cb自動名、手動名入力、Maximaでaa:3評価成功、CASTextプレビューに2選択肢表示成功。別window操作はin-appブラウザで一覧に取得できず、結果window自体の実表示／実closeは未確認（制御は単体テスト）。既存4173サーバーを利用し再起動せず。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。利用者ファイルmcq_readme.txtは未変更。

- CASText版の選択肢表示を文字列／CAS式／リストへ整理。静的castext・変換可能sconcat等を本文へ、直接記述リストの文字列／castextを本文、数式要素を{@式@}へ正規化。XML出力時はリスト文字列要素を個別castext化。FBも変換可能sconcatを本文へ、型の表示名を文字列へ統一。通常版の変換動作は維持。
- リスト変数・makelistのUI表示はCAS式、内部list_exprとCSV cas_listを保持して多候補の生成・容量判定を維持。ローカルqvarsの単純リスト代入／別名参照も認識、循環参照防止。makelist本文が定数文字列のsconcatならcastext化。ループ変数依存式や参照先のqvars定義は安全を保証できないため書換えず、編集者確認とする。外部includeのみで型が不明の場合は既存リスト指定が必要。日英ヘルプ・README・キャッシュ更新。
- 検証: node scripts/tests/test_editor_metadata.cjs（単体／混在リスト、変数／別名／循環、makelist、冪等性、CSV/XML往復追加）、test_choice_capacity.cjs、test_import_evaluation.cjs、test_legacy_xml_import.cjs、test_translation_cas.cjs、test_casttext_migration.cjs、test_variant_parameters.cjs成功。app.js／i18n.js構文、git diff --check成功。実ブラウザ／STACK API未確認。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。

- CASText版のフィードバック表示前に、CAS型の静的 `castext("…")` を本文＋text型へ正規化（全言語、一対／固定の両方）。動的引数や他のCAS式、既にtext型の関数名を含む文章は保持。共有FBの型選択を「最初の型付き行」から「表示本文のある行」に合わせ、空行の型による誤表示を修正。README・キャッシュ識別子更新。
- 検証: `node scripts/tests/test_editor_metadata.cjs`（静的FBの型・本文、全言語、一対／固定、CSV/XML再保存・再読込、動的CAS保持を追加）、`node scripts/tests/test_casttext_migration.cjs`、`node scripts/tests/test_variant_parameters.cjs`、`node --check app/mcq-webapp/app.js`、`git diff --check`成功。実ブラウザ／STACK API確認は未実施。利用者依頼によりcommit/push対象。送信状態はgit履歴で確認。

- 選択肢／FBの一対・固定UIと問題文のCAS→文字列変更に変換処理を接続。静的castextをデコード、既知sconcat/tex1/tex2等をCASText本文へ変換。CASText内の単純な{@tex1/tex2(...)@}も埋め込みへ戻すが文章中の関数名は保持。複数行は原子的に変換、CASリスト／未知の外側式・動的castextは型と本文を保持して日英通知。変換時に通常版ならCASText版を自動オン、表示を再描画。既存の自動移行はtex1の数式内限定規則を維持し、手動変換のみ数式外も対象。README・キャッシュ更新。
- 検証: test_editor_metadata.cjsに提示例・エスケープ・tex1/tex2・選択肢／FBの変換・CSV/XML保持・失敗時の非変更・自動CASTextオン追加。保存時の既存先頭末尾空白除去は維持。test_variant_parameters.cjs、test_casttext_migration.cjs、JS構文・git diff --check確認。実ブラウザ操作／STACK API評価は今回未実施。commit/push未実施。

- 通常版001.MCQ-rb/cb.xmlのPRTパターン判定ノード2以降をCASText版と同じC15＋W15に拡張（特殊処理2を含め32ノード）。利用者が先にステージしたmax_cp/wp=15を維持。通常版のノード0/1の言語ブロック・文字列msg表示・mcq_template_fvar.mac参照は保持し、noidea表示の変数名だけ欠落していた%を補正。ルート→アプリ静的コピーをsync_mcq_templates.pyで同期。現在は両版とも上限15/15、README更新。
- 検証: node scripts/tests/test_variant_parameters.cjs（上限テストもテンプレート値から取得）、test_editor_metadata.cjs成功。PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -p test_mcq_pre_castext.pyで5件成功（通常/CASノード2以降の全フィールド一致、32ノード、遷移先、通常版依存維持を追加）。git diff --check成功。実STACK API採点・ブラウザ操作は今回未実施。commit/push未実施。

- generateXmlがquestionnoteをタイトル由来のidへ上書きしていた処理を削除。使用テンプレートの問題記録を保存・プレビューともそのまま保持。READMEに既存XMLの再保存で現テンプレートの問題記録へ戻せる旨を追記、app.jsキャッシュ更新。test_editor_metadata.cjsで通常／CASText×rb/cbの生成とプレビューのquestionnote完全一致を追加し成功。node --check app/mcq-webapp/app.js、git diff --check成功。実STACK APIでの問題記録の評価は今回未確認。commit/push未実施。

- テンプレートを上限の編集元に統一。MCQ_TEMPLATE_LIMITS_BEGIN/ENDコメントを追加し、アプリの一対／固定パターン番号・追加・検証・メタデータ復元を選択版cbテンプレートのmax_cp/max_wpから取得。XML生成時の5/9への上書き撤去。CASTextは15/15、通常版はルート通常テンプレートの既存上限。server.pyは4つの/templates/URLをルートXMLからno-storeで直接配信。setup/start/restartはsync_mcq_templates.pyでPRT添字と上限・rb/cb一致を検査し静的コピー同期。
- 一対生成を共通の言語別C/WsourceL・feedbackL各1定義へ整理。全登録パターンをMaximaでrandom_permutationし、正解数だけ先頭、残り表示数だけ続きから文脈を割当。利用者が「各パターンから1候補ずつ」を明示確認。nC/nWと同数の候補リストをpostへ渡すため既存postの割当処理で各文脈1候補になる。表示数はパターン数以下。0／全正解を含め全スロットに条件付き代入、未使用はfalse。既存変数名Cmsg1等を維持。不要になった旧繰返し生成・容量に基づくスロット数探索を撤去。固定モードは既存の候補リスト直接引渡しを維持。
- MCQ_CHOICES_BEGIN/ENDを一対生成範囲として、コンパクト一覧から既存読込形式への一時展開を実装。新旧XML、メタデータなし、include編集／保存を維持。新15パターンの編集形式復元を検証。文字列のCASText化はCASText版、通常版は互換動作を維持。
- 利用者が先行編集したmcq_flags(.txt/.mac)、通常／CAS post(.txt/.mac)を保持して確認。通常postのみ不足していたWmsg10〜15の言語選択を補いmakeで.mac再生成。Moodle書出しでCAS XMLの標準FBがspan.multilangに戻っていたため、合意済みcommonstringへ再統一。XML改行をLFに正規化。mcq_readme.txtとバックアップは利用者の未追跡作業ファイルとして未変更。
- 検証: test_editor_metadata.cjs（動的上限12/15、15文脈30行、本文1回、旧新／メタデータ無／include往復、0全正解）、test_variant_parameters.cjs、test_choice_capacity.cjs、test_legacy_xml_import.cjs（180代入）、test_import_evaluation.cjs、test_translation_cas.cjs、test_casttext_migration.cjs成功。PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -p 'test_*.py'で29件成功（ルートXML配信・setup同期追加）。全pre/post/fvar/flagsの.txt→.mac一致、JS構文、git diff --check成功。
- 実STACK API: 15文脈の新XMLから5選択肢／正解2でseed1・2とも文脈重複なし。正解回答score1、対応するCフィードバック、errors/fverrors空。正解数0／5もHTTP200、5文脈各1候補で指定正解数。seed2の初回は検証XMLのdeployedseedを1のままにしていたためAPI500、preview_definition(...,2)で正しく作り直して成功。新commonstringへの再統一は構文・単体確認まで。実ブラウザ操作／実Docker再起動は未実施。今回commit/push未実施。

- XML読込で一対モードでもC行全部→W行全部の順になる不具合を再現・修正。メタデータによる元パターン番号の復元後、一対モードのみパターン番号／C→W順に整列。新JSON・旧Base64の明示requirePairs設定は式からの推測で上書きせず、設定がない場合だけ推測。固定モードの分離表示は維持。app.jsのキャッシュ識別子更新。
- 検証: node scripts/tests/test_editor_metadata.cjsに通常／CASText、rb/cbの隣接ペア、旧Base64、固定モード維持、明示設定優先の回帰検証を追加し成功。test_variant_parameters.cjs、test_import_evaluation.cjs、node --check app/mcq-webapp/app.js、git diff --check成功。実ブラウザ操作と利用者の実XMLは未確認。今回commit/push未実施。

- XMLの新規保存を可読JSONコメントMCQ_WEBAPP_EDITOR_V1へ変更。問題文／選択肢／FB／問題変数の本文は重複保存せず、型・言語非依存・個別FB・パターン対応・設定を保持。旧Base64読込は継続。コメント内のスラッシュと > をJSON UnicodeエスケープしMaximaコメント／CDATA終端を保護。本文から再構築後、静的な単一候補と整合する型だけ復元し、複雑な式や複数編集行の連結はリスト式のまま通知。パラメータなどの設定は従来どおりメタデータ優先。旧自動変換前の本文バックアップは新XMLへ重複保存しない（CSVでは従来どおり）。
- CASText版の文字列選択肢をcastextリテラルで出力するよう統一。CSVは元の文章／型を保持し、新XML往復でも安全に復元可能。日英ヘルプ・README・キャッシュ更新。
- 検証: node scripts/tests/test_editor_metadata.cjs（通常／CASText、rb/cb、型と本文のCSV→XML→CSV、直編集優先、旧形式、コメント境界、非連続パターン、言語非依存、外部include、多言語）、test_variant_parameters.cjs、test_casttext_migration.cjs、test_import_evaluation.cjs、test_translation_cas.cjsが成功。node --check app/mcq-webapp/app.js とi18n.js、git diff --check成功。ローカルSTACK API /renderで新コメントを含むXMLのHTTP200と選択肢生成を確認。ランダム抽出用候補を同じ検証用CASTextへ揃えた追加リクエストで {@aa@}→3 の展開を確認。APIの採点・実ブラウザ操作は今回未確認。利用者依頼によりcommit/push予定、送信状態はgit履歴で確認。

- 通常／CASText版のrb/cb計4テンプレートとアプリ内コピーのprtcorrect・prtpartiallycorrect・prtincorrectをSTACK標準のsymbolic/default commonstringへ変更。言語パックで記号と文言を取得し、Moodle multilangフィルタへの依存を除去。公式Authoring/Feedback文書に従った対応。アプリのテンプレート／JSキャッシュ識別子とREADME更新。
- 検証: 8 XMLのElementTree解析、変更範囲が3フィードバック欄のみであること、4組のコピー一致をPythonで確認。node --check app/mcq-webapp/app.js、node scripts/tests/test_variant_parameters.cjs、PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -p test_mcq_pre_castext.py（4件）、git diff --check成功。実STACK API採点／ブラウザでの各言語表示は未確認。GitHubへの反映依頼あり、送信結果はgit履歴で確認。

- includeの画面URLベースをファイルの公開ディレクトリそのものへ変更。001/の強制追加を撤去し、初期値／旧設定移行時に001/を含める。新localStorageキーで新旧を区別。共通ライブラリのURL書換えはサーバー設定の基準URLを使用し、画面ディレクトリと分離。読込済みincludeからディレクトリ復元、既知リポジトリURLのパス解決優先順位を調整。ファイル名ラベル＋伸縮入力＋保存、横並びURLベース入力＋灰色ファイル名表示（titleは完全URL）へ変更。日英ヘルプとREADME更新。variant_parametersで任意ディレクトリ・エンコード・共通テンプレート分離・読込復元と既存回帰成功。実ブラウザ配置未確認。commit/push未実施。

- 翻訳反映のJSON読込を改善。提供された10言語の回答は正しいJSONで、単体では報告の「Unrecognized token 次」は再現せず。依頼文先頭「次のSTACK…」が入力に残った可能性を案内。文字列内を変更せず、括弧／引用符を追跡して説明文・フェンス・依頼文混在からtranslationsを含むJSONを1つ抽出。依頼文のみ／複数回答／不正・不完全JSONは日英で対処を案内し反映しない。README・キャッシュ更新。
- 検証: test_translation_cas.cjsに包装違い・混在・依頼文のみ・複数・切断・不正引用符・入力不変を追加し成功。提供された実回答も環境変数で読み、10言語の解析とテスト対象en/ptの反映・文字列保持を確認。UI実ブラウザは未確認。利用者からcommit/push依頼あり。

- メタデータ付きXMLでも選択肢／FBを実際の定義から復元。固定スロット番号保持、CASText／リスト値の内部構造保持、ランダムパターンのリスト参照復元。定義はCASリスト式へ集約される場合あり。生成マーカーがあるXMLの問題変数本体と取得済みincludeもファイルを優先。パラメータ等の画面設定はメタデータを保持。メタデータ付きでもinclude取得を行う。CSV／XML／見本の読込完了後に自動評価、キャンセル時は評価しない。variant_parameters（直編集の選択肢・FB・ランダムパターン追加）、casttext_migration、test_import_evaluation.cjs成功。ブラウザ操作未確認。commit/push未実施。

- メタデータ付きXML読込時に、実際の%__mcq_qtextLとメタデータから再生成した問題文を照合。差分のある言語はXMLを優先し、静的castextリテラルを1段デコードしてcastext型で復元。旧CAS式復旧情報を解除し、不一致反映を日英通知。設定はメタデータから保持。外部include内容が取得済みなら同様に照合。未取得の外部定義は対象外。選択肢／FB／パラメータ差分照合は未対応とREADMEに明記。
- 検証: 該当RowReducedCheck XMLに古い{%_nc}メタデータを設定して、本文の{@%_nc@}優先・設定保持・二重読込不変・再保存データ保持をvariant_parametersで確認。他の既存回帰も成功。ブラウザ操作は未確認。commit/push未実施。

- CASText選択肢に%root等が表示される原因は、アプリのmaximaChoiceListがCASリスト式をflattenで再帰展開していたこと。単一リストは直接使用、混在／複数リストは単体要素を[]で包んでappendする方式へ修正。通常／CAS両postの候補数もflatten後の長さから各パターンのlength合計へ変更し、makeで両.macを再生成。該当001.GaussElimRowReducedCheck-B-3x4rk2-rb.xmlの4つのflattenも直接代入に修正。README・キャッシュ更新。
- 検証: variant_parametersに単一リスト／複数リスト・単体CASText・リスト値の混在／空リストの回帰追加し成功。casttext_migration・test_mcq_pre_castext.py（4件）成功。ローカルSTACK APIで修正XMLの7選択肢がp,qの組として生成され%rootなし、正解1点・誤答0点と対応FB、errors/fverrors空を確認。検証はAPI応答まででブラウザMathJax未確認。関連修正をcommit/pushする依頼あり。

- 001.GaussElimRowReducedCheck-B-3x4rk2-rb.xmlのAPI HTTP500を調査。include展開後450行目のEOFコメント末尾に単独セミコロンがあり、normalizedQvarsが末尾コメントの前の終端記号を見落として追加していた。コメント除去後のコード末尾で判定するよう修正し、該当XMLの余分なセミコロンも削除。末尾コメント／コメントのみ／文字列内コメント記号／未終端コードの回帰テスト追加、variant_parameters成功。修正XMLをローカルSTACK APIへ送りHTTP200・本文生成を確認。問題文の `%_nc` が `{@%_nc@}` でなく `{%_nc}` になっている別の記述不備もあり、利用者が75e93f7で直接修正・push済み。app.jsキャッシュ更新。commit/push未実施。

- 多言語設定見出しを「多言語設定 ? 展開」に整理し、小さい展開ボタンを移動。?に対象（問題文、言語非依存でない選択肢／FB）と依頼／JSON反映手順を日英で追加。旧「XMLに展開する言語を選択」を削除し、言語ボタン列の先頭へ「展開言語」・ALLを配置。ALLは全11言語を選択して設定保存・表示更新・翻訳再生成必要状態へ更新し、基本言語のロックを保持。問題変数上にdetailsと同色の罫線を追加。VMでALLの選択／保存／更新、HTMLボタン一意性、JS構文・diff検査成功。実ブラウザの配置は未確認。commit/push未実施。

- CASTextチェック右の「（試験運用）」表記を削除し、対応する英訳も削除。ヘルプ・切替動作は維持。JS構文とgit diff --checkを確認。commit/push未実施。

- 問題文の種別をCASTextへ手動変更すると、CASTextテンプレートチェックを自動でオンにし、フィードバックの確認／必要に応じた変換を促す日英通知を表示。test_variant_parameters.cjsで自動オン・入力維持・通知の一回性を検証し成功、JS構文・差分検査成功。実ブラウザ操作は未確認。フィードバックの型表示も再描画。手動入力は保持し、CSV／XMLの設定保存は従来どおり。チェックを明示的に外した場合の出力ガードは維持。README・キャッシュ識別子更新。

- CASTextチェックに日英の移行ヘルプを追加。通常版の問題文種別に独立したcastextを追加し、手動入力を切替時に再変換しない。CSV qtextLのcastext型・XML再編集メタデータで保持。チェック前は編集／CSV保存用とし、XML生成・プレビューはCASTextチェックが必要な旨を案内。型の手動変更で旧自動変換の復元情報を解除。既知のCASフィードバック（sconcat/tex2等）は出力時にCASText化し、独自CAS式は保持。日英ヘルプ・README・キャッシュ識別子更新。
- 検証: test_variant_parameters.cjsに手動CASTextのCSV／メタデータ往復・オン／オフ不変・通常版出力ガード・既知／未知FB変換を追加し成功。test_casttext_migration.cjsも成功。ブラウザ操作は未確認。commit/push未実施。

- CASTextへの一方向変換を実装。外側／入れ子sconcatを分解し、文字列のMaximaエスケープを1段解除、標準tex2・数式内tex1・stack_disp・直接リストtex2Lを文章と埋め込みへ変換。未知の式や動的リストは部分ごとのsconcat文字列化＋選択指示置換を保持。ローカルtex2/tex2Lが標準定義と異なるときは取り除かない（外部include内の再定義は判定対象外）。元式をCSV/XMLに保持し、未編集の旧互換移行も新形式へ更新。一般的な逆変換は実装しない。README・検討メモ更新、app.jsキャッシュ識別子更新。
- 検証: test_casttext_migration.cjs新設（提示例・入れ子・数式内外・動的リスト・独自処理・区切り・エスケープ・標準／独自ローカル定義）、test_variant_parameters.cjs、test_question_text_conversion.cjs、test_pair_swap.cjs、JS構文・git diff --check成功。実装関数が生成した提示例のCASTextをローカルSTACK APIへ送信し本文と負の分数行列の出力を確認。ブラウザ操作・全問題実行は未確認。今回commit/pushは未実施。

- 従来のsconcat/tex2/tex2L問題文を読みやすいCASTextへ変換する規則を調査し、`app/mcq-webapp/CASTEXT_CONVERSION.md` に対象・例外・実装順序案を記録。Git管理対象001/*.txtは60件、既存パーサーで59件279言語分を抽出（SetContainIncludeBはコメント構造により除外）。利用者例の変換候補をローカルSTACK APIで旧式と比較し、数式内の行列埋め込み、負の分数の括弧解消、直接CASTextとの出力一致、LaTeX行列改行の保持を確認。全問題・ブラウザ描画は未検証。この調査ではアプリコードの変更なし、読みやすくする変換は未実装。前回の互換移行等の未コミット変更と利用者の変更を保持。

- 従来版→CASText切替を実装。問題文文字列をcastextリテラル化し、__SELTYPE__/__SELPROMPT__は埋め込み外だけを対応変数へ置換。旧CAS式はssubstで指示を置換する埋め込みへ包み、計算内容を保持してCASText入力に移行。未編集でオフに戻す場合は元式復元（XMLメタデータ／CSV legacy_question_inputsも保持）。CASText中は問題文の型をCASTextへ固定・変換ボタン無効、FBはCASText／CASを維持。選択肢データの?説明と日英ヘルプ追加。「未実装」注記を「試験運用」へ更新。
- 利用者が編集したCAS pre/postのrb2・qtext定義等を保持し.mac再生成、CAS XMLのルート／アプリコピーを同期しnoidea変数の%不足を修正。%__mcq_langcodeをquestionvariables末尾に生成。変数内のlangブロックだけではAPIが言語を認識せず英語へフォールバックしたため、問題文先頭にも選択言語の空langブロックを生成する。
- 実API採点でcastext_concatの3引数呼出がエラーになることを確認し、fvar_casの4箇所を2引数呼出の入れ子へ修正。通常テンプレート本体は今回変更なし。
- 検証: アプリ関数をVMで使い、従来の文字列／sconcat+stack_dispによる負の分数行列をCASText版へ切替、実STACK APIで両者の本文と指示が表示されることを確認。rb2・Checkbox・ptの描画、Radio正解1点／誤答0点とFB、Checkbox正解1点、ja/ptのわからない0点とFBを確認（全採点のerrors/fverrors空）。公開include取得は未検証で、ローカルincludeを展開したプレビュー用XMLを使用。実ブラウザ操作は未検証。
- 回帰: test_variant_parameters.cjs（移行・エスケープ・埋め込み内の置換抑制・保存復元・FB生成追加）、test_question_text_conversion.cjs、test_pair_swap.cjs、test_mcq_pre_castext.py（4件）、JS構文・git diff --check成功。CAS関連に含まれる利用者の先行変更も引き継いだ状態で、commit時はこれらを含める。無関係の001問題ファイルは除外。

- 従来形式からCASText切替の互換性を検証し不具合を確認。アプリのCSV読込／XML生成関数をテスト用VMで実行し、文字列問題文とsconcat＋stack_disp問題文、stack_dispの行列選択肢で通常/CASの4件を実STACK APIへ送信。通常版は正常、CAS版はqtext未定義の変数名を表示。作業中のpost_cas.txtのqtext代入が.mac未反映のため。さらにCAS用.txtを一時的にインライン化した2件では本文と行列は表示されるが__SELTYPE__が残る。langAssocFromFieldsにCASText切替分岐がなく、チェックはテンプレート選択のみ。自動移行は未実装。実ブラウザ操作・採点は未検証。今回アプリ／テンプレート本体は変更せず、作業中のファイルを保持。

- 選択肢設定の行順を、上段「正解が2つ以上の場合も1つ選べばよい」、下段「選択肢に正解はない」／「わからない」の横並びへ変更。HTML順序とgit diff --checkを確認。

- 特殊選択肢を「選択肢に正解はない」を含める／「わからない」を選択肢に含めるへ短縮し横並び。「正解が2つ以上の場合も1つ選べばよい」を使用チェックを追加（日英）。入力形式はrb/cbのまま、XMLの%__mcq_rb_cbはRadio＋オンでrb2、それ以外rb/cb。Checkbox時は無効化しRadioへ戻したときに設定復元。CSV config,radio_multiple_promptとXMLメタデータで保持、旧XMLのrb2も読込、クリアでオフ。
- 通常版postの選択指示も正解数判定からrb2判定へ変更し.mac生成。これにより既存のrb指定問題も新postを使用すると正解数に応じた追加説明は自動付加されなくなる。CASText版は利用者がpre_casへ実装済みのrb2判定を使用。今回、編集中のCAS版雛形／ライブラリは変更していない。問題文のCASText生成・langcode生成は引き続き未実装。
- 検証: node scripts/tests/test_variant_parameters.cjs成功（両テンプレートのrb/rb2/cb、抽選候補に依存しない出力、CSV/メタデータ、モード切替、クリアを追加）。JS構文・git diff --check成功。実ブラウザ・実API確認は未実施。

- 入替ボタンを「正不\n入替」、全体を「全体正不入替」へ短縮（英語Swap\nC/I／Swap all C/I）。一対必須表示は各パターンの正解先頭行のみ削除ボタンを表示し、同パターン全体を削除して不正解だけが残らないようにする。独立モードの削除動作は維持。選択肢／FBを「言語非依存」（Lang.-indep.）へ短縮。FB上部を言語非依存→正解・不正解別（Separate C/I）→型selectの1行へ統合。test_pair_swap.cjsに削除動作検査追加、同テストとtest_variant_parameters.cjs・JS構文・差分検査成功。実ブラウザ配置確認は未実施。

- 利用者指定の暫定注記「（現在、実装されていません）」をタイトル横のCASTextチェックに追加（日英対応）。注記のみの変更で切替動作は維持。JS構文とgit diff --check成功。

- 問題変数見出しをh2＋入力ラベルに変更し「（ランダム変数）」を削除。他の設定見出しと同じフォント16pxを使用。評価ボタンを「評価」（英語Evaluate）へ短縮し、挿入・変換と同じ高さ32pxの共通スタイルを適用。ヘルプのボタン名も更新。HTML要素・共通スタイル、JS構文とgit diff --checkを確認。実ブラウザ確認は未実施。

- include保存ボタン横にファイル名入力欄を追加。既定はbaseTitle（末尾-rb/-cb等を除去）+.txt、手動指定はタイトル変更後も維持。拡張子なしは.txt補完、名前はCSV config,include_filenameとXMLメタデータに保存しクリアでリセット。生成includeの参照URL・pathとダウンロード名を一致させ、読込済みincludeの名前変更時は元のURLディレクトリを保持。検証: test_variant_parameters.cjsに既定名／手動名・rb/cb除去・メタデータ／CSV・URL一致・クリアの回帰検査を追加し成功。JS構文・git diff --check成功。実ブラウザの保存操作は未確認。

- 基本言語のチェックをcheckedかつdisabledへ固定し、基本言語変更時に旧言語は操作可能へ戻す。スペイン語esを編集・翻訳JSON・CSV/XML・プレビュー言語へ追加。通常/CAS両系列のpre/post/fvar定型文とrb/cb全雛形のPRT結果文をスペイン語に対応し.mac生成。利用者のpre_cas内の言語一覧追加は保持してesを追加。CAS版fvarは既に独自実装になっているため、通常版との完全コピー一致という古いテスト条件を撤去。検証: test_variant_parameters.cjs（esのCSV/XML往復・基本言語固定追加）、test_mcq_pre_castext.py（4件）、test_stack_preview.py（7件）、test_preview_ui.cjs成功。全8雛形のPRT3結果文にesがあることとJS構文・差分検査を確認。今回の実ブラウザ／実APIのes描画は未実施。

- CASText切替チェックを選択肢設定からアプリタイトルXML Generatorの右へ移動し「castext 版を使用する」と表示（日英対応）。既存IDと切替・保存処理を維持。通常は横並び、狭い画面では折返し。ルートとアプリ内のCAS版rb/cb全4雛形のpre/post/fvar参照が_cas.macであることを検査。HTMLのチェック一意性・タイトル内配置、test_mcq_pre_castext.py（4件）、variant_parameters回帰検査、JS構文・差分検査成功。実ブラウザ確認は未実施。

- include保存ボタンを左欄の問題変数の下に常時表示。別ファイル保存オフでは非表示にせず無効化し、オンで有効化する。日英のtitleで有効化方法を案内。保存処理は変更なし。JS構文検査・variant_parameters回帰検査と表示状態の確認、git diff --check成功。実ブラウザ確認は未実施。

- CASText対応を別テンプレート系列へ分離。mcq_template_{pre,post,fvar}_cas.txt/.mac、001.MCQ_cas-{rb,cb}.xmlとアプリ内コピーを追加。通常preは10言語の文字列配列のみ、pre_casは同名変数にcastextリテラル配列を定義。変数名の_cas別名は撤去。post/fvarのCAS版は現段階では通常版の完全コピー。通常XMLは変更なし。
- アプリの選択肢設定にCASText版（試験運用）のチェック（日英）を追加。既定オフ、XML生成／プレビューのテンプレート3参照をまとめて切替。CSV config,castext_templateとXMLメタデータへ保存、旧XMLはpre_cas参照で判定、旧CSV・旧メタデータ・クリアはオフ。問題文等の全面CASText化は今後の作業。通常のローカル問題変数評価は既存preを使用するまま。
- makeにCAS版3ファイルを登録し.mac生成。配列内容・10言語順・生成物・XMLコピー／参照の検査、JSのテンプレート選択とCSV／メタデータ往復・クリアの回帰検査を追加。実STACK APIでCAS版Radio／Checkboxの2選択肢＋特殊選択肢2つの描画を確認。公開先include取得と実ブラウザの配置確認は未実施。 検証コマンド: python3 -m unittest discover -s scripts/tests -p test_mcq_pre_castext.py（4件成功）、node scripts/tests/test_variant_parameters.cjs、node scripts/tests/test_question_text_conversion.cjs、node scripts/tests/test_pair_swap.cjs（すべて成功）、JS構文検査、git diff --check。

- 評価状態（未評価／評価中／結果）を問題変数欄の下から評価ボタン右へ移動。同じflex行にまとめ、aria-liveと既存更新処理を保持。空になった下部コンテナを撤去。HTMLで状態表示の一意性・配置、差分検査を確認。実ブラウザ確認は未実施。

- 問題文の挿入・変換・型selectを高さ32px、同じ文字サイズ／余白へ統一し、見出し内の間隔を10pxへ調整。基本言語ラベルと64pxのselectを多言語設定見出しの右端へ移動。各言語チェック項目は62pxから48pxへ縮小し、余白・間隔も縮小。
- 表示のみの変更。HTMLのID重複・要素配置と差分検査を確認。実ブラウザ確認は未実施。

- make setupのcompose pullに--policy missing、共通start_servicesのupに--pull missingを指定。取得済みタグを再利用し、不足イメージのみ取得。タグ内の更新は自動確認しないためREADMEに明示pullの手順を追加。Docker公式のpull/upポリシーに従う。
- 選択肢・フィードバックの言語非依存チェックと型selectを同じcontrols行へ統合（固定／一対の両モード）。CAS長さも同じ行、型selectの左に保持。
- 検証: test_docker_startupへsetupからpullとupまでのmissing指定を検証するモックテストを追加。pair_swap・JS構文・差分検査成功。実イメージ取得・ブラウザ配置確認は未実施。

- 問題変数の見出しを「問題変数（ランダム変数） ? 問題変数を評価 ［コピー］」へ変更。?に用途、選択肢設定→パラメータ→問題変数の順序と役割、再評価を説明。評価状態は入力欄下に維持。
- 別ファイル保存チェック・include URLベースを左欄最下部へ移動。include保存ボタンも同じ設定群へ配置。チェック横の?へ公開URL、共通includeとパラメータの使い分け、XMLとincludeの個別保存・公開先へ配置が必要であることを記載。常設の公開URL説明と旧titleは撤去。日英対応・キャッシュ更新。
- 検証: HTMLパーサでID重複なし、評価ボタン／入力欄／include設定の順序を確認。question_text_conversion／variant_parameters、JS構文・差分検査成功。実ブラウザの配置確認は未実施。

- 問題文のCAS説明を「qtext: sconcat(...);という代入文ではなく、右辺の式だけを入力」と明確化。挿入の説明を?へ統合し、挿入メニューのツールチップを撤去。
- 問題文・?・地球＋言語・挿入・変換・型selectを1行へ統合。言語別ラベル／型selectを共通見出しへ移し、基本言語切替に追随させる。CAS欄の色更新はtextareaの親を参照するよう変更。?は18pxの正円、縦横最小／最大寸法と行高を固定。挿入機能は維持。
- 検証: question_text_conversion／variant_parametersテスト、JS構文／差分検査成功。今回の実ブラウザ配置確認は未実施。

- 問題文見出しを「問題文 ? [挿入] [CAS変換]」へ整理。「?」には文字列の文章＋{@…@}対応、ブロック非対応、CAS式は問題文変数へ代入する文字列を返す式（左辺不要）の説明を追加。SELTYPE／SELPROMPT説明は挿入メニューのホバー／フォーカスへ移動。説明は閉じたdetailsの外に配置し、メニュー展開中は重ならないよう非表示。
- 挿入メニューは既存file-menuの閉じる処理を利用。textareaのselectionStart/Endで現在言語へ挿入／選択置換、カーソルを挿入末尾へ戻しinputイベントで生成・翻訳状態を更新。型は変えない。日英文言とJS/CSSキャッシュを更新。
- 検証: question_text_conversionでカーソル挿入・選択置換・Unicode・inputイベント・CAS文字列内・他言語保持のテスト追加、成功。JS構文／差分検査成功。今回の実ブラウザ配置・ポップアップ操作は未確認。

- 文字列問題文の{@…@}をlangAssocFromFieldsで内部自動変換。XML／include生成・プレビューの共通経路に適用し、入力欄・型・CSV・XMLメタデータは元の文字列を保持。明示ボタンも残し説明を更新。問題文以外の選択肢・フィードバックの変換は追加していない。
- 検証: question_text_conversionで自動／明示生成コードの一致、元入力・型保持、通常文章／CAS式の既存動作、異常時の未変更を確認。variant_parameters／translation_cas、JS構文・差分検査成功。先の実API確認で検証した同じ変換関数を使用。今回のブラウザ確認は未実施。

- 問題文に「CAS式変換」ボタン＋ホバー／フォーカス説明を追加（日英）。現在の基本言語の文字列のみ、{@式@}をstack_dispとsconcatの式へ変換しCAS型に切替。通常はi、既存の\(…\)／\[…\]内は空文字の表示モードを使い二重数式環境を防ぐ。文章は既存maximaStringでエスケープ（改行はbr）。他言語、LaTeX、選択指示プレースホルダーを保持。
- 引用符／コメント内の@}は区切りとみなさない。閉じ忘れ・空埋込・CASTextブロックは未変更でエラー通知。CAS型の再変換は拒否。変換後は翻訳を更新必要とする。
- 検証: test_question_text_conversion.cjsで例文、既存数式環境、複数式、引用符／コメント、異常入力、型変更・二重変換・他言語不変を確認。variant_parameters／translation_cas、JS構文・差分検査成功。実STACK APIにa=-1/4を与え、元のCASTextと生成式で文章・負の分数・プレースホルダーの一致、数式環境内の二重ラップなしを確認。ブラウザのボタン・説明表示は未確認。

- ルートとapp/mcq-webapp/templatesの001.MCQ-rb.xml／001.MCQ-cb.xml（計4ファイル）のfeedbackvariables参照をmcq_template_fvar.txtから.macへ変更。prtcorrect／prtpartiallycorrect／prtincorrectは既存ja/enを保持しfr/it/de/pt/zh/ko/ru/svを追加、全10言語のmultilang spanに統一。読み込みURLとapp.jsのキャッシュ番号を更新。
- 検証: Python XML解析で4雛形の構文、各メッセージ10言語・重複なし、ルート／アプリコピーの完全一致、.mac参照先の存在を確認。variant_parametersの既存XML生成／CSV往復テスト、JS構文・差分検査成功。実STACK APIの各言語採点表示は未確認。

- CSV・XML・include保存の通知を「ファイル名 のダウンロードを開始しました。保存状況はブラウザで確認してください」へ変更。ブラウザへ保存要求を渡した時点で完了と断定しない。実際の保存処理は変更なし。日英対応・JSキャッシュ更新。JS構文／差分検査成功、ブラウザ実機確認は未実施。

- 負の分数の行列表示を実STACK API（stackmaxima 2026062900／stackapi 2026062900-2）で比較。matrix([-1/4,-2/3],[1/4,2/3])についてtex1のみ負の分数に余分なleft/right括弧が付き、直接CASText・stack_disp(m,"i")・stack_disp(unary_minus_sort(m),"i")・castext("{@m@}")では付かない。複数行列＋文字列を1つの数式環境に連結する場合も、tex1をstack_disp(m,"")に替えてAPIで成功。
- APIの比較入力／生の結果をscripts/tests/fixtures/negative_fraction_display_{request,result}.jsonへ保存。既存001/GaussElimInverseElemMatProd-A.txtは未変更。文字列選択肢にはstack_dispを提案（castextオブジェクトは単純なsconcat文字列置換用ではない）。公式資料はSTACK DocsのAuthoring/Inputs/Multiple_choice_inputおよびAuthoring/CASText。

- プレビュー言語選択を地球SVG＋右横のselectへ変更し、inline-flexで一体の横並びにした。日英のaria-labelとホバー説明を保持。JS/CSSキャッシュ更新。JS構文・差分検査成功。配置のみの変更でブラウザ確認は未実施。

- プレビュー「解説を表示」の右へ言語selectを追加。activeLangsの言語名＋コードを表示、基本言語から開始。変更時はsnapshot.langを更新して同じseedで再生成、以前の回答／結果を破棄。処理中は言語selectを無効化。保存用XMLや編集基本言語は変更しない。既存server.pyがrender／gradeへ渡すlangを使用し、問題変数へ手書き代入は挿入しない。
- 検証: `node scripts/tests/test_preview_ui.cjs` でen／ptが表示・採点の両要求へ入りseed保持されることを追加、既存の入力・フィードバック・プロキシ経路検証も成功。JS構文・差分検査成功。実STACK APIでの言語別表示およびブラウザ操作は未確認。

- 選択肢パターン番号を60pxのselectへ変更。正解1〜5、不正解1〜9、一対モードは共通1〜5。内部CSV/XMLのゼロ埋め番号は維持。追加は各側の空き番号を再利用し上限で停止。範囲外の既存番号は保持してXML生成時に修正案内。
- 選択肢のCAS評価バッジを型selectと同じ行の左へ配置。リスト成功時はlength:件数のみ（複数式は合計）、評価値の詳細はtitleに保持。評価中／失敗／未評価の案内も同じ行。パターン列幅も縮小。
- 検証: variant_parametersでselect範囲、追加上限、空き番号再利用、範囲外XML生成拒否、length表示を追加して成功。既存CSV/XML往復・pair_swapテスト、JS構文・差分検査成功。今回の実ブラウザの配置確認は未実施。

- パラメータがコメントのみでも終端セミコロンを追加する問題を修正。空欄・コメントのみは追加せず、未終端の式だけ末尾へ補う。cleanParameterStatementsで独立した空のトップレベル文（`;`／`$`）を除去し、CSV・XMLメタデータ・旧include読込、保存・評価コード生成へ適用。コメント、文字列内の記号、実際の文を終端する別行の`;`は保持する。
- 検証: `node scripts/tests/test_variant_parameters.cjs` で空欄／空文／コメントのみ／ネストコメント／終端済み・未終端の代入／文字列内の記号／別行の必要な終端を確認。既存XML・CSV往復も成功。JS構文・差分検査成功。今回のブラウザ・実Maxima確認は未実施。

- 「クリア後も %_rk:2; だけ残る」の原因はparameters textareaのplaceholderだった。値は空でも同じコード例が表示されていたため、placeholderを削除。例は「？」の説明内だけに残す。以前の実ブラウザ検証はvalueの空文字だけを確認し、placeholder表示を見落としていた。HTMLにplaceholderがないことを回帰テストへ追加し、variant_parameters／差分検査成功。

- 全入力クリアの途中でsetModeがXML生成を呼び、空の選択肢のエラー通知を出していた。初期化時は生成を抑制。空データのupdateOutputもエラーにせず入力案内とし、完了通知を表示。「命題パターンがありません」を「選択肢がありません。選択肢を追加してください」へ変更。
- 検証: variant_parametersの回帰テストへ途中生成禁止と実updateOutputによる空状態の確認を追加、成功。JS構文／差分検査成功。実ブラウザで初期画面に `%_rk:2;` を入力後、全入力クリアを押し、parameters・questionJaが空、statusLine・通知が「すべての問題入力をクリアしました」となることをDOMで確認。以前のテストはupdateOutputを代替していたため途中のエラー通知を検出できなかった。

- 同名の「クリア」が2つ残っていたため、選択肢のみを消す旧ボタンを撤去。表示設定左の「全入力クリア」に一本化（日英対応・キャッシュ更新）。パラメータを含む全入力消去の既存テストとJS構文／差分検査成功。利用者がどちらのボタンを押したかは未確認。

- CSV／XML読込時の評価結果・ログ・送信コード・翻訳依頼のクリアを共通化。評価リクエストの世代番号で、読込／クリア後に完了した古い応答を無視する。XMLのinclude読込後の新規自動評価は維持。
- CSVで省略した設定は前の問題から継承せず初期化し、パラメータ未指定は空欄。明示したparameters／require_pairs等は復元。正解・不正解一対は初期表示・クリア・CSV未指定時にfalse。古いXMLメタデータの既存互換性は維持。
- 表示設定の左に全問題入力の「クリア」を追加（確認でキャンセル可）。表示幅・UI言語・接続先は保持。「読込」に短縮しメニュー幅を縮小。UI言語selectの横へ地球SVGアイコンを追加。日英文言／キャッシュ更新。
- 検証: `node scripts/tests/test_variant_parameters.cjs` でCSV／XMLの残留状態消去、明示設定の保持、クリア／キャンセル、遅延評価応答の無視を追加。既存のfile_ui／pair_swapテスト、JS構文／差分検査成功。実ブラウザの初期画面でクリアの位置・一対オフ・読込メニュー構成を確認。クリック操作は自動化ツールのタイムアウトで完了確認できず、クリアの実操作と実Maximaによる評価は未確認。

- ファイル操作をCSV／XMLの「見本・読み込み・表示・保存」へ統合。縦XMLタブとXML表示設定を撤去し、表示は読取専用ダイアログ＋コピー。include保存は問題変数見出しへ移動。表示言語は日本語／Englishのselectへ変更。
- 問題変数コピーは欄内の原文をそのままコピーし、生成処理のエラーから独立。Clipboard API→execCommand→手動コピー用の選択済みダイアログでフォールバック。成功／失敗の通知を追加。コピー済みと断定するのはAPI成功時またはexecCommand=trueのみ。
- `file-ui.js` を追加。幅はlocalStorageへ保存、読込フォルダはshowOpenFilePickerのCSV／XML別idでブラウザに記憶させる。非対応環境は標準file inputへ戻す（フォルダ記憶はブラウザ／OS依存）。
- 見本API `/api/repository/samples` はCSV（samples.jaとsample.csv）とXML（001／samplesのMCQ）を一覧・読込。公開見本ディレクトリのファイルだけ許可し、任意パス・シンボリックリンクを除外。静的公開向けにsamples-index.jsonを同梱（見本追加時は更新）。API呼出は既存webappUrlでサブパスを維持。
- 検証: `node scripts/tests/test_file_ui.cjs` でコピー内容の完全一致、API拒否時の代替コピー、手動選択、空欄、幅復元を検証。Python23件（見本一覧／読込制限を含む）、既存のパラメータ／CSV・XML往復、プレビュー、翻訳、入れ替えNodeテスト、JS構文／差分検査成功。
- 実ブラウザ: 問題変数・CSV・XMLのコピー成功通知、CSV／XML表示、CSV61件・XML56件の見本一覧、NUR01読込、001のrank2 XML読込、日英切替、幅648／660を新しいタブで復元、旧XMLボタン／設定の不存在を確認。rank2の自動CAS評価は既知のDocker参照エラーで失敗し、今回のUI変更ではDocker設定を変更していない。実際のOSフォルダ再選択と静的公開版の見本取得は未確認。

- 選択肢数・正解選択肢数を各60px幅へ縮小し、ラベル／数値入力／ランダム正解数チェック／候補入力を同じ横並びの行へまとめた。候補欄の表示条件は維持。狭い領域では折り返す。CSSキャッシュ更新、差分検査成功。表示のみの変更、ブラウザ確認は未実施。

- 形式と採点方式を同じ行へ移動し、採点方式ラベルとドロップダウンも横並びにした。Checkboxのみ表示／有効化し、Radioの生成コードはscmethod=1へ固定。Checkboxの選択値は保持。狭い領域では折り返す。JS/CSSキャッシュを更新。`node scripts/tests/test_variant_parameters.cjs` で表示／無効化、Radio固定、Checkboxの復元を検証。JS構文・差分検査成功。今回のブラウザ検証は未実施。

- 採点方式欄のホバー／選択欄へのキーボードフォーカスで4方式の簡単な説明、負のscが最終得点0になること、noideaの0点を表示するツールチップを追加。既存の説明CSSを再利用し日英対応。翻訳JS構文と差分検査成功。ブラウザ実機確認は未実施。

- 特殊選択肢チェック2つを左、採点方式を右の160px幅にまとめた。狭い領域では折り返す。CSSキャッシュを更新。表示のみの変更。差分検査成功、ブラウザ実機確認は未実施。

- 特殊選択肢「選択肢に正解はない」「わからない」のチェックを形式直下へ追加（既定false）。採点方式1 Jaccard／2 MTF／3 φ係数／4 CFGの選択を追加（既定1）。XML・CSV・旧XMLフラグ読込に対応。設定はpre読込後、主問題変数／include前へ出力。「正解なし」の真偽は設定した正解数が0かで決定する。旧XMLの任意パラメータは維持。
- ATCM 2022論文 §2.4の式に従い、preに `%__mcq_scmethod:1;`、fvarのscへ分岐を追加。φ係数の分母0は0、「わからない」は0、通常の正解0件は完全正答のみ1。既存の特殊選択肢による0点制約／PRT分岐は維持。生成XMLでは特殊選択肢の文言を%_STACK_LANGで選び直し、noideaフィードバックの欠落した%も補う。
- `make mcq_template_pre.mac mcq_template_fvar.mac` で生成。fvar.macは元の末尾改行なしを維持するため生成後に末尾だけ整えた。旧macとの差分がscmethod既定値1行とsc計算ブロックだけであることを、差分の逆置換による元ファイルとの完全一致で検証。
- 検証: `python3 scripts/tests/check_mcq_scoring.py` で実Maximaによる全fvarの740ケース成功（4方式、負点、分母0、部分点無効、noidea、正解0）。`node scripts/tests/test_variant_parameters.cjs` で新設定のXML/CSV往復・旧設定既定値・旧includeフラグ復元を確認。既存の候補数・XML読込・翻訳・入れ替えNodeテスト、Python20件、JS構文、差分チェック成功。
- 実ブラウザ／STACK API: 日英UI、特殊選択肢の日本語表示、CFG誤答のsc=-1、noideaの0%と説明、φ方式で正解0件の「正解なし」100%を確認。重要な制約: このSTACK APIはsc=-1でも最終得点0%を返した。負の計算値は保持・表示されるが、Moodle成績へ負点を記録する機能は今回のテンプレート変更だけでは実現しない。READMEにも明記。STACK/Moodle本体は変更していない。

- 選択肢側の「選択肢は言語に依存しない」も「言語に依存しない」へ短縮。既存の共通翻訳を利用し、JSキャッシュ番号を更新。動作変更なし。JS構文・差分検査成功。

- フィードバックのチェックを「正解・不正解別」「言語に依存しない」へ短縮し、titleに用途説明を追加。日英対応。
- 入れ替えはC/W表示の反転から内容の交換へ変更。等しい候補行数ではC/Wの位置を保持し、全言語・型・フィードバックを交換。非対称の行数では各側の候補群を交換し、件数に合わせて表示。評価キャッシュは従来どおり破棄。
- 検証: `node scripts/tests/test_pair_swap.cjs` で個別・全体、非対称群の内容保持、等しい行数での位置維持、2回操作の復元を確認。JS構文と差分検査成功。今回のブラウザ検証は未実施。

- 正解・不正解列のフォントを12pxへ縮小。列の最小幅104px、選択欄の最小幅88pxと矢印用余白を確保し、ラベルが狭い欄で切れないよう調整。CSSキャッシュ番号を更新。`git diff --check` 成功。ブラウザ実機確認は未実施。

- 入れ替えボタンを「正↔不」「全体：正↔不」へ短縮。titleとaria-labelに操作説明を設定し、日英翻訳・README・キャッシュ番号を更新。処理は変更なし。JS構文検査と差分チェック成功、今回のブラウザ確認は未実施。

- 評価ログの前に原因推定を追加。EOF構文エラーで送信コード末尾の終了記号不足、引用符／括弧／コメントの閉じ忘れを保守的に検出し、評価コードの行と抜粋を表示。入力の自動修正はしない。include先など原因不明時は一般的な確認案内のみ。変数評価成功後のCAS式エラーに問題変数の行を誤って割り当てない。
- QVARS区間から内部マーカーを除いた出力を通常表示し、完全なログは折り畳み「Maximaの生ログ」に保持。日英UIとキャッシュ番号を更新。
- 検証: `node scripts/tests/test_pair_swap.cjs` で提示された形式のEOFログ、終了記号不足、閉じ忘れ、文字列／ネストしたコメント内の括弧無視、includeの位置非断定、ログの詳細保持を確認。JS構文検査と `git diff --check` 成功。今回の推定表示はブラウザおよび実Maximaでは未検証。

- 正解・不正解一対モードにパターン別／全体の入れ替えボタンを追加。各候補行のC/Wを反転し、全言語の選択肢・フィードバック・型・CASリスト属性を保持する。共通フィードバックは維持、2回で復元。候補数が非対称でも損失なし。評価中は入れ替えを止め、入れ替え後はCAS評価キャッシュをクリアする。
- 評価失敗時はMaximaログを自動展開し、送信コードのスナップショットを行番号付きで表示。サーバーは問題変数失敗だけでなく個別CAS式の失敗でもログを返す。後続出力に押し出されて最初のエラーが消えないよう、問題変数開始位置から最大32,000文字を保持。行番号を出さないMaximaエラーの自動位置特定は未対応。
- 検証: `node scripts/tests/test_pair_swap.cjs`、候補数・パラメータ・翻訳の既存Nodeテスト、`PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -v`（20件）、JS構文検査、`git diff --check` 成功。ブラウザで個別／全体操作、日英ボタン、評価失敗ログ・送信コードを確認。実環境のDockerでは評価ファイルがコンテナから見つからず、式内のゼロ除算まで実行できなかった。式失敗ログは模擬テストで確認。既存Dockerサービスの設定は変更していない。

- 編集画面の「真・偽」を「正解・不正解」へ変更。選択欄、見出し、ペア設定、フィードバック説明、関連READMEを統一し、英語もCorrect/Incorrectに変更。C/Wの保存値と旧CSVの真・偽入力の認識は維持。JSのキャッシュ番号を更新。
- 検証: `node --check app/mcq-webapp/app.js`、`node --check app/mcq-webapp/i18n.js`、`git diff --check` 成功。表示文言のみの変更で、ブラウザ実機確認は未実施。

- 翻訳返答のCAS式で内側の引用符が未エスケープになり、JSON解析に失敗する報告あり。翻訳依頼へJSONの引用符・バックスラッシュ・改行のエスケープ、コードブロックでの返答、プレースホルダーのアンダースコア保持を明示。JSON.stringifyで生成した有効なCAS式のJSON例を追加。
- 検証: `node scripts/tests/test_translation_cas.cjs` で依頼文内のCAS式JSON例をJSON.parseし、元の式と一致することを確認。既存のCAS翻訳／型保持テスト・JS構文・差分検査も成功。外部ChatGPTが必ず有効なJSONを返すことを保証する変更ではなく、不正なJSONを自動修復する処理は追加していない。

- 多言語展開のCAS対応を修正。CAS式内に日本語文章があっても依頼JSONではnullにしていたうえ、依頼作成時に既存の他言語CAS式を基本言語で上書きしていた。言語依存のCAS式を全文翻訳対象とし、式内の文章だけを訳す指示を追加。言語非依存の項目だけを複製する。返答反映では基本言語の型とCASリスト属性を保持。
- 翻訳元question_text／rowsとtranslations内の訳文の区別を依頼文・READMEへ明記。返答形式の例は固定enから実際の展開先言語キーへ変更。
- 検証: `node scripts/tests/test_translation_cas.cjs` でptのCAS問題文・CASリスト・CASフィードバック、既存en非上書き、n/a除外、通常文字列JSON互換を確認。既存のパラメータ・候補数・XML読込テスト、JS構文と差分検査も成功。ChatGPTが生成した実返答とブラウザでの往復は未確認。利用者の「全て日本語」が依頼JSON・返答・反映後のどの段階かは確認待ち。

- パラメータ見出し右端へ「？」を追加。問題文と同じホバー／フォーカス用ツールチップを再利用。共通stack_includeでの用途、rank指定例、実行順、未設定時のみ既定値を入れること、個別XMLへの保存を日英で説明。常設の実行順メモはツールチップへ移動。
- 説明追加の検証: 実ブラウザで初期非表示→ボタンのフォーカスによる表示、日本語4段落と英語切替を確認。翻訳JS構文と差分検査成功。処理ロジックは変更していない。

- 左右の初期幅を固定390pxから4:6へ変更。ウィンドウの幅に追従し、ドラッグ／スライダーで手動調整した後はその幅を優先する。狭い画面の縦並びは維持。JS/CSSのキャッシュ番号を更新。
- 幅変更の検証: 実ブラウザで左492px・右738px（4:6）、境界線ドラッグ後に615px・615px（5:5）を確認。JS構文・差分チェック成功。表示のみの変更で、問題生成・採点処理は変更していない。

- プレビューのサブパス修正: 新機能だけ `fetch("/api/stack/...")` でサイト直下へ送っていたため、Moodle配下の公開構成でHTMLの404等をJSONとして解析していた。既存の `webappUrl()` を使用し、描画・採点とも公開パスを保持するよう修正。HTML応答はHTTP状態と再起動／ログイン確認の案内を表示する。プレビューJSのキャッシュ番号も更新。
- この修正の検証: `node scripts/tests/test_preview_ui.cjs` でサイト直下・`/mcq-webapp/`・`/moodle/mcq-webapp/` の描画／採点URL、HTML 404・ログインへの転送・既存JSONエラーを模擬応答で確認。JS構文と差分検査成功。利用者の実サーバーでの再確認は未実施。

- プレビュー追加: 上部ボタンから独立したダイアログを開く。`preview.js` は明示操作時だけAPI／数式表示を利用し、編集・保存のイベントを置き換えない。Radio/Checkbox回答、得点、PRTフィードバック、全般的解説、乱数の種の切替に対応。日英UI対応。
- `previewQuestionSnapshot()` は保存用XML生成後のコピーに、パラメータ→編集中のinclude本体を組み込む。プレビュー専用サーバー処理はローカルの共通includeを展開し、指定seedのdeployedseedを補う。描画後の展開済みXMLをクライアントへ返し、採点・別seedの表示にも同じコピーを使う。CSV・保存XML・共有ファイルには影響しない。
- `/api/stack/preview` と `/api/stack/grade` を追加。接続先制限は既存APIと共通。includeのリポジトリ外参照／非公開ファイル／循環を拒否。描画・採点用JSONのみ最大4 MiB（展開済みXML往復用）、既存APIは512 KiBを維持。画像はサーバー経由でdata URLにして返す。
- 問題HTMLはスクリプト無効のsandbox iframeへ表示。MathJax 3.2.2のSVG版とApache 2.0ライセンスを同梱し、外部CDNは不要。JSXGraph等の対話型iframeは未対応として明示エラー。Moodleテーマとの見た目の完全一致は対象外。
- プレビュー検証: Python単体17件、Nodeの既存XML・候補数・パラメータ／保存XML非変更・プレビュー回答／プレースホルダーの回帰テストを実施。実APIで天体Radioとrank 0/1/2のCheckboxをseed 1/2で描画し、8通りすべて模範解答100%を確認。展開済みコピーでの採点も確認。
- 実ブラウザ: 日英UI、Radio正答100%／誤答0%と解説、既存rank 2 XMLのCAS評価→行列の数式表示→Checkbox満点、パラメータだけrank 1へ変更→再評価→問題文／選択肢の反映、seed入力直後の採点無効化、回答変更時の得点／解説消去、API接続先エラー後も生成XMLと保存操作が利用可能なことを確認。静的プロット画像、対話型図、Ubuntu実機での確認は未実施。

- ルートREADMEを日英とも一般利用者向けに再構成。AI翻訳プロンプトと個別変数名への注意、未確定の公開・一括変換予定を削除。導入・サンプル・問題作成・多言語対応・管理者向けガイド・開発参加への導線を整理し、翻訳時のコード保持ルールはAGENTS.mdへ移動。
- README整理の検証: 日英の内容対応、相対リンクの参照先、Markdownコードブロックの対応、差分チェックを確認。文書のみの変更のためアプリのテストは再実行していない。

- パラメータ欄: 問題文の上へ追加。既存XMLのメイン `stack_include` 前の任意の設定・コメントを復元する。XML側の選択肢数・正解数をinclude先の既定値より優先して画面に設定し、それ以外をパラメータへ分離。対応できない選択肢設定式は黙って破棄せずエラーにする。
- 実行・出力順は「画面の選択肢設定 → パラメータ → 問題変数本体／stack_include」。共有include出力に個別パラメータを埋め込まない。既存includeの既定値もvariant設定で上書きしない。
- XMLメタデータの `parameters` とCSVの `config,parameters` で再編集可能。旧データは空欄扱い。ローカル評価とCAS検証用コピーにも先行設定を適用する。
- 正解数候補の重複は抽選の重みとして保持する（`rand([2, 3, 4, 4])` を重複排除しない）。

- 初期文言: タイトル例は `MCQ_sampleXYZ`。初期問題・同梱CSV・天体XMLは「次の恒星・惑星・衛星に関する主張について正しいものを __SELTYPE__。」を使用し、英語も語順を合わせる。固定真偽モードのCSV見本は方程式の解に関する文言を使用。「？」とREADMEに `__SELTYPE__`（選択動作）と `__SELPROMPT__`（指示文全体）の違い、誤り・rankを条件にする例を記載。既存60問などが使う `__SELPROMPT__` の置換仕様は維持。
- 文言変更の検証: JS構文検査・既存XML読込の回帰テスト・差分チェックが成功。ブラウザでの確認は今回未実施。

- 候補数の修正: `updateOptionLimit` が未評価の各CASリストを1件と数え、読込済みの選択肢数を2などへ自動変更していた。未評価／再評価待ち／評価失敗のリストがある間は入力上限を未確定とし、評価後は実際の合計を上限に設定。入力値は自動変更せず、候補不足は生成時に検証する。
- XML読込時は前の問題のCAS評価結果をクリアし、行番号が同じ別問題の評価結果を候補数へ流用しない。

- Ubuntuで更新後もCASリスト表示にならないとの報告。XML名・画面URL・コミット番号は未確認で、利用者環境の原因は未確定。前回のJS/CSS/翻訳更新でキャッシュ用URLの番号が据え置きだったため更新し、ローカルサーバーのHTML/JS/CSS応答へ `Cache-Control: no-cache, must-revalidate` を追加。
- 実ブラウザで `001/001.GaussElimElemMatOp-A-rb.xml` をファイル選択から読み込み、ローカルinclude経由で `ListAL1`・`ListBL1`・`ListBL2` がすべて「CASリスト式」と表示されることを確認。検証環境のMaxima評価は失敗しており、評価成功までは確認していない。

- 既存XML読込: 再編集用メタデータのないXMLの `%__CoptL1`／`%__Copt1L` などと対応するW候補は、代入された候補リスト全体を1行の `cas_list` として復元。リスト要素を個別の `cas` に分解せず、`map(...)` 内の角括弧や添字を代入式本体と誤認しない。多言語の各候補リスト・フィードバック、および旧ランダム化XMLのパターン分割を維持する。メタデータ付きXMLは従来どおり保存済みの型を優先。

- サンプル統合: 旧 `samples/SampleNurse001.csv`〜`SampleNurse010.csv` はNUR各問と問題ID以外が同一であることを確認し、重複を解消。旧 `samples/applied-ja` のCSV・README・スクリプトを `samples.ja` へ移動。XMLサンプルは `samples` に残す。
- 看護学10問は `samples.ja/NUR*.csv` を正本として直接編集する。生成スクリプトは他5分野50問を再生成し、看護学を上書きしない。

- `65c266b`: 問題編集画面のレイアウト改善、表示言語・基本言語・展開先言語の保存。
- `d94cc56`: 問題文を「選択肢設定」の下、「選択肢データ」の上へ移動。
- 問題文見出し右端の「？」に、ホバーまたはキーボードフォーカスで説明を表示。常設の説明で画面の場所を取らない方針。
- 説明には `__SELPROMPT__` の自動挿入、Radio形式で複数正解があり得る場合の指示文全文、プレースホルダーを使わず自分で指示文を書けることを含める。日本語・英語のUIに対応。
- macOSではsetup/start/restart/Finderランチャーからの起動時、Dockerへ接続できなければインストール済みDocker Desktopを起動して最大120秒待機する。接続済みなら再起動しない。`make check` はDockerの自動起動を行わない。
- CSV schema v2、旧CSVの読込、パターンごとの共通／真偽別フィードバック混在などの既存機能を維持する。

## 主なファイル

| ファイル | 役割 |
| --- | --- |
| `app/mcq-webapp/index.html` | 画面構造 |
| `app/mcq-webapp/styles.css` | レイアウト・説明ポップアップ |
| `app/mcq-webapp/app.js` | 編集・CSV/XML処理 |
| `app/mcq-webapp/i18n.js` | UI翻訳 |
| `app/mcq-webapp/server.py` | ローカルサーバー・CAS連携 |
| `scripts/mcq-webapp.py` | セットアップ・サービス管理・Docker起動 |
| `scripts/tests/test_docker_startup.py` | Docker起動の単体テスト |

## 再開と検証

プレビュー機能の検証（実API確認は起動中のWebAppとSTACK APIが必要）:

```sh
node scripts/tests/test_preview_ui.cjs
node scripts/tests/test_variant_parameters.cjs
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -v
python3 scripts/tests/check_stack_preview_integration.py --url http://127.0.0.1:4174
```

実API確認時は既存サービスを変更せず、`python3 app/mcq-webapp/server.py --port 4174` で検証用サーバーを別に起動した。通常の4173を使う場合は検証コマンドの `--url` を省略できる。統合検証にはNode.jsが必要で、生成した一時XMLは終了時に削除される。

パラメータ機能の検証:

- `node scripts/tests/test_variant_parameters.cjs` 成功。実際のrank 0/1/2 XMLを用いて読込、生成XMLの出力順、メタデータとCSV往復、評価コードの順序、重み付き正解数、共有／新規includeへ個別rank値を埋め込まないこと、旧メタデータを検証。
- 候補数・旧XMLのNode回帰テスト、Python単体テスト10件、JS構文検査、差分チェックが成功。
- 実ブラウザで問題文上のパラメータ欄、入力のXML反映順、英語表示を確認。実Maximaでrank別の数値結果が一致することまでは今回確認していない。

リポジトリのルートで状態とブランチを確認する。未コミット変更や分岐がある場合は内容を保護し、強制的に上書きしない。

```sh
git status --short --branch
git log -5 --oneline
```

初回は `make setup`、設定済みなら `make start`。既定の画面URLは `http://127.0.0.1:4173/`。`make check setup` とまとめるとcheck失敗でsetupが実行されないため、セットアップは単独で実行する。

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -v
git diff --check
```

- `d94cc56` の検証では単体テスト8件と差分チェックが成功。
- 単体テストは外部処理を模擬して、接続済み・起動待ち・起動失敗・時間切れ・未導入・OSによる分岐・診断時の非起動を確認。実際のDocker Desktop起動を直接テストするものではない。
- 利用者によるMacでのセットアップ・WebApp起動は成功。ただし、停止状態からのDocker自動起動が実際に通ったかは個別には未確認。
- 説明ポップアップのブラウザによる詳細な表示検証は未完了。次のUI確認時に、ホバー／フォーカスでの表示、非操作時の非表示、日英切替、狭い画面での収まり、問題文の編集とXML生成を確認する。

候補数の修正時の検証:

- `node scripts/tests/test_choice_capacity.cjs` 成功。選択肢数6が未評価時にも維持され、正解4件・誤答13件の評価後は合計上限17、正解数候補0〜4で固定真偽モードの生成が通ることを確認。正解5件や誤答不足、実際の出題選択肢数を超える正解数は引き続き拒否する。再評価待ちでも入力値を維持。
- 既存XMLのNode回帰テスト、JS構文検査、差分チェックが成功。今回の修正はブラウザでは未検証。

キャッシュ対策時の検証:

- `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -v` で10件成功（アセット再検証・APIヘッダー維持を含む）。既存XMLのNode回帰テストと `git diff --check` も成功。

既存XMLの候補型修正時の検証:

- `node scripts/tests/test_legacy_xml_import.cjs` 成功。製品の読込ヘルパーを使い、リスト直接代入・単一要素・空リスト・リスト変数・map式・添字・多言語・フィードバック・旧ランダム化XMLを確認。`001/*.txt` の実データ176代入について式全体の保持とCSV型 `cas_list` を検証。
- `node --check app/mcq-webapp/app.js` と `git diff --check` 成功。
- ブラウザでのXML読込から実際のCAS評価までの一連の検証は今回未実施。

サンプル統合時の検証:

- `python3 app/mcq-webapp/samples.ja/validate_samples.py` で60問の構造・BOM・ID・真偽ペアなどを検証。
- `python3 app/mcq-webapp/samples.ja/generate_samples.py` 実行前後で全60CSVの内容が不変であることを確認。
- 移動前の60CSVとのバイト一致、旧看護10件との問題ID以外の一致、差分チェックを確認。ブラウザでのCSV読込は今回未実施。

## 複数Mac・共同開発の運用

- 開発用cloneはNextcloudなどの同期フォルダ外に置く。Nextcloudはバックアップ用とする。
- Mac切替前に変更とこのメモをコミットしてpushし、移動先では編集前に取得する。同じ変更を複数Macで同時に進めない。
- Codexには移動先のcloneを開かせ、この文書を読むよう依頼する。Gitでは会話履歴や未追跡ファイルは移動しない。
- 各Macで環境をセットアップする。ローカル設定、生成キャッシュ、認証情報は共有しない。
- 旧同期フォルダに独自コミット・未コミット変更・未追跡の問題データが残っている。必要なデータの選別移行は未完了。旧フォルダ全体や `.git` を最新版へ上書きせず、必要になった時に所有者と確認して比較・移行する。

## 更新時に残す情報

実装内容、設計上の決定、関連コミット、実施した検証と結果、未確認事項、次の作業を簡潔に更新する。完了した課題は未完了一覧から外し、過去の状態を現在の事実として残さない。公開文書のため、個人の絶対パス、認証情報、非公開の問題・個人情報は記載しない。

## MCQ CLI batch conversion and XML merge (2026-10-27)

- scripts/mcq_csv2xml.py supports multiple inputs and --output-dir / --outdir, preserving single-input usage. Preflight all conversions and reject colliding output names before writing.
- scripts/moodle_xml_merge.py creates a single Moodle XML with --category, replacing category markers while retaining question bytes, comments, order and duplicates. No Moodle-side scripts are required. Existing outputs require --force; inputs cannot be overwritten.
- Regression checks: node scripts/tests/test_csv_cli.cjs and python3 scripts/tests/test_xml_merge.py (3 tests) passed on the isolated main-based release. Actual Moodle import/grading of merged output has not been verified. See scripts/README.batch.md for browser import instructions.

## PRT Template WebApp release candidate (2026-10-26)

- Added app/prt-template-webapp (4175), app/stack-edit-webapp (4176), and scripts/local_apps.py. make start/restart now starts these apps with MCQ (4173). make status reports all three.
- PRT node editing supports Validation/correctness, Tree/Chain, weights, skill IDs, multilingual CASText, and one-question CSV/XML read/save/overwrite. Original XML bytes are retained. Old stack-editor command remains an alias. Qbank source handoffs were added to MCQ; the qbank manager requires its corresponding update separately.
- 日本語: GitHub mainにはPRTが未反映だったためgit pull/make restartでも4175は起動しなかった。今回PRTと起動処理のみを候補ブランチへまとめ、無関係な練習サイト作業は含めない。元XML・全版保持の管理側変更はmoodle-qbank側で別途必要。
- Validation: PRT Python14 tests plus Python/JS syntax checks; lifecycle3 and MCQ handoff2 tests; browser file menus/round trips and qbank handoffs previously passed. No real AI provider request. Current candidate Moodle import/grading and Mac local startup remain unverified. Earlier Moodle results do not verify this candidate.

## MCQ-style page editor (2026-10-26)

- Replaced the floating editor with an inline page, hover/focus help, one-line mode choice and compact input rows (matrix/varmatrix/algebraic/numerical, size, allowempty/hideanswer). Internal node counts and tests are generated rather than displayed. Legacy custom tests remain unchanged in basic editing.
- Library selection is exported separately from editable source; multilang_library is mandatory and bundle/split linear-algebra modules are mutually exclusive. Question prose has a dedicated base-language CASText editor and shared language checkboxes. Export generates qtext/message definitions, selected language headers and input/validation tags from short answer placeholders.
- Validation/check function samples are inserted into question variables. The feedback-variable program is editable and preserves answer bindings/custom source. Missing translations block XML export with a reason while CSV can retain unfinished work. Original XML bytes and unselected translations remain saved.
- 日本語: MCQに合わせページ内編集へ変更。説明は?、解答欄は1行、ライブラリーと言語は選択式。問題文とノードのメッセージを同じ翻訳処理で扱い、内部式と件数は生成側へ移した。
- Validation: PRT20 Python tests plus Python/JS syntax checks, qbank63 Python/6 JS tests, and Chromium at 1440/760px: inline layout, library dedup, checkboxes, short tags, CASText/language header, CSV round trip and question+feedback manual translations pass with zero page errors. AI provider calls and actual Moodle import/grading of this candidate are not verified. The qbank codec update remains in its separate repository.

## mainへのPRT統合（2026-10-27）

- main df16b498とPR #3の4e545304を統合。README日英とHANDOFFの追記競合を双方保持で解消し、CSV一括変換/カテゴリ付きXML結合はそのまま維持。無関係な練習サイト作業やローカル未追跡データは含めない。
- make setupもscripts/local_apps.py経由に統一。通常のmain cloneからsetup/start/restartでMCQ4173・PRT4175・汎用STACK Edit4176を起動する。stop/statusも共通。setupオプションの転送とrestartの停止順を回帰試験へ追加。
- 隔離した実Git cloneでPRT20 Python件、起動管理5件、MCQ handoff2件、XML結合3件、MCQ CSV CLI/スキーマ3/library includes/editor metadata/preview/pattern編集のJS試験成功。Python/JS構文とdiff --check成功。CSV一括変換とXML結合のソースはmainから不変。
- 3つの実HTTPアプリを空きポートで同時起動しHTTP200。ChromiumでMCQ/汎用編集の表示・pageerror0、PRTのページ編集/入力1行/ライブラリー重複排除/言語/CSV往復/手動翻訳/狭幅表示が成功。管理対象のPRT/汎用プロセスを専用起動管理で起動。試験終了後にそのプロセスを停止する。
- make setup/restartの経路は単体試験とmake -nで確認。NASではDockerによるSTACK API起動、Mac起動、実CAS・AI呼出し・今回XMLの実Moodle取込/採点は未実施。アプリ統合の確認とこれらの実機確認を混同しない。qbank側codec更新は別リポジトリで必要。

## PRT初期フォームと失効セッション（2026-10-28）

- 初期化時に失効したsession URLを開くとフォームがhiddenのまま停止する経路を修正。新しい単独セッションをURL/タブに明示し、その失効時は新規サンプルへ復帰。旧URLや問題バンク由来の不明/失効sessionは黙って置換せず、独立サンプル開始と再読込の操作を表示。初期化完了を確認するまで新規操作を無効化。
- 初期サンプルは既存の線形代数（解空間の基底・次元、matrix/varmatrixを含む3入力、4チェック）をそのまま表示し、題名も内容に合わせた。JS/CSSの版指定を追加し旧アセットのキャッシュ混在を避ける。失効APIは410とsession_expiredコードを返す。
- PRT22 Python件・起動管理5件・CSV CLI/結合3件が成功。実Chromiumで新規の入力/問題文/問題変数/4チェック、英語、単独session失効回復、問題バンク由来sessionの明示的再開始、通信失敗後の再試行、既存の問題バンク内容の保持を確認、pageerror0。従来のcompact編集/CSV往復/翻訳/狭幅試験も成功。Mac実機・実Moodle/CAS採点は今回未確認。

## PRTコンパクトUI・スキル分類（2026-10-28）

- タイトル重複を解消し、空の問題名（placeholder）とTree/Chainを横並びにした。ヘッダーにCSV/XMLドロップダウン・作業ZIP・プレビュー・適用を固定し、画面言語は右端へ。作業ZIPの読込もメニューから可能。日英を同時更新。
- 解答変数のタイプ等の高さを揃え、正解例の括弧書きを廃止。多言語設定は末尾へ。ノードはスキルID・配点・↑↓・+↑/+↓を1行にまとめ、メッセージは画面言語と選択した翻訳だけを1行高さで表示。非表示翻訳と既存IDを保持。チェック関数の結果リストとノード順の対応は利用者が調整する。
- 独自のスキル分類案30件をweb/skills.jsonに追加。KIT数学ナビゲーションの分野構成を参考とし、公式IDではないことを画面・READMEに明記。LA/CL/ST/OD+6桁のIDを検索・選択・登録するダイアログを実装。追加はブラウザー内保存、JSONで共有。既存IDの再定義を拒否し、一括読込は衝突検査後に保存。削除なし、分類データのHTML実行なし。中央共有DBや自動同期は未実装。
- PYTHONPATH=app/prt-template-webapp python3 -m unittest discover -s app/prt-template-webapp/tests -p 'test*.py':22件成功（CSV/原本/作業ZIP往復等）。Chromium browser_startup/compact/layout成功:初期サンプル、失効回復、既存問題保持、入力整列、ライブラリー、CSV往復・XML生成・CASText、日英切替、狭幅、ノード挿入削除、スキル登録選択・JSON共有・衝突拒否、翻訳保持、固定ヘッダー。pageerror0。Python/JS構文とgit diff --check成功。
- 変更は隔離worktreeで検証し、無関係な練習サイトや利用者データは含めない。Mac実機、実STACK API/CAS、実Moodleインポート・採点、AIプロバイダー呼出しは今回未確認。

## 添付のPRT雛形・保存UX（2026-10-28）

- 利用者が公開を指定した雛形をsamples/011.PRT_template-ch.xmlに原本バイトのまま追加し、samples/BasisDimNullSpace.csvも追加。CSVの名前だけBasisDimNullSpaceとし、原本XMLを埋め込み保持。新規作成はこのCSVを読み込む。行列生成・7解答変数・7チェック・関数ソースを保持。原本の固定フラグ関数、ans4 algebraic、feedback側8項目の配点は雛形の状態としてREADMEに明記。生成時には7チェックから配点等を設定する既存の変換を適用。
- 保存には問題名を必須とし、空なら入力欄へフォーカスと案内。CSV名は問題名.csv、XML名は011.問題名-ch.xml/treeなら-tr.xml。上書は選択済みファイルを維持。CSV export APIでも空の名前を拒否。
- 保存済みスナップショットと比較する固定幅の*を問題名の左に追加。入力・選択・ノード操作を検知し、ファイル保存時に解除。適用だけではディスク保存扱いにしない。成功通知を一つの3.5秒表示にし、重複する末尾の原本XML参照行を撤去（XMLメニューの表示と原本保存は保持）。%_Num_Nodesの自動生成の説明を日英ヘルプへ追加。初期サンプルを非同期読込するため初期化は完了を待つ。
- PRT Python23件成功。browser_startup/compact/layout/saveの4実Chromium試験成功、pageerror0:新規7入力/7チェック、失効セッション、問題バンク保持、CSV/XML往復、翻訳、スキル共有、狭幅、問題名未入力、保存名ch/tr、固定位置の変更マーク、通知消去、末尾参照削除。サンプルCSVから原本XMLの完全復元・関数ソース・7ノードXML生成を確認。実Moodle取込/採点、実CAS/AI、Mac実機は今回未確認。利用者のc-p依頼により対象変更だけmainへcommit/pushする。

## 行列解答欄のプレビュー改行（2026-10-28）

- varmatrixの解答欄はSTACKがdiv.matrix*bracketsを生成する。PRT/MCQプレビューにinline-block等の行列用CSSがなかったことに加え、取込HTMLからstyle等を除去する処理が文書全体を対象にし、プレビュー自身のhead内CSSも消していたため、解答欄が個別のブロックとして改行されていた。
- 安全化処理を取込本文の範囲に限定し、アプリ自身のCSSを保持。括弧付き行列の横並び・括弧描画・可変行列textarea用CSSを追加。PRT/MCQ双方とキャッシュ版指定を更新。取り込んだstyle/script等は引き続き削除し、sandbox/CSPを維持。利用者のCSV・問題文・XML原本は変更せずGitへ含めない。
- 実Chromiumで本番display関数を使い、STACK形式の6個の行列入力が同じ行、次段の次元入力、狭い画面での折返し、script除去をPRT/MCQ双方で確認。scripts/tests/test_preview_ui.cjsとJS構文・git diff --check成功。STACK上流styles.cssとvarmatrixのrender実装に照合。実CAS/Moodleによる今回問題の描画・採点は未確認。

## 修正版サンプルCSVとTab補完ヘルプ（2026-10-28）

- 利用者提供の修正版BasisDimNullSpace.csvをsamples/BasisDimNullSpace.csvへバイトのまま差替え。基底6入力すべてvarmatrixとなり、埋込原本XMLは従来と一致。原本XMLファイルや数式・関数・本文は書き換えない。README日英とサンプル検証の入力型を更新。
- 問題文・解答欄の配置の?と解答変数の?に、[[ans1]]入力直後にカーソルを置いてTabキーを押すと[[input:ans1]][[validation:ans1]]へ補完する手順を日英で明記。editor.jsのキャッシュ版を更新。
- PRT Python23件成功。実Chromiumで初期サンプルのans4 varmatrix、日本語・英語ヘルプ、Tabキーによる実際の補完を確認。JS構文とCSV以外のdiff --check成功。CSVは提供元の改行・末尾空白をそのまま保持するため通常のdiff --checkはその箇所を報告する。実Moodle/CAS/AI・Mac実機は未確認。対象だけcommit/pushする。

## 問題バンクの新規セッション初期化（2026-10-31）

- qbank新規作成ではcallback付きセッションで任意ファイル読込を拒否するため、初期サンプルを/api/openで読む変更後にフォームが開けなくなっていた。PRTの新規セッション作成時に、fields/XMLがない場合だけ信頼済み同梱CSVで初期化。callback/tokenと原本を保持し、既存問題と汎用Editorは変更しない。callback付き/api/openは禁止を維持。
- Python25件成功。合成データの実Chromium連携で、空qbankからTree作成→返却→Chainへ再編集→返却→undoと単独の英語UI・作業ZIP往復が成功、pageerror0。qbank本体の公開に必要な連携修正として別repoへ反映する。実Moodle/CAS/AI、Mac/Windows配備、利用者データ操作は今回なし。

## Parsons WebApp・保存して終了（2026-11-01）

- app/parsons-webapp（4177）を追加し、既存PRT runtimeのセッション/CSV/作業ZIP/翻訳検査を共有。日本語/英語UI、標準言語と翻訳、CASText問題文・選択肢・正解例・別順序・DAG、順序を試すD&D/矢印を提供。単独XML/CSV読込・保存・上書、原本付き作業ZIP、qbank返却を実装。make管理は4アプリへ。
- PRT-TR-CH/MCQはqbank起動時の保存をcallback返却→受理後のタブ終了へ変更。XML Saveも返却し、競合時は閉じず、XMLの退避を別操作で残す。MCQはqbankの能力通知がない場合は旧field返却の制限を維持。一般STACK Editorも共有画面の保存終了に対応。
- 添付7XMLを静的認識（単一順序4、DAG1、commutative block2）。添付自体はGitに含めず、未知構造は基本編集へ残す。prooflib/Parsonsの公式仕様に従い、CASText・language helperはMCQ/PRT共通。AI翻訳は明示操作だけでプロバイダー実送信は未検証。検証結果は下記に追記。

### 最終検証（2026-11-01）

- Qbank: make testでPython92件・JS7件・構文検査が成功。XML snapshot/バックアップ実効形式、元バイト・版・未知情報保持、階層、undo/redo、作業ZIP/schema6往復、競合拒否を確認。追加のXML削除属性チェック後に関連13件も再実行して成功。
- Apps: PRT25件、Parsons4件、起動管理5件、旧MCQ handoff2件が成功。Chromiumで実MCQのradio→checkbox返却、PRT-TR-CHの直接編集、Parsons新規/直接編集/返却/undo、日本語/英語、別正解/依存関係、CSV保存再読込・XML保存を確認。テストは空の使い捨てバンクのみで実行。
- 実Moodle: MoodleSTACKSetupの検証専用ブランチcodex/parsons-authoring-check、commit 3b7316fa5d33b70190ef1ef444ee7fe4252f3f9e、[Actions run 41254066772](https://github.com/yositomi-opu/MoodleSTACKSetup/actions/runs/41254066772)でMoodle4.5/5.3のXMLインポートとSTACK PRT採点が両方成功。自作合成問題の正順・別正順・誤順・不足・余分・重複を各方式6ケースずつ確認し、解答依存CASTextの評価エラーもなし。学生の実画面ドラッグ/履歴保存を伴う小テスト受験は未実施。利用者の添付7問は静的認識のみで実採点していない。
- 解答依存フィードバックの文字列は問題変数/modelに保持し、CASText評価はsa/saa/saprob定義後のPRTフィードバック変数で実行。MCQローカルXML退避ボタンのi18n observerループも修正し、最終ブラウザー3シナリオを再実行して成功。
- 未検証: Mac/Windows実機の起動、外部AI翻訳プロバイダーへの実送信、利用者稼働サイトへの配備。本変更後はmoodle-qbankとstack_questions両方を更新・再起動する。返却後にqbankの作業ZIPを保存すること。


## MCQ選択肢設定の配置（2026-11-02）

- 形式を最小限の幅の縦2択とし、右に「正解・不正解を1対以上」、さらに右に選択肢数を配置。狭い幅では項目単位で折返す。Checkboxの採点方式は独立した後続行へ移動。英語は「At least one C/I pair」。要素ID・設定値・変換処理は維持。
- ランダム正解数の候補欄を92pxから26ch（最小20ch）へ拡張。重み付き数値列を入力しやすくした。CSS/翻訳のキャッシュ識別子、README、CHANGELOG更新。既存の未コミット変更は保持。
- 検証: `node --check app/mcq-webapp/i18n.js`、`node scripts/tests/test_variant_parameters.cjs`、`node scripts/tests/test_csv_schema_v3.cjs`、変更対象の`git diff --check`成功。既存XML/CSV往復・重み付き正解数・Radio/Checkbox切替を確認。
- 実Chromiumによる表示検証は起動後にページ/contextが終了して完了できず、日英の実寸・狭幅での表示は未確認。Mac同期・Moodle確認は未実施。利用者のc-p依頼により今回のUI変更と記録をcommit/push対象とする。送信状態はGit履歴で確認。


## MCQ設定行全体の横並び・XML定義順（2026-11-02）

- 前回の配置から修正。RB/CBを横2択にし、titleでRadio Button/Checkboxを表示。続けて「正解不正解を対」、選択肢数、正解選択肢数、「ランダム」、オン時の「分布」を一行に配置。分布欄は12ch（最小10ch）。特殊選択肢3項目も一行。狭い幅は行内横スクロールで折返しを避ける。短い設定名の日英とキャッシュ識別子を更新。
- 一対・通常とも名前付きopt/msg定義をC全体→W全体とし、両者の間に出題用の参照や抽出処理を挟まない。出題用の参照設定は全定義の後。変数名・値・CSV形式を維持。
- 検証: `node scripts/tests/test_csv_schema_v3.cjs`（新たにC/W定義順、間に参照設定を挟まないこと、パターン1/2/10の数値順を検証）、`test_variant_parameters.cjs`、`test_editor_metadata.cjs`、`test_legacy_xml_import.cjs`成功。app.js/i18n.js構文と対象差分検査成功。
- 実ブラウザー表示、Mac同期、Moodle採点、今回の追補は利用者のc-p依頼でcommit/push対象。送信状態はGit履歴で確認。既存の並行作業を保持。


## 選択肢数ラベルの横並び修正（2026-11-03）

- `.option-count-field` のdisplay:flexが後続の共通`.field-row`のdisplay:gridと同じ詳細度で上書きされ、選択肢数ラベルと数値欄が縦になっていた。`.choice-settings-primary .option-count-field`へ詳細度を上げ、flex-wrap:nowrapを明示。CSSキャッシュ識別子も更新。
- 検証: Pythonで対象要素・優先されるflex指定・キャッシュURLを照合、対象の`git diff --check`成功。表示のみのためCSV/XML処理の変更なし。実Chromium確認は依存ライブラリlibcups.so.2不足で起動できず未完了。Mac同期は未実施。利用者のc-p依頼により本修正と記録をcommit/push対象とする。送信状態はGit履歴で確認。


## 対応言語コードファイルの改名（2026-11-06 JST）

- supported_lang_new.txtをsupported_lang_code.txtへ改名し、en/ja/fr/it/de/pt/zh/ko/ru/sv/esの11言語の空のlangブロックを指定順で1行に収録。
- 指定文字列との完全一致、旧ファイルの削除、既存追跡ファイルに旧名への参照がないことを確認。アプリの生成処理は変更しない。利用者のc-p依頼により本変更と記録だけを最新mainへ公開対象とし、他の未コミット変更は保持。


## 起動メッセージ・作問一覧の案内（2026-11-08 JST）

- setup/start/restartで、MCQだけを起動するように見える見出しを「作問アプリを起動」へ変更。MCQ単独の管理コマンドでは従来どおりMCQを明記。停止・診断・セットアップを含むターミナルの一般メッセージを日英化し、LC_ALL→LC_MESSAGES→LANG→OSロケールで選択。日本語以外は英語。保存済みの画面言語とは独立。
- 全アプリの起動成功後にauthoring.htmlの共通入口URLを表示。独自MCQ/PRT/STACK Edit/ParsonsポートもURLへ反映。ポート設定は変更前に検証し、重複も拒否。statusでも一覧URLを表示するがブラウザーは開かない。
- Macの対話端末では最後に1回だけ一覧を開くか質問。y/yes/はいでopen URLを実行。既定拒否、EOF/中断は開かない。非対話・出力リダイレクト・stop/status・起動失敗時は質問しない。ブラウザー起動失敗でも稼働アプリは維持。
- 共通入口HTML/JSとMCQヘッダーからの案内を今回公開対象に追加。公開済み4アプリを一覧表示し、TFのコードがある作業ツリーでは任意追加を維持（TF本体の未公開作業はこのコミットに含めない）。
- 検証: startup guidance13件、Docker startup11件、既存起動管理5件、評価診断4件、アセット参照3件成功（計36件）。Nodeで一覧の独自/標準ポート、不正/空ポート、localhost/IPv4/IPv6ホスト保持、任意TF表示、ブックマークURLを確認。Python3.10構文互換とgit diff --check成功。
- 実Chromiumで使い捨てHTTP配信の4アプリ一覧・独自ポート・入力変更後のリンク更新・390px幅・pageerrorなしを確認。Macの確認/承諾/拒否とopen呼出しは模擬環境で確認。Mac実機、実Dockerでの全サービス起動・ブラウザー起動は未確認。既存サービスやMoodle・教材は変更していない。
- 利用者のc-p依頼により、最新mainからの一時コピーで今回の起動案内・テスト・日英文書だけを公開対象とする。NASへは既存差分を照合したパッチだけを適用し、TF登録・並行作業・ローカルHEADを保持。


## True/False本体とQuestion Manager連携の公開（2026-11-08 JST）

- app/tf-webappと共有TF codecを正式な公開対象に追加。提供Templateを原本バイトで保持し、正誤各1～100主張・言語依存/共有CASText・多言語展開・msgT/msgF・include設定・CSV/XML/作業ZIPに対応。%_noideaはfalseを保持し、未対応のtrueは拒否。make tf-webapp/tf-check、まとめて起動、作問一覧から使用できる。
- TF側の保存して終了とXML保存は完成XMLをQuestion Managerへ返却し、受理後だけ終了する。新規/再編集・原本/未知フィールド保持・undo/redo・バンクZIP往復・競合拒否を確認。Question Managerにも対応変更が必要なため両リポジトリを更新して再起動する。TFの生成処理はstack_questions側に集約し、バンク側は完成XMLを扱う。
- 公開前補強: デフォルトTemplateのCRLFを原本取得/CSVへ保持。生成用コメントの文字列が問題変数に含まれても切り詰めない。実コメントの予約マーカーは理由付き拒否。XML再生成はユーザー変数・多言語・元XMLを保持し、未翻訳の下書きはCSVへ保存できる。
- 検証: TF10、PRT25、Parsons4、起動管理5、起動案内13件（計57件）、MCQ CSV CLI/schema-v3、作問一覧のNode試験が成功。共有処理の最終変更後にTF/PRT/Parsonsを再確認。Python3.10構文と対象差分検査成功。
- 実Chromiumで単独TFの追加削除/言語非依存の翻訳除外/翻訳JSON/日英/CSV・XML保存再読込/狭幅/プレビューの模擬応答を確認。使い捨て空Question Managerとの新規→再編集→XML保存終了→undo、英語UI、競合時にタブと編集が残りCSV退避できることも確認。pageerrorなし。
- Question Manager側は全Python115件・JS7件・構文検査が省略なしで成功。テストは合成データだけを使う一時サーバーで実施。利用者のバンク/稼働Moodle/既存コース/教材を操作していない。
- 未確認: 実STACK API/Maximaでの描画・採点、実Moodleインポート/受験、外部AI実送信、Mac/Windows実機、ネイティブ保存ダイアログ。NASにDocker/Maximaがないため実CAS試験は実施していない。これらの成功を自動テストや模擬APIから推定しない。
- 利用者のc-p依頼により最新mainを基に今回のTF本体・連携・テスト・利用案内だけを公開する。練習サイト等の並行作業・既存HEAD/ステージ状態・実行中の編集セッションは保持。

- Template原本は改行コードCRLFを含めて公開対象へ保持し、原本バイトとの一致を確認する。


## TF・MCQの作問UI整理（2026-11-08）

- TFの問題名を横並びに変更。「出題指示」を「問題文」へ変更し、? にCASText/HTML/変数参照の説明を表示。主張欄は番号表示、フィードバックの生成変数名はヘルプへ移動。問題変数欄は常時表示。
- TFへMCQと同じ共通ライブラリー選択と「評価」「評価結果」を追加。評価は現在のinclude設定とユーザー変数をMCQ評価APIへ渡し、変更後は再評価を案内する。実CASは未検証。
- TF/MCQで共通stack_include Base URLを読取専用表示。「変更」時だけ必須・選択中の.macをHTTP(S)で確認して保存し、失敗/キャンセルでは設定を保持。取得コードは実行しない。MCQの外部問題変数ファイル用URLとは別設定。MCQはCSV/編集情報/生成XMLに共通URLを保持。既存の追加include URLも保持。
- 検証: TF unittest 11件、PRT 25件（PYTHONPATH=app/prt-template-webapp）、Parsons 4件成功。scripts/tests/test_authoring_settings.pyは4件で合成HTTPサーバーの取得成功・404・HTML・不正URL・必須ファイルを確認。Nodeのlibrary_includes、csv_schema_v3、csv_cli、editor_metadata成功。JS/Python構文・git diff --check成功。
- 実Chromium: browser_tf.cjsでTFの追加削除/翻訳/CSV・XML保存往復/日英/狭幅/模擬プレビューを確認。browser_authoring_settings.cjsで両アプリの読取専用URL/確認失敗/保存成功/キャンセル/ライブラリー反映、TFのヘルプ/横並び/模擬評価・変更後再評価を確認。pageerrorなし。ネットワーク確認は合成HTTP、評価・STACK応答は模擬。実Maxima/STACK・Moodle・Mac/Windows実機・外部AIは未確認。
- 利用者のc-p依頼により、今回のTF/MCQ UI・共通URL確認・評価連携・関連テストと文書だけを最新mainを基にコミット・公開対象とする。既存の並行作業・ステージ状態・HEADを保持する。公開完了はremoteのmainで確認する。


## TF主張欄の整理（2026-11-08）

- 正しい/正しくない主張を1つの見出しへ統合。各1件以上・出題側からのランダム選択・言語非依存の説明は?のhover/focusヘルプへ移動。
- 日本語は正1/誤1、英語はT1/F1を表示。各行のX直下の+で同じ種類の主張をその行の直後へ挿入し、後続を採番し直す。各側1件の最小数と100件の上限を保持。挿入後は新しい入力欄へフォーカス。
- 検証: node --checkとgit diff --check成功、TF unittest 11件成功。実Chromiumのbrowser_assertions.cjsで中間挿入/採番/言語共有データ保持/独立した削除/最小数/日英/狭幅/縦配置/ヘルプを確認。browser_tf.cjsで翻訳とCSV/XML保存再読込、模擬プレビューを確認。pageerrorなし。Moodle・実CAS・Mac/Windows実機の確認は未実施。
- 前回のc-p指示に沿い、本件UIと関連テスト・利用説明・引き継ぎのみを公開対象とする。既存の並行変更・ステージ状態・HEADを保持。


## TFプレビュー確認とMathJax色表示（2026-11-08）

- 正誤判定は元Templateと生成XMLの%_tf/va1/ta1/配点を比較し、同じ対応を確認。利用者から再確認では正常との報告あり。採点ロジック・提供Template原本は変更していない。
- 実STACK APIソース2026101500（maths/moodle-qtype_stack 1b4e42d）とMaxima-sage 5.45.1/ECLを一時ディレクトリーで使用し、サンプルの誤主張に「正しくない」で100%、逆で0%をAPIとTF実ブラウザーで確認。正主張も固定指定で照合。システムへインストールせず、既存Moodle・問題データは操作していない。検証用API設定と日本語/英語のlocale関数補助を一時コピーで使用。利用者のDockerイメージでの試験やMoodle本体での試験とは区別する。
- MathJaxのcolor拡張が未同梱で、採点フィードバックのcolor指定が存在しない自動読込先へ向かっていた。公式mathjax@3.2.2のcolor.jsをApache 2.0の既存ライセンスとともに同梱し、TF/PRT等の共有プレビューとMCQプレビューでローカル読込先を明示。共有HTTPサーバーの許可アセットに追加。TFの評価・プレビューを青いprimaryボタンへ変更。
- 検証: TF11、PRT25、Parsons4、test_stack_preview.py 7件、test_preview_ui.cjs成功。実Chromium browser_tf.cjsで青色、color数式のSVG化・merrorなし・vendor 404なし、CSV/XML往復・模擬プレビュー採点、browser_assertions.cjsで主張編集を確認。実APIの誤答フィードバックも赤色/下線のSVGが1件、merror 0件。JS/Python構文・git diff --check成功。
- 公開対象は色拡張・読込設定・TFボタン・対応テスト・出典案内・本メモのみ。前回までのc-p指定に従う。既存HEAD・ステージ状態・並行作業を保持。実Moodle、利用者のAPIイメージ、Mac/Windows実機は未確認。


## TF上部UIと「わからない」の下書き設定（2026-11-08）

- タイトルをTrue/False Question Editorへ変更し、新規→CSV→XML等を左の同じ操作グループへ配置。空のステータス欄を非表示にして問題名上の余白を縮小。編集言語・正解（ランダム/正しい/正しくない）へ短縮し、右に「わからない」を使用のOff/Onを配置。
- %_noideaはUIでbooleanへ設定しCSVでtrue/falseを保持（既定false）。Onの下書きもCSV保存・再読込可能。現Templateの未対応は維持し、OnでのXML出力・プレビュー・問題バンク返却では理由を表示して停止する。Offでは既存動作を維持。完全検証とCSV下書き検証を分離し、未対応の採点選択肢を生成しない。
- TF unittestは12件成功（On下書きのCSV往復とXML拒否を追加）。実Chromium browser_toolbar.cjsでタイトル/操作群/空白縮小/日英/選択肢順/右側配置/OnのCSV保存再読込/新規時Off/Onプレビュー拒否/狭幅の横はみ出しなしを確認。browser_tf.cjsとbrowser_assertions.cjsも成功。スクリーンショットでデスクトップ配置を目視確認。JS/Python構文とgit diff --check成功。
- 採点確認の追補: 実APIで正主張は正しい回答1点/正しくない回答0点、誤主張は逆の0点/1点を確認。原本と採点ロジックは維持。前節の色拡張と本節の上部UI・下書き設定・関連テスト/文書を合わせて今回のc-p対象とする。既存の並行作業を保持。


## TF noidea対応Templateへの更新（2026-11-08 JST）

- 新提供Templateを原本バイトのままtemplate.xmlへ保存（SHA-256: 9a9b58c30771c753494085d328a93f7c3543353e691d0e36c2eb679fa39d7479）。旧原本は回帰用fixturesへ保持。新規作成の既定Offは従来指定を維持し、原本XMLを直接開いた場合は原本のtrueを保持。
- %_noideaのOn/OffをCSV/XML/プレビューに反映。未回答はnotanswered、noideaは-1、通常回答は1/2。input/optionsはhideanswerのみでnonotansweredを使わない。新Templateの2段PRT（noidea判定→通常正誤判定）を採用し、msgT/msgFを後段へ設定。
- noIdeaLabelsを言語別に保存・回答ラベルで編集し、翻訳JSON/AI対象へ追加。旧モデル・CSVの欠けたラベルを互換補完。旧1段PRTのXML/CSVとOnの旧下書きを読込・更新できる。元XMLを保持し、旧採点ノードの未知フィールド/属性は新しい採点ノードへ対応させて保持する。
- 実ブラウザーで未回答のAPI応答gradingassets:nullがMCQブリッジで.items例外を起こすことを再現し、空のアセット情報として扱う修正と回帰テストを追加。未回答は通常の採点対象外案内になる。
- 検証: TF unittest16、PRT25、Parsons4、test_stack_preview.py8、test_preview_ui.cjs成功。Question Managerのtest_tf_bridge.py3件はSTACK_QUESTIONS_ROOTを今回の候補へ向け、合成バンクだけで新規/返却/再編集/undo/競合拒否/未知データ保持を確認。既存バンク・Moodle・コースは操作していない。
- 実Chromiumのbrowser_tf.cjs/browser_toolbar.cjs/browser_assertions.cjs成功。OnのCSV/XML往復、ラベル編集・翻訳、狭幅、模擬プレビュー採点を確認。さらに使い捨てSTACK API2026101500（ソース1b4e42d、検証用設定/locale補助）＋Maxima-sage5.45.1/ECLでcheck_stack_api.pyを実行し、On正主張jaとOff誤主張enの正答1/誤答0/noidea0/未回答isgradable:falseを確認。実アプリ画面でもOnの未回答案内/noideaの専用prt1-1-T分岐0点/正答1点、pageerrorなしを確認。
- Templateどおりnoidea分岐のpenalty欄は空欄。実APIは既定penalty0.1を返す。配点/penaltyの意味は独自変更しない。原本完全一致、Python/JS構文、git -c core.whitespace=cr-at-eol diff --check成功。提供原本のCRLFを保持するためcr-at-eolを指定。利用者Dockerイメージ・実Moodle受験・Mac/Windows実機・外部AI送信は未確認。
- 前回までのc-p指定に沿い、今回のTF対応と未回答ブリッジ修正、関連テスト/原本/文書だけを公開対象とする。並行作業・ステージ状態・ローカルHEADは保持する。


## TF配置調整とスペイン語サンプル補完（2026-11-08 JST）

- stack_include Base URL・変更ボタンを問題変数/評価/評価結果と同一行へ移動。デスクトップでは1行、狭幅では折り返してURL欄を操作可能にする。問題名行の編集言語を右端へ移動。タイトル横の操作群を右詰めにし、新規→CSV→XML→プレビュー→作業ZIP→原本の順。「多言語」を「多言語対応」へ変更（日英対応）。
- 利用者の依頼でrepositoryのtemplate.xmlへesを追補。True/Falseラベル、noideaラベル、問題文、正/誤主張、正/誤フィードバック、noidea専用フィードバックをスペイン語対応。サンプルの全11言語にesが選択済み。既存10言語は維持し、noideaフィードバックはesだけ翻訳を表示し他言語は従来の文を保持。提供時原本はGit履歴5d1a6aeに保持。更新後Template SHA-256: cfeb02c5c19d78f09d7807e7b61a2775c2dbe1a1c6ba4ca45073a549bc525516。
- 検証: TF unittest17件成功（11言語のes全項目・CSV/XML往復を追加）。実Chromium browser_toolbar.cjs/browser_tf.cjs成功。単一行/右端/メニュー順/右詰めの配置、es初期チェック・本文/ラベル/フィードバック表示、CSV/XML、翻訳、noidea、狭幅の横はみ出しなしを確認。デスクトップ画像も目視確認。既存の2言語試験ではesも明示的に解除するよう更新。
- 一時STACK API2026101500＋Maxima-sage5.45.1/ECLでesの実表示とnoidea採点を確認。選択肢は空キー「-」/Verdadero/Falso/No lo sé、noideaは0点、フィードバックはSe ha elegido «No lo sé».で英語本文が混在しない。APIは検証用設定とlocale補助を使用し、利用者のDockerイメージ/実Moodleの確認とは区別。既存Moodle・バンク・コースは操作していない。
- JS構文およびgit -c core.whitespace=cr-at-eol diff --check成功。既存の改行コードと他の変数/配点/noidea構造を保持。Mac/Windows実機、実Moodle受験、外部AI送信は未確認。これまでのc-p指定に沿い、本件9ファイルだけを公開対象とし、並行作業・ステージ状態・ローカルHEADは保持する。


## TFファイルメニューの自動閉じ（2026-11-08 JST）

- MCQのfile-ui.jsに合わせ、TFのCSV/XMLメニューを操作項目選択後・外側クリック・Escで閉じる。他方を開く際も先のメニューを閉じる。エラー/保存先キャンセルを含め、非同期処理の成功待ちでメニューを開いたままにしない。ファイルピッカーの呼出経路・保存処理は維持。
- 実Chromiumのbrowser_toolbar.cjsでCSV/XML保存後、表示後、問題名未入力エラー後、外側クリック、Esc、排他的展開を確認。英語UIの表示ダイアログも正常。browser_tf.cjsで実CSV/XML保存再読込と翻訳等の回帰を確認。両試験でpageerrorなし。node --checkとgit diff --check成功。
- 既存の検証済み実装に合わせたUI修正のみ。今回のJS・キャッシュ版・ブラウザー回帰テスト・本メモ4ファイルをc-p対象とする。既存HEAD・ステージ状態・並行作業は保持。Mac/Windows実機・ネイティブ保存先ダイアログは未確認。

## 2026-11-11 TFの手動翻訳指示と展開言語欄

- 手動翻訳の指示文に標準言語・選択済みの翻訳先・保護するSTACK記法とJSONの返答形式を明記。既存の翻訳検証を経て反映する。標準言語と展開言語を横並びに配置し、狭幅では折り返す。MCQの既存の手動翻訳依頼は翻訳先と形式を指定していることを確認。
- 検証: TFのPythonテスト17件、Chromiumの `browser_tf.cjs` と `browser_toolbar.cjs`、MCQの `node scripts/tests/test_translation_files.cjs`、JS構文と `git diff --check` 成功。翻訳の取り込みは合成応答で検証し、Geminiへの実送信は未実施。

## 2026-11-11 TF問題変数のヘルプ

- 「問題変数」と「評価」の間に日英のヘルプを追加。問題変数で参照できる `%_tf`（1は「正しい」、2は「正しくない」）と `%_noidea`（「わからない」の使用設定）を説明。
- 検証: `browser_toolbar.cjs`、Chromiumでの表示位置・日本語ホバー・英語キーボードフォーカス・320pxでの表示、`git diff --check` が成功。

## 2026-11-11 TFの問題変数評価に正解設定を反映

- 評価でも利用者のコードより先に `%_tf` と `%_noidea` を定義し、評価結果表に実測値を表示する。ランダム時の評価はMaxima標準の乱数を使う。正解や「わからない」の設定を変えると再評価を案内する。
- 検証: TFのPythonテスト17件、JS構文、差分チェックが成功。Chromiumから一時TF・MCQサーバーと実Maximaを経由し、固定1/2とランダム、On/Off、利用者のコードからの参照、変更後の前回結果表示を確認。

## 2026-11-11 TF翻訳JSONの反映

- 原文の照合でJSONのキー順を無視し、原文の値や項目構成の変更は引き続き拒否する。確認中、適用言語、失敗理由を翻訳欄に表示する。
- 検証: Chromiumの `browser_tf.cjs` で、原文が変更された応答を拒否し、キー順だけが変わった応答を反映。frの正解フィードバックを編集欄と再読込後のXML出力で確認。TFのPythonテスト17件、JS構文、差分チェックも成功。報告時に貼り付けられた実際のJSONは未確認。

## 2026-11-12 TFの単独起動セッションの復帰

- 再読み込み時に単独起動セッションが失効していれば、新規サンプルを開き、URLを新しいセッションに更新する。問題バンク連携では開き直しを案内する。
- 検証: Chromiumの browser_tf.cjs と browser_toolbar.cjs、TFのPythonテスト17件、JS構文、差分チェックが成功。

## 2026-11-12 TFプレビューの言語アイコン

- 地球アイコンをMCQと同じ22pxに設定し、言語選択欄の横に揃えた。
- 検証: Chromiumで幅1280pxと390pxのアイコン寸法と位置を確認。browser_tf.cjs と差分チェックが成功。

## 2026-11-12 TFのCSV/XML上書き保存

- 「上書」を押せるようにし、保存先への書き込み機能が利用できる場合は同じ形式の直前の保存先へ書き込む。利用できない場合はブラウザーの保存ダイアログから既存ファイルを置き換える手順を表示する。
- 検証: Chromiumの browser_tf.cjs、browser_toolbar.cjs、模擬ファイルピッカーでのCSV/XML保存先の再利用、ピッカー非対応時の案内、JS構文、差分チェックが成功。OSのネイティブ保存ダイアログは未操作。

## 2026-11-12 TFの手動翻訳JSONのエスケープ

- 通常のJSON解析が失敗したときだけ、文字列内の生改行と無効なバックスラッシュエスケープを補正して再解析する。原文、翻訳項目、数式・プレースホルダーの既存検証を通過した場合に反映する。
- Chromiumで合成応答を使う browser_tf.cjs と、報告時の応答を同じ原文に貼り付けて全10言語が反映されることを確認。frの正解フィードバックと主張の表示を照合。JS構文・差分チェック成功。

## 2026-11-12 TF手動翻訳の原文照合

- 新しい翻訳指示では、同じタブで保持した原文を依頼IDで参照し、AIの返答に原文の再掲を求めない。従来形式も取り込み、外側の空白以外に相違がある場合は項目名を表示する。
- 添付応答の原文が同梱サンプルと異なることを確認。Chromiumで従来応答、改行とエスケープの補正、依頼ID形式、原文編集後の拒否と仏語反映を確認。TFのPythonテスト17件、JS構文、差分チェック成功。報告時の画面にあった原文は未取得。

## 2026-11-13 TF翻訳でHTML改行を保持

- 手動翻訳指示に <br> の保持例とJSONコードブロックでの返答を追加。問題文末尾の <br> が改行に変換された返答は元のタグを復元し、既存の検証を通して反映する。
- 添付の指示文・返答の組で全10言語の検証に成功。Chromiumで合成応答の末尾タグ復元と仏語表示を確認。更新後の指示をGeminiに実送信していない。

## 2026-11-13 MCQ・定型PRT・Parsonsの手動翻訳

- MCQのJSONファイル依頼にHTMLタグを文字どおり保持する例を追加。定型PRT・Parsonsは翻訳元、対象言語、保護対象、JSONコードブロックを指定する指示文を生成する。各アプリの対象取り込みで問題文末尾の <br> が空行化した場合に復元し、既存の検証を適用する。
- 定型PRTのChromiumテスト、ParsonsのChromiumでのコードブロック貼付・タグ復元、MCQの test_translation_files.cjs、定型PRTのPythonテスト25件、Parsonsの4件、JS構文と差分チェック成功。実Gemini送信は未実施。

## 2026-11-13 TF翻訳後の編集言語

- 標準言語で編集中に手動翻訳を反映すると、反映した最初の言語を表示。翻訳欄にも同期する編集言語セレクターを置き、入力と変更の両イベントで切り替える。
- Chromiumで browser_tf.cjs、browser_toolbar.cjs、合成応答の全10言語の反映と両セレクターの同期を確認。報告時のブラウザーでの再現は未確認。

## 2026-11-13 TF編集言語欄の整理

- 翻訳欄の重複セレクターを削除し、問題名の右端の「編集言語」を案内する。MCQと同様、現在の標準言語の展開チェックを解除不可にする。
- Chromiumの browser_tf.cjs で標準言語変更時のチェックと翻訳反映後の言語切替を確認。JS構文・差分チェック成功。

## 2026-11-13 TF展開言語の順序

- 標準言語の選択欄を削除し、保存済みの翻訳元を維持する。展開チェックと編集言語を en, ja, fr, de, it, es, pt, zh, ko, ru, sv 順に表示する。
- Chromiumの browser_tf.cjs、browser_toolbar.cjs、JS構文、差分チェック成功。

## 2026-11-14 macOSでDocker停止中の再起動

- Makefileの stop/restart が呼ぶ管理スクリプトで、macOSでDockerへ接続できないときはSTACK APIの停止を省略する。restartの起動段階では既存のDocker Desktop自動起動処理を使う。
- Pythonの test_docker_startup.py 12件、test_local_apps.py 5件、差分チェック成功。macOS実機では未確認。

## 2026-11-14 TFの読込形式と上書き先

- CSV/XML読込を形式別に限定し、作業ZIPに専用の読込項目を設けた。対応ブラウザーでは読込時のファイル参照を保持し、上書時に書き込み許可を確認する。保存完了時はファイル名を表示する。
- Chromiumの browser_tf.cjs、browser_toolbar.cjs、模擬ピッカーによるCSV/XML再読込・上書き内容・形式フィルターと別形式拒否、JS構文・差分チェック成功。OSのネイティブダイアログは未操作。

## 2026-11-14 TFの再翻訳警告

- 読込時と翻訳反映時の翻訳元を言語ごとに記録し、編集中に翻訳元の項目が変更された場合は再翻訳が必要な言語を表示する。原文を戻すか対象言語の翻訳を反映すると解除する。警告の状態は編集中の画面で管理する。
- Chromiumの browser_tf.cjs、browser_toolbar.cjs、JS構文、差分チェック成功。

## 2026-11-14 TF翻訳の依頼ID診断

- 添付の返答は既存のJSON補正で解析できるが、添付指示文と依頼IDが異なり、数式区切りの追加もあった。依頼ID不一致の案内を明示し、数式区切りを追加しない例を指示文に追加した。検証条件は維持した。
- 添付の指示文・応答の解析、数式・プレースホルダー検証、JS構文と差分チェックを確認。変更後のGemini応答は未確認。

## 2026-11-14 TF翻訳の空欄補完

- Gemini応答で空の false キーだけが欠けた項目を補完してから既存の検証を適用する。添付応答ではスペイン語の誤2が該当。添付間の依頼IDは異なっていた。
- Chromiumの browser_tf.cjs で false が欠けた翻訳を反映。JS構文・差分チェック成功。

## 2026-11-14 TFの手動翻訳指示の簡略化

- 指示文と返信の見本から常に空の false を外し、取り込み時に内部で補う。冒頭を問題形式に依存しない文に変更。
- Chromiumの browser_tf.cjs、JS構文、差分チェック成功。Geminiへの実送信は未実施。

## 2026-11-14 TF手動翻訳で数式・タグをマーカーに置換

- 手動翻訳指示に含める数式、HTML、CASTextを項目ごとの短いマーカーに置換する。取り込み時に欠落・重複・変更を検査し、元の文字列を復元して既存の検証に通す。
- 添付の依頼ID相違と記法差分を確認。Chromiumの browser_tf.cjs、JS構文、差分チェック成功。変更後のGemini実行は未確認。

## 2026-11-15 翻訳指示のコピー・ダウンロードとJSON読込

- TF・定型PRTにワンクリックの指示生成とコピー、テキストのダウンロード、翻訳JSONのアップロードと即時反映を追加。貼り付けによる反映も利用できる。コピー許可がない場合は指示文を選択する。MCQは既存の操作を同じ名称に揃え、重複する依頼作成ボタンを整理した。
- Chromiumの browser_tf.cjs、定型PRTの browser_compact.cjs、MCQ画面で合成JSONを使って検証。クリップボードAPIは模擬し、指示ファイルの内容とJSON反映を確認。MCQの test_translation_files.cjs、JS構文、差分チェック成功。実Geminiへの送信は未実施。

## 2026-11-16 TFの言語依存切り替えで主張を保持

- 言語依存のオン・オフ時に、表示されている文章を切替先の欄へ移す。空欄も保持し、他言語の訳文は維持する。
- Chromiumの browser_tf.cjs で両方向の切り替え・空欄・別言語の訳文保持を確認。JS構文・差分チェック成功。

## 2026-11-16 TF翻訳反映後の操作と再翻訳表示

- 翻訳反映後に編集言語を維持し、翻訳欄をクリア。展開言語にMCQと同じ位置・サイズのALLボタンを置き、全選択と翻訳元だけの状態を切り替える。
- 原文の差分による再翻訳表示を「多言語対応」の横へ移動。原文を復元すれば消え、共通主張だけの変更は対象外。Chromiumの browser_tf.cjs、browser_toolbar.cjs、JS構文と差分チェック成功。

## 2026-11-16 MCQのCSV/XML読込を復旧

- 公開コミットで欠落した app.js を正常版から復元し、翻訳UIのイベント変更を再適用した。キャッシュ識別子を更新。
- ChromiumでMCQ起動とCSV/XMLのファイル選択・読込を確認。読込後のMaxima応答は模擬。JS構文・翻訳JSONテスト・差分チェック成功。

## 2026-11-16 TFのCSV→XML CLI

- scripts/tf_csv2xml.py を追加。TFエディターのCSV読込とXML生成を再利用する。
- TF CSVの出力がエディターの生成関数とバイト一致すること、既存出力とMCQ CSVを拒否することを確認。差分チェック成功。

## 2026-12-01 MCQで選び残した正解の解説

- CASText版のチェックボックス問題で、出題時の正解IDから未選択の通常正解を求め、パターン単位で重複を除いて既存のPRTフィードバックに追記する。見出しは問題の表示言語を使う。採点式、ラジオ形式、特殊選択肢の処理は従来どおり。
- 検証: `make mcq_template_fvar_cas.mac`、`python3 scripts/mcq_csv2xml.py <検証用CSV> -o <一時XML>`、`node scripts/tests/test_preview_ui.cjs`、`git diff --check`。生成XMLを WebApp のプレビュー処理で展開し、実STACK APIで乱数の種1を比較。全正解は100%・解説4件、正解1件は25%・解説4件（追加3件）、誤答1件は0%・解説5件（追加4件）、全未選択は採点不可。変更後のブラウザー表示とMoodle実機は未確認。

## 2026-12-02 TFのPRT抑制とフィードバック言語タグ

- template.xml のノード0・1を quiet=1 に変更。生成時にノード1のtrue/falseフィードバックへ選択中の言語タグを付与する。
- TFのPythonテスト18件、差分チェック成功。元テンプレートと生成XMLの両ノードのquiet、両分岐のタグ、言語を絞った生成を検証。Moodle実機は未確認。

## 2026-12-02 TFの言語タグ整合性

- 問題文とPRTの使用フィードバックを選択言語＋otherへ統一。ノード0の全言語固定リストを廃し、ノード1にもotherを付与する。テンプレートの複数言語を列挙した単一ブロックも個別ブロックへ変更。
- TFテスト19件成功。英日、日本語のみ、全言語で問題文と各フィールドのタグ集合を照合。Moodle実機の言語検査は未実施。テンプレートは既存のCRLFを保持。
