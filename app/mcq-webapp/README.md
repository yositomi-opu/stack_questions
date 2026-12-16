# STACK MCQ XML Generator

上部の「アプリ一覧」から、ほかの作問アプリを開けます。表示言語は右端で日本語・英語を切り替えます。
Use Apps in the header to open another editor. The rightmost selector switches the interface between Japanese and English.

「作業ZIP」は再開用の question.csv と、生成できる場合は question.xml を保存します。再開時はZIPを展開してCSVを読み込みます。
Project ZIP contains question.csv and, when generation succeeds, question.xml. Extract the ZIP and open the CSV to resume.

開発を再開する場合は、[開発引き継ぎ](../../HANDOFF.md)と[開発ルール](../../AGENTS.md)を確認してください。

リポジトリルートの `make setup`・`make start`・`make restart` は、MCQ（4173）、PRT Template（4175）、STACK Edit（4176）、Parsons（4177）、TF（4178）をまとめて起動します。`make stop`・`make status` も5アプリを扱います。再起動前に各画面の作業を保存してください。

From the repository root, `make setup`, `make start` and `make restart` start MCQ (4173), PRT Template (4175), STACK Edit (4176), Parsons (4177) and TF (4178). Stop/status manage all five; save editor work before restarting.

CASText版の `001.MCQ_cas-rb.xml` / `001.MCQ_cas-cb.xml` をもとに、CSV または XLSX から MCQ 用 XML を生成するローカル WebApp です。

画面上部のCSV／XMLメニューは「読込」「表示」「保存」「上書」です。「保存」は保存先とファイル名を選び、「上書」はその形式で読み込んだファイルまたは直前に保存したファイルを更新します。上書き先が未指定の場合は保存先を選びます。CSVとXMLの保存先は別々に保持し、別の問題の読込開始時や「クリア」、ページの再読込で解除します。上書き先のファイル名は「上書」のマウスオーバーで確認できます。

直接保存に対応していないブラウザでは「保存」は従来のダウンロードとなり、「上書」は無効です。Excel・TSVから読み込んだ場合も最初にCSV保存先を選び、元の形式をCSVで上書きしません。XMLの保存・上書きはXML本体だけが対象で、別ファイルの問題変数はその欄の「保存」を使用します。保存するCSVと同梱サンプルにはUTF-8 BOMを付けているため、Excelから直接開いても日本語が文字化けしません。

現在のアプリは **バージョン0.83（開発版）** です。1.0を正式リリースとする予定です。タイトル横のバージョン表示を開くと、版と更新日時を確認できます。[変更履歴](CHANGELOG.md)も参照してください。

画面は上から「問題変数」「別ファイル保存・URLベース」「選択肢設定」「補助パラメータ」「問題文」「選択肢データ」「多言語対応」の順です。CASText版を標準で使用し、旧形式のCSV・XMLも読み込めます。問題文はSTACKと同じCASText書式で入力します。「挿入」からSELTYPE／SELPROMPTをカーソル位置へ挿入できます。日本語／Englishは右上の地球アイコン横で切り替えます。

Titleの右にXML保存ファイル名を表示します。タイトルや形式を変更すると `001.(タイトル)-(cb|rb|rb2).xml` を自動設定し、手動での変更も可能です。手動名はCSVとXMLの編集用情報にも保存します。上部の「クリア」は確認後に問題入力・保存ファイル名・評価結果を消去します。CSV／XMLの読込時も前の評価結果や不足項目をクリアします。正解・不正解一対の初期値はオフです。 選択肢設定の先頭には、RB／CB（マウスオーバーでRadio Button／Checkbox）、「正解不正解を対」、選択肢数、正解選択肢数、ランダム指定を一行に表示します。ランダム指定時は「分布」に重み付け用の数値列を入力できます。特殊選択肢の3設定も一行です。幅が足りない場合は各行を横スクロールできます。

Titleの下の「参考情報」に、出典・作問の由来などを複数行で入力できます。初期状態では閉じており、参考情報付きのCSVを読み込むと開きます。CSVでは任意の `config,reference_info` 行として保存し、改行やカンマを含む値は引用符で囲みます。XMLでは編集用メタデータに保存し、XMLを読み込んでCSVに保存したときも引き継ぎます。

Under Title, **Reference information** accepts multiline source and authoring notes. It is stored in the optional CSV `config,reference_info` row and in the XML editor metadata for round trips.

CSVの問題変数（`qvar`）と補助パラメータは省略できます。省略時は空欄となり、前の問題の値は残りません。問題変数・補助パラメータ・CAS選択肢がない場合は、読込後の自動評価を省略します。

「評価結果」は変数値・型・リスト長・エラーログを別ウィンドウで表示します。「閉じる」で終了でき、開いている間に再評価した結果も反映されます。ブラウザでポップアップを制限している場合は、このサイトについて許可してください。CSV／XMLの「表示」はコピーできるソース表示を開きます。

同じパターンの候補は、パターン番号の下に枝番（01、02…）を付けて個別の入力欄に表示します。「枝番追加」で候補を増やせます。入力欄内の改行は同じ候補の文章の改行です。各候補の翻訳はCSVの `ja_01` と `en_01` のように対応し、XMLでは同一パターンのリストにまとめます。フィードバックはパターン単位です。同じパターンのどの行からも編集でき、共有するフィードバックへ反映されます。パターン番号を使用中の番号へ変更すると、両パターンの番号を入れ替えます（候補や説明は統合しません）。

CSV/XMLの「保存」「上書」では、全言語で内容が空の候補を削除し、そのグループの枝番を全言語まとめて詰めます。別言語に内容が残る候補は削除しません。番号が変わった後は翻訳依頼を作り直してください。「表示」では編集中の空欄・番号を維持します。

問題変数で作ったリスト変数を選択肢欄に入れ、型を「リスト」にすることもできます。ただし、その内部は自動翻訳されないため、言語依存の候補には枝番での入力を推奨します。枝番追加と型選択の横の「?」に説明があります。

パターン番号の上限は、使用するXMLテンプレートの `%__mcq_max_cp`／`%__mcq_max_wp` から取得します。一対モードの上限は両者の小さい方です。現在は通常版・CASText版とも、正解・不正解それぞれ15です。CASリストの評価後は、入力形式の左に `length:件数` を表示します。

## ゲスト用の練習サイト

登録済みのCSV/XMLをログインなしで出題・採点する専用サーバーを追加しました。編集用WebAppとは別に起動し、問題ソースや任意の評価APIは公開しません。成績の保存はありません。Ubuntu VPSへの導入、問題登録、HTTPS公開は[練習サイトの導入手順](../../deploy/practice/README.md)を参照してください。

多言語対応の「ALL」は全選択／解除の切替です。全言語が選択されている状態で押すと、必須の基本言語だけを残して解除します。

## 編集用サンプル

起動時のサンプルでは、翻訳がそろっている日本語・英語の範囲で前回の言語選択を復元します。基本言語がそれ以外の場合は画面の表示言語を使います。前回の展開言語に他の言語が含まれていても、未翻訳の初期サンプルには適用しません（保存済みの言語設定自体は削除しません）。CSV/XMLを読み込むと、そのファイルの言語設定を使用します。

[samples.ja](samples.ja/)には、日本語の正解・不正解一対型サンプルを60問収録しています。看護学、民法、経済学基礎、統計リテラシー、研究倫理、情報・AIリテラシーを各10問用意しており、個々のCSVを画面へ読み込んで編集できます。内容と利用上の注意は[サンプル一覧](samples.ja/README.md)を参照してください。

## 初めて使う場合

Git、Python 3.10以降、Docker EngineとDocker Composeを用意してから、このリポジトリをcloneします。macOS／WindowsではDocker Desktopを使うのが簡単です。macOSでは、Docker Desktopが停止していれば起動操作時に自動起動します。他のOSではDockerを起動した状態にしてください。

```sh
git clone https://github.com/yositomi-opu/stack_questions.git
cd stack_questions
make check
make setup
```

clone直後の`make check`はセットアップ前診断として動作します。必要なコマンドとDocker接続を確認し、問題がなければ`次の操作: make setup`と表示します。`make setup`はOSを判別し、権限を修復し、公式STACK API Dockerイメージを取得して、STACK APIとMCQ WebAppをバックグラウンド起動します。2回目以降は`make start`を使用します。ホストにMaximaがありSTACKコードが設定済みならそれを優先し、そうでなければDocker内のSTACK用Maximaで問題変数を評価します。

