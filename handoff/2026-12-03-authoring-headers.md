
## 2026-12-03 作問アプリのタイトルと上部メニューを統一

- MCQ・TF・定型PRT・Parsonsを「STACK問題作成（種類）」／「STACK Question Editor (種類)」に統一。新規、CSV、XML、プレビュー、作業ZIP、アプリ一覧、表示言語の順に揃えた。問題バンク連携の適用ボタンも維持。
- 一覧をMCQ・TF・Parsonsの上段と、定型PRT・一般STACK Editの下段に配置。カスタムポートを一覧と各アプリの間で引き継ぐ。
- MCQの作業ZIPはCSVと生成可能なXMLを保存する。Parsonsのプレビューは既存の並べ替え・順序条件の確認をダイアログで開く。
- Chromiumで4アプリの日英タイトル、CSV保存、ZIP保存、プレビュー、一覧リンクからの往復、狭幅表示を確認。TFの既存ブラウザーテスト2件も成功。定型PRTのPython25件、TF19件、Parsons4件、STACKプレビュー8件、MCQ翻訳JSON、一覧URLテスト、JS構文・差分チェック成功。外部STACK応答はブラウザーテストで模擬。Moodle実機は未確認。
