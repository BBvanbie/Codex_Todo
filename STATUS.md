# Current Status

最終更新: 2026-02-13

## 概要
- Todoアプリは `React + TypeScript + Vite` で構築済み。
- UIはダッシュボード型（サイドバー / ヘッダー / カード）に更新済み。
- データは `localStorage`（キー: `todo-app-items`）に永続化。

## 実装済み機能
- タスク追加（タイトル + 期限必須）
- タスク編集（タイトル / 期限）
- タスク削除
- 未完了 / 完了エリア分割表示
- 未完了タスクを期限昇順で表示
- 検索（タイトル部分一致）
- スワイプ操作
  - 左スワイプ: `Edit` / `Delete`
  - 右スワイプ: `Complete`
  - PCでもドラッグで動作
- 完了時演出
  - `congratulation!` 表示
  - クラッカーアニメーション
- 完了タスク一括削除
- 達成率表示（完了エリア下に常時表示、進捗バー付き）

## 実行コマンド
リポジトリ直下で実行:

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

補足:
- ルート `package.json` は `web` 配下のスクリプトを委譲実行。
- PowerShell環境によっては `npm.cmd run dev` が必要。

## 主要ファイル
- `package.json` (root): `web` へのスクリプト委譲
- `web/src/types.ts`: Todo型定義
- `web/src/App.tsx`: アプリ本体ロジック（CRUD / スワイプ / 祝福演出 / 達成率）
- `web/src/App.css`: ダッシュボードUIスタイル
- `web/src/index.css`: 最小グローバルスタイル

## Git状況
- 現在ブランチ: `main`
- リモート: `origin` = `https://github.com/BBvanbie/Codex_Todo.git`
- 最新コミット: `c753425` (`feat: build todo dashboard with swipe actions and progress`)
- `main` と `origin/main` は同期済み（確認済み）

## 次の候補
- カテゴリ / 優先度の実データ化
- 達成率カードに「本日目標」と残タスク表示を追加
- テスト導入（Vitest + React Testing Library）
