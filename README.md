# Stock Research AI

LangGraph.js ベースの株式リサーチ自動化ツール。複数データソースから並列に情報を収集し、LLM で分析・レポートを生成します。

## アーキテクチャ

```
START
  → QueryPlanner (Gemini 2.0 Flash-Lite)
  → [Send API で並列] WebSearch / News / Social / Finance
  → InformationExtractor (DeepSeek V3.2)
  → GapAnalyzer (Gemini 2.0 Flash-Lite)
      ├─ 不足あり & iter < 4 → QueryPlanner（ループ）
      └─ 十分 or 上限       → ReportWriter (Claude Sonnet 4.6)
  → END
```

## 技術スタック

| レイヤー | 採用技術 |
|---|---|
| ランタイム | Bun + TypeScript |
| ワークフロー | LangGraph.js (`@langchain/langgraph`) |
| オーケストレーション | LangChain.js |
| 観測 | Langfuse (Docker Compose セルフホスト) |

## データソース

| カテゴリ | サービス |
|---|---|
| Web Search | Tavily |
| News | TheNewsAPI |
| Social | Reddit + Bluesky |
| Finance | Polygon.io + Financial Modeling Prep |
| Content Extract | Firecrawl (補助) |

## ノード別LLM割り当て

| ノード | モデル | 理由 |
|---|---|---|
| QueryPlanner | Gemini 2.0 Flash-Lite | 単純なクエリ生成 |
| InformationExtractor | DeepSeek V3.2 | 網羅性優先・低コスト |
| GapAnalyzer | Gemini 2.0 Flash-Lite | 単純な判断タスク |
| ReportWriter | Claude Sonnet 4.6 | 最終成果物のみ最高品質 |

## セットアップ

### 1. 依存関係インストール

```bash
bun install
```

### 2. 環境変数設定

```bash
cp .env.example .env
# .env を編集して各APIキーを設定
```

### 3. Langfuse 起動 (オプション)

```bash
docker compose up -d
```

### 4. 実行

```bash
bun run dev "Apple Inc (AAPL)"
bun run dev "Tesla stock analysis" "Focus on EV market competition"
```

## 開発

```bash
# テスト
bun run test

# 型チェック
bun run typecheck

# カバレッジ
bun run test:coverage
```

## ディレクトリ構成

```
src/
├── graph/
│   ├── state.ts              # LangGraph State定義
│   ├── nodes/
│   │   ├── queryPlanner.ts   # 検索クエリ生成
│   │   ├── webSearcher.ts    # Tavily検索
│   │   ├── newsSearcher.ts   # ニュース検索
│   │   ├── socialSearcher.ts # Reddit + Bluesky
│   │   ├── financeSearcher.ts # Polygon + FMP
│   │   ├── informationExtractor.ts # ファクト抽出
│   │   ├── gapAnalyzer.ts    # ギャップ分析
│   │   └── reportWriter.ts   # レポート生成
│   └── index.ts              # buildResearchGraph()
├── tools/
│   ├── tavily.ts
│   ├── polygon.ts
│   ├── reddit.ts
│   ├── theNewsApi.ts
│   ├── bluesky.ts
│   ├── fmp.ts
│   ├── firecrawl.ts
│   └── rateLimiter.ts
├── llm/
│   ├── router.ts             # callModel() ノード別モデル振り分け
│   └── clients.ts            # 各LLMクライアント初期化
├── observability/
│   └── langfuse.ts           # トレース・コスト集計
├── config.ts                 # 環境変数バリデーション
└── index.ts                  # エントリーポイント
```

## 注意点

- Reddit は非商用前提。商用化する場合は $1,000/月 の商用ライセンスが必要
- Polygon.io 無料枠は 5コール/分（レートリミッター実装済み）
- DeepSeek は OpenAI 互換 API（`baseURL` 差し替え）
