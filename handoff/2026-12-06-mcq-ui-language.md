# 2026-12-06 MCQの表示言語切り替え

- 表示言語セレクターのinputイベントでも即時反映し、通常のDOM翻訳で選択値を書き戻す処理を廃止。
- Chromiumで旧版の「input後のDOM更新で英語選択が日本語へ戻る」ケースを再現。修正版でinput、キーボード、再読込、問題本文保持を確認。
- browser_mcq_ui_language.cjs、test_translation_files.cjs、JS構文と差分チェック成功。利用者のChrome環境そのものは未確認。
