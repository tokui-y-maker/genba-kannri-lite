# genba-kannri-lite (現場HUB風 MVP)

Next.js + Prisma + PostgreSQL で作成した業務管理アプリMVPです。案件を中心に予定・日報・写真を紐づけて管理できます。

## 実装済み機能
- 認証（NextAuth Credentials。将来Google Provider追加しやすい構造）
- ダッシュボード
  - 今日の予定
  - 期限超過案件（赤表示）
- 案件管理
  - 一覧/詳細
  - 完了予定日超過セルの赤表示
  - 共有URLコピー
- 予定管理
  - 一覧/詳細
  - 詳細画面で複製（日時変更）
  - 住所からGoogleマップ遷移
- 日報管理
  - 日付、案件、作業内容、休憩時間（5分刻み）
  - 写真アップロード（ローカル保存）
  - 開始/終了時刻の入力を環境変数でON/OFF
- 権限
  - ログイン必須
  - ADMINは全件、MEMBERはProjectMemberに紐づく案件のみ閲覧
- API
  - `/api/projects`, `/api/projects/[id]`
  - `/api/schedules`, `/api/schedules/[id]`
  - `/api/reports`, `/api/reports/[id]`

## セットアップ
```bash
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
npm run dev
```

## 環境変数
`.env.example`
- `DATABASE_URL` : PostgreSQL接続文字列
- `AUTH_SECRET` : NextAuth secret
- `NEXT_PUBLIC_ENABLE_REPORT_TIME` : `true` で日報の開始/終了時刻入力を表示

## ログイン（seed）
- 管理者: `admin@example.com` / `password123`
- 担当者: `worker@example.com` / `password123`

## テスト方針
- 現状は `zod` バリデーションのunit testを追加（Vitest）。
- 次段階でE2E（Playwright）を追加し、
  - ログイン
  - 予定複製
  - 日報登録（画像添付）
  - 期限超過赤表示
  を回帰対象にする想定。

## 将来拡張
- NextAuth に Google provider 追加
- 画像保存を local からS3 adapterへ差し替え
- ロールごとの編集権限詳細化