セットアップ後、[http://127.0.0.1:4173/](http://127.0.0.1:4173/)を開きます。画面では、問題変数・問題文・選択肢を入力し、「評価」でSTACK/Maximaの評価結果を確認してから「XML保存」でファイルを保存します。

GitHub Pages上でも静的な入力・CSV保存・XML生成は動作しますが、PagesではPython／Maxima／Dockerを実行できません。そのため、問題変数の評価、CAS式の`length`取得、STACK APIプレビューには、この手順で起動したローカル版を使用してください。

## CSVをCLIでXMLに変換する

Python 3.10以降とNode.js 18以降があれば、ブラウザを開かずに変換できます。npmパッケージの追加は不要です。リポジトリのルートから次のように実行します。

```sh
python3 scripts/mcq_csv2xml.py question.csv
python3 scripts/mcq_csv2xml.py question.csv -o output.xml
python3 scripts/mcq_csv2xml.py question.csv -o output.xml --force
```

既定ではCSVと同じフォルダに、アプリと同じ `001.(Title)-(cb/rb/rb2).xml` という名前で出力します。CSVの `config,xml_filename,...` があれば優先します。Titleがなければ入力CSVのファイル名を使います。既存ファイルは `--force` がない限り上書きしません。`-o -` でXMLを標準出力へ出し、警告・エラーは標準エラーへ出します。失敗時の終了コードは1です。

CSV schema 1・2・3をアプリ本体と同じJavaScript処理で読み込み、現在のCASTextテンプレートでXMLを生成します。テンプレートはリポジトリのルートにあるXMLを直接参照するため、変換だけなら `make setup` は不要です。生成には翻訳不足・パターン上限・選択肢数などの検証を含みます。入力の設定を画面の制約で自動調整せず、不整合はエラーにします。問題変数はXML内に含めます（問題変数自身に書かれた `stack_include` はそのままです）。外部includeを取得・公開する機能ではありません。

通常の変換ではMaximaコードを実行しません。動的な `list` 型の長さを検証する場合、または問題変数・CAS選択肢を評価してから変換する場合は、信頼できるCSVに対して `--evaluate` を使います。これは起動済みWebAppの評価機能を利用します。

```sh
make start
python3 scripts/mcq_csv2xml.py question.csv --evaluate
python3 scripts/mcq_csv2xml.py question.csv --evaluate --webapp-url http://127.0.0.1:4173/
```

`--webapp-url` はSTACK APIの3080番ポートではなくWebAppのURLです。評価失敗時は出力しません。通常の変換成功は、STACKでの実行・描画・採点成功まで保証するものではないため、公開前にはプレビューも確認してください。

テンプレートincludeの公開先を変える場合は `--include-base-url https://example.org/questions/001/` を指定します。Node.jsをPATHに登録していない場合は `--node /path/to/node` で指定できます。コマンドの全オプションは `python3 scripts/mcq_csv2xml.py --help` で確認できます。

## 管理コマンド

リポジトリのルートで実行します。

```sh
make setup    # 初回設定、Dockerイメージ取得、両サービスの起動
make check    # 必須コマンド、権限、Maxima、STACK API、WebAppの総合診断
make install-deps  # 不足コマンドのOS別導入案を表示し、確認後に導入
make start    # STACK APIとWebAppを開始
make stop     # 両サービスを停止
make restart  # 両サービスを再起動
make repair-docker  # コンテナ・共有フォルダを再作成し、Maxima評価を確認
make status   # 保存設定とWebAppの状態を表示
```

`make setup`時にサーバーのロケールを自動判定し、日本語ロケールなら日本語、それ以外なら英語でUIと初期問題を開きます。固定する場合は次のように指定します。この設定は`app/mcq-webapp/.local-config.json`へ保存されます。

```sh
make setup LOCALE=ja
make setup LOCALE=en
```

`make check`はPython 3.10以降、Git、Make、Docker CLI、Docker Compose、Docker Desktop（Mac／Windows）を個別に確認します。macOSではHomebrew、全OSでホストMaximaも表示しますが、これら2つは必須ではありません。不足がある場合、`make setup`または`make install-deps`は実行予定のOS別コマンドを先に表示し、端末で明示的に許可された場合だけ実行します。LinuxのDocker Engine自体は、リポジトリ設定と管理者権限を伴うため自動インストールしません。Docker socketの権限不足だけは、`make check`と`make setup`が内容と注意点を表示し、端末で明示的に許可された場合に限り`sudo usermod -aG docker <ユーザー名>`を実行します。Python自体がない場合は管理スクリプトを実行できないため、先にOSのPython 3を導入してください。

## stack_includeの公開URL

問題変数をXMLへ直接記述する方式が既定です。「問題変数を別ファイルに保存する」を有効にした場合だけ、別ファイルと`stack_include(...)`を生成します。一般ユーザーは、Moodle／STACKサーバーから取得できる公開URLを初回setupで指定してください。

```sh
make setup INCLUDE_BASE_URL=https://username.github.io/repository/
```

末尾の`/`は自動的に補われ、設定は`app/mcq-webapp/.local-config.json`へ保存されます。この設定は共通ライブラリ（`ky_linear_algebra.mac`、`tex_library.mac`、各`mcq_template_*.mac`）の公開先です。画面の「URLベース」は別保存する問題変数ファイル専用のディレクトリで、初期値はこの設定に`001/`を加えたものです。画面の変更は共通ライブラリの参照先には影響しません。公開先にはリポジトリのこれらのファイルを同じ相対配置で置いてください。たとえば問題名が`NurseSample001`なら、問題変数の生成URLは次のようになります。

```text
https://username.github.io/repository/001/NurseSample001.txt
```

設定を省略した場合は、後方互換性のため`https://yositomi-opu.github.io/stack_questions/`を使用します。自分で作成したincludeファイルをこのURLへ配置することはできないため、別ファイル方式を使うユーザーは自分のGitHub PagesまたはWebサーバーを設定する必要があります。`localhost`は通常Moodleサーバー自身を指すため、MoodleとWebAppが同一ホストでない限り指定しないでください。

画面右上の`English`／`日本語`ボタンで表示を切り替えられます。表示言語と、多言語対応で選んだ基本言語・展開先言語はブラウザのlocalStorageに保存され、同じブラウザ・同じURLのサイトで次回起動時に復元されます。保存済みの表示言語はサーバーの初期言語設定より優先されます。問題文、選択肢、生成XML、STACK API応答の内容は切替対象外です。

## OS別の起動

### macOS

Docker Desktop、Git、Python 3.10以降をインストールします。ターミナルでは`make setup`を実行します。Finderからは`scripts/macos/start-mcq-webapp.command`をダブルクリックでき、未設定ならsetup、設定済みならstartを自動実行してブラウザを開きます。

Homebrewが利用できる場合、Docker Desktopは次のコマンドでインストールして起動できます。

```sh
brew install --cask docker-desktop
open -a Docker
```

macOSでは`make setup`、`make start`、`make restart`、Finderからのランチャー起動時にDockerへ接続できなければ、インストール済みのDocker Desktopを自動起動し、最大120秒待ってから処理を続けます。すでにDockerが動作していればそのまま使用します。初回設定画面が表示された場合は画面の案内に従ってください。時間内に起動しなければ理由と再実行の案内を表示します。`make check`は接続診断のみを行います。`make setup`はOSを自動判別し、macOSでDocker Desktop本体が見つからない場合には上記のインストール方法を表示します。

macOSで初回のダブルクリックがセキュリティ設定により拒否された場合は、FinderでファイルをControlキーを押しながらクリックして「開く」を選択するか、ターミナルから次を実行します。

```sh
./scripts/macos/start-mcq-webapp.command
```

### Windows

1. [Python 3.10以降](https://www.python.org/downloads/windows/)をインストールします。
2. Docker Desktopをインストールし、Linux containersで起動します。
3. Gitでこのリポジトリをcloneします。
4. リポジトリ内の`scripts\windows\start-mcq-webapp.bat`をダブルクリックします。

WindowsではGNU Makeは標準搭載されていません。Makeを導入した場合は同じ`make`コマンドを使用できます。導入しない場合も、次の同等コマンドが使えます。

```bat
scripts\windows\mcq-webapp.bat setup
scripts\windows\mcq-webapp.bat check
scripts\windows\mcq-webapp.bat start
scripts\windows\mcq-webapp.bat stop
scripts\windows\mcq-webapp.bat restart
```

Windows版Maximaは必須ではありません。インストールして`MAXIMA_EXECUTABLE`を設定した場合は、ホストMaximaを優先できます。

### Ubuntu

Ubuntu ServerではGit、Python 3.10以降、GNU Make、Docker Engine、Docker Compose pluginを用意します。Dockerは[公式のUbuntu向け手順](https://docs.docker.com/engine/install/ubuntu/)でインストールし、`docker compose version`と`docker info`が成功する状態にします。

`docker info`がpermission deniedになる場合、`make check`は実行ユーザーが`docker`グループに未登録か、登録済みだが現在のセッションへ未反映なのかを判別します。未登録の場合は、dockerグループがroot相当の権限を持つことと実行予定のコマンドを表示し、確認を得た場合だけ実行します。通常版Dockerでは`groupadd`／`usermod`、`/snap/bin/docker`で検出されるSnap版では`addgroup`／`adduser`とDocker Snapの無効化・再有効化を使用します。実行後はいったんログアウトしてログインし直し、`docker info`を確認してから`make setup`を実行してください。`sudo make check`や`sudo make setup`は、リポジトリ内にroot所有ファイルを作る可能性があるため使用しないでください。

Workshop参加者が別PCのブラウザから接続する場合は、初回だけ次のように設定します。

```sh
make setup HOST=0.0.0.0 LOCALE=ja
```

ブラウザでは`http://<UbuntuサーバーのIP>:4173/`を開きます。ファイアウォールではTCP 4173だけを必要なネットワークから許可してください。STACK APIの3080番ポートはDocker Composeにより`127.0.0.1`だけへbindされ、WebAppサーバー経由で利用されます。公開サーバーでは、TLSと認証を提供するリバースプロキシを別途設置してください。

同じUbuntuホストのMoodleへログインした教員だけに公開する場合は、4173番を直接公開せず、Moodleと同じNginx経由で認証する構成を推奨します。この場合は`HOST=127.0.0.1`を使用してください。Moodle 4.5用localプラグイン、Nginx設定例、導入・確認手順は[deploy/moodle-auth/README.ja.md](../../deploy/moodle-auth/README.ja.md)にあります。これはLTIではなく、WebApp本体とMoodleを疎結合のまま保つ同一ホスト用の認証ゲートです。

### ポート変更

初回setup時に保存します。

```sh
make setup PORT=4174 STACK_API_PORT=3081
```

WebAppのログは`app/mcq-webapp/.local/service/mcq-webapp.log`に保存されます。ローカル設定・PID・ログ・取得物はGit管理されません。

## STACK用Maximaの設定

通常はDocker内のSTACK用Maximaが自動で使われるため、この節の手動設定は不要です。ホストにMaximaをインストールして直接使いたい場合だけ、STACK（`moodle-qtype_stack`）のclone先、または`stackmaxima.mac`が置かれているディレクトリを設定します。WebAppはその場所をローカル設定へ保存し、可能ならリポジトリの`dump.txt`からSTACK用Maxima実行ファイルを生成します。

STACKを持っていない場合は、GitHubから自動取得して設定できます。

```sh
python3 app/mcq-webapp/server.py --install-stack
```

既存のSTACK cloneを使用する場合は、その場所を指定します。

```sh
python3 app/mcq-webapp/server.py --setup-stack /path/to/moodle-qtype_stack
```

`stackmaxima.mac`がディレクトリ直下にある構成も指定できます。

```sh
python3 app/mcq-webapp/server.py --setup-stack /path/to/stack-maxima
```

clone先と生成した実行ファイルの場所は`app/mcq-webapp/.local-config.json`に保存されます。自動取得したSTACKと生成物は`app/mcq-webapp/.local/`に置かれ、いずれもGitにはcommitされません。設定後は通常どおりサーバーを起動すると、STACK用Maximaが優先して使われます。

利用中のMaximaがダンプ生成に対応しない場合は、設定処理は失敗せず、評価のたびにSTACKコードを通常読込する方式へ自動的に切り替わります。明示的に通常読込を選ぶ場合は`--no-dump`を追加します。

```sh
python3 app/mcq-webapp/server.py --setup-stack /path/to/moodle-qtype_stack --no-dump
```

STACKを更新した場合や`dump.txt`を変更した場合は、保存済みのclone先を使って実行ファイルを再生成します。

```sh
python3 app/mcq-webapp/server.py --rebuild-stack-maxima
```

設定とSTACKコードの読込状態は、次で確認できます。

```sh
python3 app/mcq-webapp/server.py --check
```

正常な場合は、出力に`STACK code: OK`と、使用中の`STACK読込方式`（Docker goemaxima、ダンプ済み実行ファイル、または評価時の通常読込）が表示されます。Windowsのコマンドプロンプトから手動確認する場合は、次を使用できます。

```bat
py -3 app\mcq-webapp\server.py --check
```

## 困ったとき

- macOSで「Docker Desktop本体が見つかりません」：`brew install --cask docker-desktop`で導入し、`open -a Docker`で起動します。Dockerメニューの表示後、起動完了まで待ってから`make setup`を再実行してください。
- `server.py: No such file or directory`：リポジトリのルートへ移動してから実行するか、OS別ランチャーを使用してください。
- `Address already in use`：同じポートのサーバーがすでに動作しています。ブラウザで`http://127.0.0.1:4173/`を開くか、`--reload`で再起動してください。
- clone直後の`STACK code: 未読込`：Docker権限を反映して`make setup`を実行すると、Docker内のSTACK用Maximaが自動的に使われます。ホストMaximaを使う場合だけ、`--install-stack`または`--setup-stack`で設定してください。
- `rand(...)`などが式のまま表示される：`--check`で`STACK code: OK`を確認し、サーバーを`--reload`で再起動してからブラウザを再読み込みしてください。
- ダンプ生成に失敗する：通常は評価時の通常読込へ自動的に切り替わります。手動設定では`--no-dump`を追加できます。
- macOSで「`maxima-stack`は開けません。ゴミ箱に入れますか？」と表示される：`maxima-stack`はホスト固有の生成キャッシュで、Nextcloud経由で別のMacへ同期して使うものではありません。ゴミ箱へ移して構いません。`make check`は隔離属性の付いたキャッシュを実行せず設定から外し、通常読込またはDockerへ切り替えます。
- WindowsでMaximaが見つからない：`MAXIMA_EXECUTABLE`に`maxima.bat`または`maxima.exe`の実際のパスを設定してください。

## バリアント用パラメータ

「補助パラメータ」見出し右端の「？」にカーソルを置くかフォーカスすると、共通includeを使う際の用途と実行順を確認できます。問題文の上の「補助パラメータ」欄には、`%_rk:2;` など問題変数本体より先に実行する調整値を入力します。既存XMLのメイン問題変数欄で `stack_include(...)` の前に書かれた設定を読み込み、選択肢数・正解数は画面の選択肢設定へ、それ以外はパラメータ欄へ復元します。XML側の選択肢設定はinclude先の既定値より優先します。

保存するXMLでは、メイン問題変数を次の順に出力します。

```maxima
%_MCQ_NUM_OPTS:8;
%_MCQ_NUM_COPTS:rand([2, 3, 4, 4]);
%_rk:2;
stack_include("https://example.org/001/GaussElimMatrixGivenRank-A.txt");
```

`rand([2, 3, 4, 4])` の重複値は抽選の重みとして保持します。選択肢数・正解数は選択肢設定欄で指定し、パラメータ欄へ二重に書かないでください。include先では `if not numberp(%_rk) then %_rk:1;` のような既定値の定義にすれば、同じファイルをrank違いの問題で共有できます。

パラメータはXMLの再編集用データとCSVの `config,parameters,...` にも保存されます。複数行は通常のCSV引用セルで保持します。古い再編集用データやCSVにパラメータがなければ空欄になります。ローカルCAS評価も同じ実行順を使います。問題変数欄のコピーボタンは、その欄の内容だけをそのままコピーします。パラメータは共有includeファイルには埋め込まず、各問題のXMLに保持します。問題変数を直接XMLへ保存する場合も、選択肢設定・パラメータ・問題変数本体の順です。

## ローカルCAS評価

「評価」を押すと、ローカルMaximaが次のファイルを読み込んでから問題変数と選択肢のCAS式を評価します。

- `ky_linear_algebra.mac`
- `tex_library.mac`
- `mcq_template_pre.mac`

「定義済み変数」には、問題変数欄のトップレベル代入から抽出した変数名、型、リストの`length`、評価値が表示されます。選択肢の`cas_list`は入力欄にも評価結果が表示され、`CASリスト length: 3`のように候補数を確認できます。`cas_list`の評価結果がリストでなければエラーにします。一方、型が`cas`の値は、評価結果がリストの形でも1個の選択肢として扱います。

`cas_list`をまだ評価していない場合、生成可否の検証では候補数を安全側に1件として扱いますが、選択肢数の入力値は変更しません。上限は未確定とし、評価成功後に実際の候補数から更新します。候補が足りない設定も自動で書き換えず、生成時にエラーを表示します。「評価」を押すとリスト長に応じて選択肢数の上限が更新されます。1つのパターン内にCASリスト式を複数置いた場合は、各リストを平坦化した候補リストとして生成します。

問題変数または選択肢を変更すると評価結果は「再評価が必要」になります。ランダム変数を含む場合、表示される値と`length`はその評価時点の1回分です。

このAPIは入力したMaximaコードをローカルで実行します。信頼できる問題コードだけを評価し、外部公開用サーバーとしては使用しないでください。

既存XMLの問題変数が`stack_include`でリポジトリ内の`.txt`または`.mac`を参照している場合、WebAppはローカルサーバー経由でそのファイルを優先して読み込みます。外部公開URLへ接続できない環境でも、clone済みのincludeファイルから問題文と選択肢を復元できます。CAS式を含むXMLは、読込後に問題変数と選択肢を自動評価します。 再編集用メタデータのない既存XMLでは、`%__CoptL1`／`%__Copt1L`などの正解候補と対応する`%__Wopt...`への代入を、式全体の`cas_list`として復元します。`[aa, bb]`、リスト変数、`map(...)`などを個々の`cas`へ分解せず保持し、多言語の場合は各言語の候補リストを保持します。

生成XMLでは、問題文とテンプレートの言語宣言を持つフィードバック欄に、選択済み言語の空の `[[lang]]` ブロックを直接出力します。STACKの言語認識と静的な言語検査に対応するため、言語宣言用の変数参照と重複した空タグは直接宣言1組へ置き換えます。本文のある翻訳ブロックは保持します。

## インポート前のプレビュー

画面上部の「プレビュー」で、編集中の問題をMoodleへインポートせずに表示できます。選択肢を選んで「回答を採点」を押すと、得点とフィードバックを確認できます。「解説を表示」は問題に設定された全般的な解説を表示します。

「別バリエーション」で乱数の種を変えられます。特定の種を再現する場合は数値を入力し、「この種で表示」を押してください。種を変えた直後は、再表示するまで採点できません。

プレビューには、表示時点の選択肢設定・パラメータ・編集中の問題変数を使います。別ファイル形式でも、編集中のinclude内容を反映するために公開ファイルを先に更新する必要はありません。共通ライブラリはこのclone内のファイルを使用し、表示した問題のコピーで採点します。編集後はプレビューを閉じ、再度開いてください。CASリストが未評価の場合は、先に「評価」を実行します。

- 起動中のSTACK APIが必要です。通常は `make start` で起動します。APIへ接続できない場合はプレビュー内にエラーを表示します。
- プレビュー操作はCSV・保存用XML・共有includeファイルを変更しません。
- 数式表示用のMathJaxを同梱しており、外部CDNへの接続は不要です。
- Moodleのテーマによる見た目の違いは残ります。JavaScriptを使う対話型の図（JSXGraphなど）はこのプレビューの対象外です。
- clone内に存在しないincludeは、取得できない旨を表示します。公開先で使うライブラリとclone内の版が異なる場合は、Moodle側でも最終確認してください。

## CSV / XLSX 形式

ヘッダーは付けず、`config`行は従来どおり「項目、値」の3列、データ行は「項目、型、言語、値」の4列で記述します。新規保存では`csv_schema=3`を出力しますが、従来形式のCSVも読み込めます。

保存CSVの選択肢とフィードバックは、パターン番号順に `option1C`、`option1W`、`feedback1C`、`feedback1W`（共通の場合は `feedback1`）をまとめて出力します。従来の行順のCSVも読み込めます。

現在の保存形式は **schema 3** です。Titleは `config,title,MCQ_sample` で指定し、旧 `question_id`・`id` は互換読込できます。併記時は `title` が優先され、保存時も `title` に統一します。補助パラメータ由来の `rk2` 等は必要に応じてTitleへ手動で加えます。[CSV/XLSX仕様](CSV_SCHEMA_V3.md)を参照してください。選択肢の型は `string`・`list`・互換用の`cas`、複数string候補は `ja_01`・`en_01`・`n/a_01` 等で識別します。未翻訳でもCSVは途中保存でき、XML生成時に不足を確認します。以下は旧schema 2の読込互換仕様と記述例です。

```csv
config,csv_schema,2
config,question_id,000.sample-mcq
config,mode,rb
config,num_options,2
config,num_correct,1
config,random_correct,false
config,correct_counts,"1, 2"
config,require_pairs,true
config,feedback_by_truth,mixed
config,base_language,ja
qtextL,string,ja,"次の各記述を検討せよ。__SELPROMPT__"
qvar,cas,n/a,"aa1:rand([1, 2, 3])"
option1C,string,ja,"パターン1が正解の場合の文"
option1W,string,ja,"パターン1が不正解の場合の文"
feedback1,string,ja,"パターン1に共通のフィードバック"
option2C,cas_list,n/a,"optionsL"
option2W,string,ja,"パターン2が不正解の場合の文"
feedback2C,string,ja,"パターン2の正解の場合のフィードバック"
feedback2W,string,ja,"パターン2の不正解の場合のフィードバック"
```

- 第2列の型は`string`、`cas`、`cas_list`です。`string`と`cas`は1個の選択肢、`cas_list`は評価結果のリストを複数候補として使います。`qtextL`と`feedback`では`cas_list`を使用できません。読込時は旧表記の`caslist`も認識しますが、schema 3で保存する際は`list`へ統一します。
- 第3列は言語コードです。`en`, `ja`, `fr`, `it`, `de`, `pt`, `zh`, `ko`, `ru`, `sv`を使用できます。空欄または`n/a`は言語非依存として読み込み、保存時は`n/a`へ統一します。
- 同じ項目を`n/a`と個別の言語コードの両方で定義することはできません。どちらか一方へ統一してください。
- `option1C`と`option1W`はパターン1の正解・不正解の選択肢です。同一項目・同一言語は1行だけにし、複数候補は`cas_list`で記述します。
- `feedback1`はパターン1のC/W共通フィードバック、`feedback1C`と`feedback1W`は正解・不正解別フィードバックです。パターンごとに共通と正解・不正解別を混在できます。
- `qtextL`は問題文、`qvar,cas,n/a,...`は問題変数です。問題変数は上から順に挿入し、末尾に`;`または`$`がなければ`;`を補います。CSVセル内の改行も保持します。
- `config`: 任意です。`question_id`, `mode`, `num_options`, `num_correct` を指定できます。
- `config,random_correct,true`: 正解数をランダムにします。候補は `config,correct_counts,"1, 2, 3"` のように指定します。
- `config,require_pairs,true`: 各パターンに C/W の両方を必須とし、正解・不正解の選択肢をランダムに割り当てます（既定）。
- `config,feedback_by_truth`は`false`、`true`、`mixed`のいずれかです。各`feedback...`行が実際のパターン別設定として優先されます。

正解・不正解一対モードの「行追加」は、新しい同一パターンのC行とW行を1行ずつ追加します。「追加時は正解・不正解別フィードバック」は新しいパターンの既定値です。各パターンの「正解・不正解別」で個別に切り替えられます。共通から正解・不正解別へ変えると同じ内容をC/Wへコピーします。異なるC/Wを共通へ戻そうとした場合は、内容を失わないよう変更せず警告します。

```csv
feedback1C,string,ja,"正解の場合のフィードバック"
feedback1W,string,ja,"不正解の場合のフィードバック"
```

`require_pairs=true`のCSVを読み込んだとき、`option1C`または`option1W`の片方がなければ、アプリは欠けた側の空欄行を追加して警告します。`cas_list`はローカルMaximaでリストであることと`length`を検査します。同じ項目を複数言語で指定した場合は、言語間のリスト長も一致する必要があります。

### 選択指示のプレースホルダー

初期サンプルは、選択対象を問題文側で指定する`__SELTYPE__`を使います。日本語では「間違っているものを __SELTYPE__。」「rankが1であるものを __SELTYPE__。」のように書けます。日本語の置換は「1つ選べ」「すべて選べ」、複数正解のRadio形式では「1つ選べ（正解が複数あっても1つでよい）」です。英語では `__SELTYPE__ matrices of rank 1.` のように語順を変えます。

`__SELPROMPT__` は選択対象も含む指示文を挿入します。末尾の句点・ピリオドは付かないため、`__SELPROMPT__。` や `__SELPROMPT__.` のように、問題文側で指定してください。CASText版の日本語では次の内容に置き換わります。

- Radio（rb）：`正しいものを選べ`
- Radio（rb2）：`正しいものを1つ選べ（複数ある場合も1つでよい）`
- Checkbox：`正しいものをすべて選べ`

11言語に対応しています。句読点を外しても語順は自動調整されないため、プレースホルダーの位置や前後の文章を各言語に合わせてください。`__SELPROMPT__` は選択対象が「正しいもの」である指示です。「間違っているもの」や特定の条件を指定する場合は、選択対象を問題文に書いて `__SELTYPE__` を使うか、指示文全体を自分で記述します。

### 翻訳対象文字列配列

条件によって問題文の表示を切り替える場合は、問題文の下にある「翻訳対象文字列配列」を開き、「変数を追加」を押します。変数名・長さを指定し、基本言語で各項目を入力します。変数名は英字で始め、半角英数字とアンダースコアを使い、他の問題変数との重複を避けてください。

問題文には `{@labels[index]@}` のように書きます。添字は1から始まり、問題変数で計算した値を使えます。長さを縮めると、末尾の項目が全言語から削除されます。

基本言語を切り替えると、その言語の表示文を編集できます。ファイル翻訳と自動翻訳では各項目を別々に翻訳します。翻訳途中でもCSVに保存でき、XMLを生成する前に選択した言語の表示文をそろえます。固定の文言は問題文に直接書くと、問題文と一緒に翻訳されます。

Open **Translatable string arrays** and select **Add variable** to enter a name, length, and items in the base language. Use a reference such as `{@labels[index]@}` in the question. Indices start at 1. Each item is translated separately.

### AI APIによる自動翻訳

初めて使う場合は [APIキーの取得・登録ガイド（日本語 / English）](ai-guide.html) を参照してください。「AI設定」からも開けます。各社の取得手順、モデルID、料金確認、登録・削除、エラー時の確認事項を掲載しています。

ローカル版では「AI設定」にOpenAI（ChatGPT）、Claude、GeminiのAPIキーとモデルIDを登録し、「自動翻訳」を押すと、チェックした展開言語を順番に翻訳して反映します。各社のAPIで利用権限があり、構造化JSON出力に対応したモデルを指定してください。チャット画面へのログインだけでは利用できず、各社のAPI利用設定・課金条件が適用されます。

問題文・問題文用変数の表示文・言語依存の選択肢・フィードバックを選択したAIへ送信します。問題変数の定義やAPIキーを翻訳本文へ含めることはありません。内部では1言語・最大4行ずつに分割し、1言語の全結果の検証が済んでから反映します。数式・STACK埋込・プレースホルダー・HTMLタグはアプリ側で保持し、AIにはその間の文章だけを返すよう依頼します。文全体を文脈として渡し、空の文章欄も使って語順を調整できますが、数式・タグ自体の並び順は維持します。返された文章と元の数式等を結合し、文章欄の欠落・不正な構文追加・空の翻訳を検査します。不一致の場合は言語・バッチ・項目を表示して止めます。翻訳の意味や正誤判定まで保証する検査ではないので、内容を確認してください。

「停止」や通信エラーでも完了した言語は保持します。同じ画面・同じ原文で「自動翻訳」を押すと未完了言語から再開し、すべて完了している場合は全言語を再翻訳します。原文を変更すると再開履歴をリセットします。ブラウザ再読込前にはCSVを保存してください。停止時点で送信済みのAPI呼出しはサーバー側で終了するまで続く場合があり、課金の取消しにはなりません。自動で何度も再試行することはありません。

APIキーはWeb配信領域・リポジトリ外の `~/.config/stack-mcq-webapp/ai.json` に所有者だけが読み書きできる権限で保存します（暗号化保管ではありません）。画面には登録有無だけを返し、CSV/XMLに含めません。キー欄の空欄は既存キーを維持し、「保存キーを削除」で削除できます。環境変数 `OPENAI_API_KEY`、`ANTHROPIC_API_KEY`、`GEMINI_API_KEY` も利用でき、保存キーがあればそちらを優先します。環境変数のキーは画面から削除できません。

この機能はサーバー端末の `http://localhost:4173/` または `http://127.0.0.1:4173/` から利用します。LAN経由やGitHub Pagesには提供しません。更新後は `make restart` でサーバーを再起動してください。APIを使わない翻訳JSONファイルの読込は、ローカル版・GitHub Pagesの両方で利用できます。APIキー登録を公開サイトで提供するには、認証やキー管理を備えた別のサーバー実装が必要で、commit/pushだけでは有効になりません。

API仕様: [OpenAI](https://developers.openai.com/api/docs/guides/structured-outputs)、[Claude](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)、[Gemini](https://ai.google.dev/gemini-api/docs/structured-output)。

### APIを使わず、ファイルで翻訳

1. 展開する言語にチェックを入れ、「ファイルで翻訳」を開きます。「今回の翻訳先」は標準の「選択した全言語（一括）」を使います。
2. 「翻訳指示をコピー」でAIのチャットへ渡すか、「翻訳指示文をダウンロード」でテキストファイルを保存してAIへ添付します。
3. AIに、画面への長い出力ではなく、全対象言語を収録したダウンロード可能なUTF-8の `mcq-translations-all.json`を作成してもらいます。ファイルを生成・ダウンロードできるAI環境が必要です。
4. 完成したファイルをダウンロードし、「JSONをアップロード」で1回選択すると全言語を一括反映します。反映後は編集画面の訳文を確認してください。

量が多い場合は、AIが内部で分割して最後に1つのファイルへ結合するよう依頼します。それでも完了できない場合に限り「今回の翻訳先」で個別の言語を指定できます。部分ファイルも読み込めますが、未収録の対象言語を表示します。他の言語の翻訳は保持されます。

回答は `{"translations":{"en":{"question_text":"…","rows":[…]}}}` のような翻訳結果だけのJSONです。Markdownのコードブロックや説明文はファイル内に含めません。原文付き・複数言語の従来JSONも、候補と翻訳がそろっていれば読み込めます。依頼の欄は読取専用で、翻訳結果を貼り付ける操作は廃止しました。

ファイルへの出力もAIの生成制限をなくすものではありません。また、ファイルが完成していてもAIが数式の区切りなどを変更する場合があります。依頼には保存前の照合手順を含めていますが、保持を保証するものではありません。アプリは4MBまでのJSONについて、構文・各言語の問題文・必要な候補ID・翻訳漏れ・保護する数式やタグを検査し、どれかが不正ならファイル全体を反映しません。原文を変更した後は、必要な言語の翻訳をすべて更新するまでXML生成を保留します。翻訳の意味の正確さは編集者が確認してください。

この方式はAPIキー不要で、GitHub Pagesなどの静的な公開Webサイトでも動作します。選択したJSONはブラウザ内で読み込み、サイトのサーバーには送信しません。外部AIへの送信は、利用者が依頼を渡す際に行います。

CAS式の問題文・選択肢・フィードバックも翻訳依頼に含めます。式内の人が読む文章だけを翻訳し、変数名・関数名・数式・プレースホルダーを保持した式全体を返す方式です。反映時もCAS式／CASリストの型を維持します。「言語に依存しない」項目は翻訳対象外です。依頼の作成だけで、既存の他言語のCAS式を日本語で上書きすることはありません。

多言語の選択肢とフィードバックは、言語を追加フィールドにします。

```csv
option1C,string,ja,"日本語"
option1C,string,en,"English"
feedback1,string,ja,"日本語のフィードバック"
feedback1,string,en,"English feedback"
```

## ランダム化

命題パターンを STACK/Maxima の `random_permutation` で並べ替えます。その先頭から `num_correct` 個を C 文による正答パターンにし、続く `num_options - num_correct` 個を W 文による誤答パターンにします。同一パターンの C/W が同じ問題内に同時出現することはありません。

## 正解・不正解を固定するモード

数学問題など、パターンごとに C/W の対を作らない場合は、画面の「各パターンは正解・不正解1対以上を必須とする」をオフにするか、CSVに次を書きます。

```csv
config,require_pairs,false
```

このモードでは画面が「正解選択肢」と「誤答選択肢」の2表に分かれます。各行でパターン番号、候補、フィードバックを編集します。複数候補は`cas_list`で記述します。

```csv
option1C,cas_list,ja,"[""正解候補1"",""正解候補2""]"
feedback1C,string,ja,"パターン1のフィードバック"
option2W,cas_list,ja,"[""誤答候補1"",""誤答候補2""]"
feedback2W,string,ja,"パターン2のフィードバック"
```

CSV/XLSXはパターン、正解・不正解、言語を列として検査しやすいため、入力形式として維持しています。Markdownは説明文や利用ガイドに使用します。

### 正解・不正解の入れ替えと評価ログ

正解・不正解一対モードでは、各パターンの「正↔不」でそのパターンを、表の上の「全体：正↔不」で全パターンの選択肢とフィードバックの内容を入れ替えられます。正解・不正解の表示位置は維持します。両側の候補行数が異なる場合は、入れ替え後の候補数に合わせて各側の行数が変わります。全言語の選択肢とフィードバック、入力形式をまとめて保持します。共通フィードバックはそのままです。もう一度押すと元に戻ります。CAS評価結果はクリアされるので必要に応じて再評価してください。問題文の選択条件は自動変更しません。

問題変数やCAS選択肢の評価に失敗すると「評価ログ（エラー詳細）」が開きます。Maximaの出力と、評価に送ったコードを行番号付きで確認できます。include先で起きたエラーはログのファイル名も確認してください。Maximaが行番号を出さないエラーもあり、問題箇所の自動特定を保証するものではありません。

構文エラーでは、文末の `;`／`$`、引用符、括弧、コメントの閉じ忘れを調べ、推定原因と評価コード内の行・内容を表示します。複数行の式を考慮し、各行へのセミコロン追加は行いません。内部の評価マーカーを除いたエラー出力を先に表示し、元の出力は「Maximaの生ログ」から確認できます。推定は簡易的なものであり、include先や複雑な構文では該当行を特定できないことがあります。

フィードバック欄の「正解・不正解別」は、オンにすると両者のフィードバックを個別に設定できます。「言語に依存しない」は、そのフィードバックを多言語翻訳の対象外にします。各チェック欄にカーソルを合わせると説明を表示します。

### 特殊選択肢と採点方式

「形式」の下で「選択肢に正解はない」「わからない」を追加できます。既定ではどちらもオフです。通常の選択肢数には含めず、末尾へ追加します。「選択肢に正解はない」の正誤は設定された正解数が0かどうかで決まり、「わからない」の得点は0です。

Checkboxのときだけ、形式の右に採点方式を表示します。Radioは従来方式に固定して正解1点・不正解0点とし、Checkboxへ戻すと選んでいた方式を復元します。採点方式は `1: Jaccard`（従来・既定）、`2: MTF`、`3: φ係数`、`4: CFG` から選択します。設定はXMLのメタデータとCSVの `config,nocorrectopt`、`config,noidea`、`config,scmethod` に保存されます。旧CSV/XMLでは既定値を使います。手書きの問題ではpreテンプレート読込後に `%__mcq_scmethod:3;` などを指定してください。

通常の正解候補数を `cN`、不正解候補数を `wN`、選んだ正解候補数を `cAN`、選んだ不正解候補数を `wAN` とすると、部分点の計算式は次のとおりです（ATCM 2022論文 §2.4）。

| 番号 | 方式 | 計算式 |
| --- | --- | --- |
| 1 | Jaccard | `cAN/(cN+wAN)` |
| 2 | MTF | `(cAN+wN-wAN)/(cN+wN)` |
| 3 | φ係数 | `(cAN*(wN-wAN)-(cN-cAN)*wAN)/sqrt(cN*wN*(cAN+wAN)*(cN+wN-cAN-wAN))` |
| 4 | CFG | `2*(cAN+wN-wAN)/(cN+wN)-1` |

部分点を無効にしている場合は従来どおり `sc=0` です。φ係数の分母が0になる全選択・未選択などでは0とします。通常の正解候補が0のときは、完全正答なら1、そうでなければ0とし、ゼロ除算を避けます。特殊選択肢に関する既存の0点判定も維持します。Radio形式で正解を1つ選んだときの満点処理など、PRTの分岐は変更しません。

**負点について:** φ係数・CFGの `sc` は負になる場合があります。検証したSTACK APIでは `sc=-1` がフィードバックに表示されても最終得点は0%でした。この変更だけでは、Moodleの成績に負点が記録されることは保証できません。最終得点として負点を使う場合は、STACK／Moodle側の採点処理・問題動作の対応が別途必要です。

### コピーとファイル選択

問題変数欄の右上、CSV／XML表示画面の右上にある重なった紙のアイコンでコピーできます。コピー成功は画面内で通知します。自動コピーが許可されない環境では別の方法を試し、それも使えない場合は選択済みの内容を表示して、⌘C／Ctrl+Cでコピーできるようにします。

「読み込み」は対応ブラウザのファイル選択機能を使い、CSVとXMLそれぞれの前回フォルダをブラウザに記憶させます。非対応ブラウザやHTTP等で機能が制限される場合は通常のファイル選択画面を使います。その場合の初期フォルダはブラウザ／OSに依存します。CSVメニューではXLSX・XLS・TSVも読み込めます。「保存」はブラウザのダウンロード設定に従います。

ローカル版の見本一覧は現在のファイルから取得します。GitHub Pages等の静的公開では `samples-index.json` の一覧を使います。静的版へ見本を追加する場合は、この一覧も更新してください。

### プレビューの言語切替

プレビューの「解説を表示」の右にある「言語」で、編集画面の多言語設定で選択した言語を切り替えられます。基本言語から開始し、切替時は同じ乱数の種で再生成します。前の回答・採点結果は消去し、以降の採点も選択した言語をAPIへ渡します。編集内容や保存用XMLの基本言語は変更しません。翻訳は自動生成されないため、各言語の問題文・選択肢・フィードバックをあらかじめ用意してください。

### STACK形式の問題文をCAS式へ変換

文字列形式の問題文に `{@a@}` のような埋め込みがある場合、XML生成・プレビュー・include生成時に内部で自動変換します。入力欄とCSV・XML再編集用データは元の記法と文字列形式を保持するため、通常は変換ボタンを押す必要はありません。

問題文の「変換」は、現在表示している言語の文字列形式の問題文を対象に、`{@a@}` を `stack_disp(a, "i")` に置き換え、前後の文章を `sconcat(...)` で連結するCAS式に変換します。変換後は入力形式もCAS式になります。ボタンにカーソルを置くかフォーカスすると説明を表示します。

例えば `値は {@a@}。__SELTYPE__` は `sconcat("値は ", stack_disp(a, "i"), "。__SELTYPE__")` になります。既存のLaTeX数式環境内の埋め込みには数式環境を追加しません。文章・HTML・選択指示のプレースホルダーを保持し、文章の改行は通常の文字列形式と同様に `<br>` にします。CASTextの条件分岐などのブロック構文は変換対象外です。対応しない入力や閉じ忘れは、元の問題文を変えずに通知します。

問題文の見出しには「問題文」「？」「地球アイコンと現在の言語」「挿入」「変換」「文字列／CAS式」を1行に並べています。CAS式欄には `qtext: sconcat(...);` という代入文ではなく、右辺の `sconcat(...)` だけを入力してください。

問題変数の評価ボタンは見出し右側にあります。間の「？」で選択肢設定・パラメータとの関係を確認できます。別ファイル保存とURLベースは問題変数の下にまとめています。チェック横の「？」で公開先の指定方法を確認してください。XMLとincludeは個別に保存し、includeはXMLが参照する公開URLに配置します。

`make setup` と起動処理では、設定されたイメージタグがローカルにあれば再利用します。初回やタグ変更時は不足するイメージを取得します。同じタグで公開された更新を取り込みたい場合は、`docker compose -p stack-mcq-webapp -f deploy/stack-api/compose.yaml pull` で明示的に取得し、`make restart` を実行してください。


XMLには、アプリ用の編集形式・設定を読めるJSONコメント `MCQ_WEBAPP_EDITOR_V1` として保存します。選択肢ごとの `input_type`（`string`／`cas`／`cas_list`）、フィードバックの形式、言語非依存の設定などを確認・編集できます。問題文・選択肢・フィードバック・問題変数の本文はこのコメントに重複保存せず、XML本体または取得したincludeから復元します。旧Base64形式のメタデータ付きXMLも引き続き読み込めます。

XML読込時は実際の定義を優先し、編集形式と整合する項目だけ元の入力形式へ戻します。例えば、文字列選択肢から生成した `[castext("文章")]` は「文字列」の文章へ戻します。直接編集で複雑な式や複数候補に変わった場合は、無理に文字列化せずCAS式／CASリスト式を保持し通知します。同じパターン・正誤に複数の編集行をまとめた場合も、分割を推測せず候補リストとして復元します。パラメータ等の設定は引き続きコメントから復元します。JSONコメントを直接編集するときは、コメント区切りやCDATA終端を壊さないよう、アプリが出力したエスケープを維持してください。

CSV・XML・見本の読込完了後は問題変数を自動評価します。評価に失敗しても読み込んだ内容は保持され、評価ログで原因を確認できます。

正解・部分正解・不正解の標準フィードバックは、通常版・CASText版ともSTACKの `commonstring` ブロックを使用し、表示言語の言語パックから記号とメッセージを取得します。Moodleの多言語コンテンツフィルタは不要です。

### CASText版テンプレート

バージョン0.8では `001.MCQ_cas-rb.xml`／`001.MCQ_cas-cb.xml` と `mcq_template_*_cas.mac` を使用します。旧ファイルの `castext_template,false` は読み込めますが、通常版へ切り替える設定としては使用しません。新しく保存するCSV・XMLではCASText版を指定します。

従来の問題文の `sconcat(...)`、標準的な `tex1`／`tex2`／`stack_disp` は可能な範囲でCASText本文へ変換します。独自処理や動的式は保持するため、読込後にプレビューで確認してください。文字列は本文だけを入力し、外側の引用符や `castext()` は付けません。

### テンプレートの上限と一対モード

ルートの `001.MCQ-cb.xml`／`001.MCQ-rb.xml` とCASText版の `001.MCQ_cas-cb.xml`／`001.MCQ_cas-rb.xml` を編集元とします。`MCQ_TEMPLATE_LIMITS_BEGIN` コメント付近の上限と、対応するPRTノードを一致させてください。同じ版のRadio・Checkboxは同じ上限にします。共通pre/post/fvarの処理も、その上限まで対応している必要があります。

ローカルWebサーバーは `/templates/` への要求にルートのXMLを直接返すため、変更後にページを再読み込みすると反映されます。別の上限JSONを二重管理する必要はありません。`make setup`／`make start`／`make restart` ではPRTとの整合性を検査し、静的配信用コピーも同期します。コピーだけ更新する場合は `python3 scripts/sync_mcq_templates.py` を実行します。

正解・不正解一対では、1パターンを1つの文脈として扱います。登録された全パターンをMaxima側でランダムに並べ替え、先頭から必要数を正解側、その続きから必要数を不正解側に割り当てます。各文脈から1候補ずつ出題するため、表示選択肢数は登録パターン数以下にします。正解数の重み付き指定は維持されます。

生成XMLでは、一対・通常の両モードとも、パターンごとに `opt1C`／`msg1C`、`opt1W`／`msg1W` などを定義します。各定義の `%__mcq_lang([["ja", ...], ["en", ...]], %_STACK_LANG)` で言語を選び、候補一覧 `%__mcq_Csource`／`%__mcq_Wsource` とフィードバック一覧には変数名だけを並べます。単独候補は `[opt1C]`、候補リストは `opt2C` のように渡し、CASText内部のリスト構造は展開しません。抽出結果は `%__mcq_Cpatterns`／`%__mcq_Wpatterns` 等を通してテンプレートへ渡します。`MCQ_CHOICES_BEGIN`〜`MCQ_CHOICES_END` はアプリが更新する範囲なので、コメントを保持してください。旧形式のXMLも読み込めます。一対でない場合は言語選択済みの候補リストをテンプレートへ渡し、同一パターンから複数候補を出題できます。

問題記録（`questionnote`）は、使用するテンプレートの記述をそのまま保持します。問題タイトルによる上書きは行いません。過去にタイトルだけの問題記録で保存したXMLは、更新後のアプリで読み込み直してXMLを保存すると、現在のテンプレートの問題記録で生成されます。


選択肢・フィードバック・問題文をCAS式から文字列（CASText）へ変更すると、静的な `castext("…")` は外側の関数と引用符を外し、Maximaのエスケープを1段戻します。`sconcat`、標準の `tex1`／`tex2` などは文章と `{@…@}` に変換します。既存の `{@…@}` や文章中の関数名は保持します。通常版からこの変換を行った場合はCASText版を自動で有効にします。CASリストや安全に変換できない式は内容・型を保持し、通知します。同じ入力欄の複数行は、すべて変換できる場合だけ変更します。

CASText版では、フィードバックのCAS式が `castext("…")` のように文字列を直接包む場合、本文だけを文字列（CASText）として編集できます。CSVには本文と文字列型を保存し、XMLでは再び `castext("…")` に包みます。変数や計算式を引数とする `castext(message)` などはCAS式のまま保持します。

### 選択肢とフィードバックの入力形式

選択肢は「文字列」「CAS式」「リスト」、フィードバックは「文字列」「CAS式」です。CASText版では文字列をCASText本文として扱います。静的な `castext("…")` や変換可能な `sconcat(...)` は本文だけを編集します。直接記述した選択肢リストでは、数式要素を `{@式@}` に変換し、例えば `["説明{@aa@}", matrix([1,2])]` は `["説明{@aa@}", "{@matrix([1,2])@}"]` と表示します。XML出力では文字列要素を個別に `castext(...)` に包みます。

`optionsL`、`ListAL1`、`makelist(...)` などは画面では「CAS式」と表示します。既存ファイルのリスト指定、または問題変数内のリスト定義から複数候補としての扱いを保持します。互換性のため、CSV schema 3ではリストを返す式を `list` として記録します。旧 `cas_list` も読込できます。変数名の参照先は自動で書き換えません。`makelist` の本文が定数文字列だけの `sconcat` なら変換しますが、ループ変数を使う式などは評価タイミングを変えないよう保持します。リストの各要素が適切な文字列／CASTextかは編集者が確認してください。参照先が外部includeにある場合は既存のリスト指定を保持してください。

生成XMLでは、正解側の `opt1C`・`msg1C`・`opt2C`・`msg2C`…をまとめた直後に、不正解側の `opt1W`・`msg1W`・`opt2W`・`msg2W`…を配置します。出題用の参照設定はその後に続きます。

生成XMLの `opt番号C`／`opt番号W`／`msg番号C`／`msg番号W`（および候補番号接尾辞付き変数） は自動生成用の変数名です。問題変数や補助パラメータで同名を定義しないでください。XMLを直接編集した場合は、各変数の言語別定義を優先して読み込みます。旧形式の `CsourceL`／`WsourceL` を含むXMLも引き続き読み込めます。


## CASText実験ビューア

ローカル版を起動後、[CASText Viewer](http://localhost:4173/castext-viewer.html) を開くと、問題を作成せずにMaximaの式とCASTextを確認できます。別のPCから使う場合は、localhostをWebAppサーバーのアドレスに置き換えてください。既存のSTACK APIとWebAppサーバーを使い、追加のDockerやポートは不要です。

「変数・関数定義」に `a:3;`、`ct:castext("値は {@a@} です");` などを記述し、「確認する式」に `ct`、`listp(ct)`、`matrix([1,a],[0,-1/4])` などを1欄に1式ずつ入力して「実行」を押します。各式の描画結果、`string`による内部表現、`listp`・`stringp`の結果が表示されます。確認する式は最大30個で、空欄は無視します。定義は通常のMaxima文なので末尾にセミコロンが必要です。

描画結果はSTACKの `{@式@}` に相当します。CASTextのリスト全体を渡すと内部構造を含む数式として表示される場合があるため、各要素の描画を確認するときは `optionsL[1]` などを指定してください。内部表現欄は数式処理をせず文字列として表示します。CASText自体も内部でリストになるため、`listp`だけでは選択肢リストとの区別はできません。

描画言語（11言語）と乱数の種を指定できます。日本語・英語の画面表示切替、見本、クリア、式の追加・削除、エラーログに対応しています。入力はこのビューア専用のブラウザ保存領域へ自動保存し、問題編集アプリの入力とは共有しません。エラーがある場合は全体の評価が失敗し、以前の結果は表示しません。対話型の図は対象外です。


### 共通ライブラリの選択

問題変数の下の「共通ライブラリ」で、必要な分割ライブラリを選択できます。
各項目は短い名称で横並びに表示し、マウスオーバーまたはキーボードのフォーカスでファイル名と関数・設定の概要を確認できます。
選択したファイルだけをXMLの問題変数より前で `stack_include` します。条件式による読込制御は使いません。
「旧一括版」は互換用の `ky_linear_algebra.mac` です。分割版を選ぶと旧一括版が外れ、旧一括版を選ぶと分割版が外れます。

新規画面とクリア後は未選択です。設定のない旧CSVは従来どおり旧一括版を選択して読み込みます。
CSVの `config,include_libraries` にファイル識別子とURLのJSONオブジェクトを保存します。空の `{}` は読込なしを明示します。
XMLは実際のinclude文を優先してチェック状態を復元します。
問題変数・補助パラメータに直接書いた、対象ファイルの独立したinclude文も認識し、重複出力を避けます。
そのチェックを外すと対応するinclude文を除去します。コメント内や `if` 内のincludeは自動編集しません。

共通ライブラリの既定URLはサーバーのリポジトリURL設定を使い、問題変数の別ファイル保存用「URLベース」とは独立しています。
別ファイル保存時も、チェックで追加した共通ライブラリは外側のXMLで読み込みます。
問題変数の評価でも同じ選択を使うため、更新後は `make restart` でサーバーを再起動してください。

## FAQ：Maximaで evaluate.mac が見つからない

`make setup` や問題変数の評価時に、次のようなエラーが出る場合があります。

```text
file_search1: /workspace/app/mcq-webapp/.local/docker-evaluation/.../evaluate.mac not found in file_search_maxima.
```

Mac側で生成した評価ファイルをDocker内から参照できない状態です。cloneを移動・作り直した後など、既存コンテナの共有フォルダが古い状態になっている場合は、**今後使用するcloneのルート**で次を実行してください。

```sh
make repair-docker
```

WebAppを停止し、現在のcloneを共有するようSTACK API・Maximaコンテナを再作成して、WebAppを起動し、Maxima評価まで確認します。取得済みイメージは再利用し、問題ファイル・Git履歴・保存設定は削除しません。コンテナ内の一時状態は失われます。ブラウザの未保存の入力は先に保存してください。復旧中はプレビュー・評価が一時的に利用できません。

通常の再起動は `make restart` です。`repair-docker` は共有状態を作り直す必要がある場合に使います。複数cloneは同じDockerプロジェクト名を使うため、利用するcloneを決めて実行してください。直らない場合はDocker Desktopのファイル共有設定とアクセス権を確認し、診断ログを調べてください。

## 問題バンクから開いた場合 / Opened by qbank

「保存して終了（問題バンクへ戻る）」またはXML保存で、編集を問題バンクへ返し、受理後にタブを閉じます。単独起動の保存はファイル出力です。競合時は編集を残し、XMLのローカル退避も可能です。問題バンク側の作業ZIPは別途保存してください。MCQで入力・PRTを変更して返却する場合は最新版のqbankが必要です。

Save and close / XML Save returns edits only for qbank sessions, closing after acceptance. Standalone saving downloads a file. On conflicts the tab remains open and a local XML copy is available. Save the bank project ZIP separately. Update qbank to return MCQ structural edits.


## 起動時の案内

`make setup`・`make start`・`make restart` は作問アプリを起動し、最後に共通の [作問アプリ一覧](http://127.0.0.1:4173/authoring.html) のURLを表示します。一覧からMCQ・PRT Tree/Chain・STACK Edit・Parsons・True/Falseを選べます。`MCQ_WEBAPP_PORT`、`PRT_WEBAPP_PORT`、`STACK_EDIT_PORT`、`PARSONS_WEBAPP_PORT`、`TF_WEBAPP_PORT`を変更している場合は、表示されたURLに実際のポートを反映します。起動済みの設定を変更した場合は、各画面の作業を保存してから再起動してください。

ターミナルのメッセージは `LC_ALL` → `LC_MESSAGES` → `LANG` の優先順で選び、日本語は日本語、それ以外は英語で表示します。環境変数が未設定ならOSのロケールを使います。保存済みのアプリ画面言語とは別です。

Macの対話端末では、全アプリの起動成功後に一覧をブラウザーで開くか1回だけ確認します。`y` / `yes` / `はい` で `open URL` を実行し、Enterのみ・`n`では開きません。非対話実行・リダイレクト時、`make status`・`make stop`では確認しません。ブラウザーを開けなくても起動済みアプリはそのまま利用できます。Mac実機での確認は未実施です。


## Startup guidance

`make setup`, `make start` and `make restart` start the authoring apps and print the common [authoring index](http://127.0.0.1:4173/authoring.html) URL after successful startup. Choose MCQ, PRT Tree/Chain, STACK Edit, Parsons or True/False there. Custom `MCQ_WEBAPP_PORT`, `PRT_WEBAPP_PORT`, `STACK_EDIT_PORT`, `PARSONS_WEBAPP_PORT` and `TF_WEBAPP_PORT` settings are included in the printed URL. Save editor work before restarting after changing running ports.

Terminal messages follow `LC_ALL`, then `LC_MESSAGES`, then `LANG`: Japanese for ja locales, English otherwise. If these are unset, the OS locale is used. This is independent of the saved editor UI language.

On an interactive Mac terminal, one final prompt offers to open the index after all apps start successfully. `y`, `yes` or `はい` runs `open URL`; Enter or `n` leaves the browser closed. Noninteractive/redirected runs, status and stop do not prompt. A browser-open failure leaves the running apps available. Actual Mac operation remains unverified; prompt behavior has automated coverage.


True/False作問は正誤別の主張追加削除、言語依存の指定、多言語展開、CSV/XML・作業ZIP保存に対応します。[TF利用案内](../tf-webapp/README.md)を参照してください。

### 共通ライブラリーのBase URL / Shared library Base URL

問題変数欄に `stack_include Base URL` を表示します。「変更」で新しいURLを入力し、必須・選択中のライブラリーの取得確認に成功した場合だけ保存します。キャンセルや確認失敗では設定を変更しません。問題変数を別ファイルへ保存するURLベースとは別の設定です。共通Base URLはCSVとXMLの編集情報に保存します。

The question-variable section shows a read-only `stack_include Base URL`. Use Change to check the required and selected libraries before saving a new URL. Failed checks and cancellation preserve the setting. This is separate from the URL for external question-variable files. CSV and XML editing metadata preserve the shared Base URL.
