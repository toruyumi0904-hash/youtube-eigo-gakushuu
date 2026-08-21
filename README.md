# YouTube英語学習アプリ (MVP)

YouTube動画を教材として、日本語訳・要約・重要単語・理解度クイズ付きで学習できるアプリ。要件は `requirements.md`、実装方針は `.claude/plans/` を参照。

## セットアップ

1. 依存関係をインストール
   ```bash
   npm install
   ```
2. `.env.local` に以下を設定（`.env.local.example` を参照）
   - `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabaseプロジェクト作成済み(`youtube-eigo-gakushuu`)
   - `SUPABASE_SERVICE_ROLE_KEY` — Supabaseダッシュボード > Project Settings > API
   - `YOUTUBE_API_KEY` — Google Cloud ConsoleでYouTube Data API v3を有効化して発行
   - `GEMINI_API_KEY` — https://aistudio.google.com/apikey
3. Supabaseダッシュボードの Authentication > Providers で Email と Google を有効化(Googleは別途OAuthクライアントの作成が必要)
4. 開発サーバーを起動
   ```bash
   npm run dev
   ```

## DBマイグレーション

`supabase/migrations/` にスキーマとRLSポリシーを管理。Supabase MCP経由、またはSupabase CLI(`supabase db push`)で適用する。

## 技術スタック

Next.js 16 (App Router) + Supabase (Postgres/Auth/RLS) + Vercel。字幕取得は非公式ライブラリ(`youtube-transcript`)を自動取得の第一手段とし、失敗時は手動貼り付けにフォールバックする。翻訳・要約・単語抽出・クイズ生成はGoogle Gemini APIを使用。

Next.js 16では `middleware.ts` が `proxy.ts` にリネームされている点に注意(本プロジェクトは `proxy.ts` を使用)。
