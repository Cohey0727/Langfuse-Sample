---
name: Docker Compose service naming
description: Service names should reflect their role in the system, not be prefixed with dependent service names
type: feedback
---

Docker Composeのサービス名は、そのサービスの「システム全体での立ち位置」を表すべき。依存先のサービス名をprefixにしない。

例: `langfuse-db` → `postgres` or `database`

**Why:** サービス名はそのコンテナが何であるかを示すもの。`langfuse-db`だとlangfuse専用DBに見えるが、実際はシステム全体のPostgreSQLインスタンス。

**How to apply:** docker-compose.ymlでサービス名を決めるとき、そのコンテナの役割（postgres, redis, etc.）で命名する。
