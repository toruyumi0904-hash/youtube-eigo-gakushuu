# YouTube英語学習アプリ (MVP)

**公開URL: https://youtube-eigo-gakushuu.vercel.app**

初中級レベル(TOEIC400〜500点相当)の英語学習者向けに、好きなYouTube動画を教材として登録すると、日本語訳・要約・重要単語・理解度クイズを自動生成してくれるアプリです。動画を見るだけでは身につかない語彙や表現を、効率よく学習できる状態を目指しています。詳細な要件は `requirements.md` を参照。

## スクリーンショット

| ログイン                                    | ホーム(検索・登録・一覧)                 |
| ------------------------------------------- | ---------------------------------------- |
| ![ログイン画面](docs/screenshots/login.png) | ![ホーム画面](docs/screenshots/home.png) |

| 学習ページ(要約・訳・単語)                         | クイズ                                   |
| -------------------------------------------------- | ---------------------------------------- |
| ![学習ページ](docs/screenshots/video-learning.png) | ![クイズ画面](docs/screenshots/quiz.png) |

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

- **フロントエンド/バックエンド**: Next.js 16 (App Router, TypeScript) + Tailwind CSS
- **DB/認証**: Supabase (Postgres, Auth: Email + Google OAuth, Row Level Security)
- **ホスティング**: Vercel
- **外部API**: YouTube Data API v3(検索・メタデータ取得)、`youtube-transcript`(非公式、字幕自動取得。失敗時は手動貼り付けにフォールバック)、Google Gemini API(翻訳・要約・単語抽出・クイズ生成)

Next.js 16では `middleware.ts` が `proxy.ts` にリネームされている点に注意(本プロジェクトは `proxy.ts` を使用)。

## リポジトリ

https://github.com/toruyumi0904-hash/youtube-eigo-gakushuu
