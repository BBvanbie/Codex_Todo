# Current Status

最終更新: 2026-02-13

## 概要
- Todo Webアプリの初期開発環境を構築済み（React + TypeScript + Vite）。
- 最低限のTodo機能を実装済み（追加・完了切替・削除）。
- データ保存は `localStorage` を使用。

## 実装済み機能
- タスク追加（空文字は無効）
- タスク完了状態の切替（checkbox）
- タスク削除
- 未完了件数の表示
- 再読み込み後のデータ復元（`STORAGE_KEY = "todo-app-items"`）

## 実行コマンド
リポジトリ直下で実行:

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

備考:
- ルート `package.json` は `web` 配下のスクリプトを委譲実行する構成。
- 環境によっては PowerShell ポリシーの影響で `npm.cmd run dev` が必要。

## 主なファイル
- `package.json` (root): `web` へのスクリプト委譲
- `web/package.json`: Vite/React プロジェクト設定
- `web/src/App.tsx`: Todoロジック本体
- `web/src/App.css`: コンポーネントスタイル
- `web/src/index.css`: グローバルスタイル

## Git状態（要コミット）
- `web/` 一式を追加済み（新規プロジェクト）
- `web/src/App.tsx`, `web/src/App.css`, `web/src/index.css` を変更済み
- ルート `package.json` を新規追加

## 次の候補
- フィルタ機能（全件 / 未完了 / 完了）
- 並び替え・期限・優先度
- テスト導入（Vitest + React Testing Library）
