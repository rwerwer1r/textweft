---
description: "개발 우선순위, 환경 설치 및 검증 명령을 확인합니다."
---
# Development

## Priorities

현재 개발 순서는 **P0 개발 환경 정비 → P1 MVP 설정 → P2 MVP 구현**입니다.

| 단계 | 범위와 완료 조건 |
| --- | --- |
| P0 | 버전·의존성·부트스트랩·검증 환경을 재현하고 새 클론의 bootstrap, check, update를 실제 확인 |
| P1 | 바이브코더의 최소 사용 시나리오, MVP 범위·비목표, API/콘텐츠 계약, 실행 경로와 수용 조건 확정 |
| P2 | 합의한 최소 수직 기능을 구현하고 자연어 의도 → 게임 정의 → 실행 → 수정 경로 검증 |

기존 v0.1 런타임의 동작을 유지합니다. P0의 미검증 사항을 건너뛰어 제품 범위를 확장하지 않습니다.

## Setup and checks

[mise.toml](../../mise.toml)이 도구 버전과 작업 명령의 정본입니다. mise 설치 후 저장소 루트에서 다음 명령을 사용합니다.

| 명령 | 목적 |
| --- | --- |
| `mise run bootstrap` | 도구·npm 잠금 의존성·Lefthook 및 로컬 커밋 템플릿 설정 |
| `mise run update` | 기존 클론의 도구·의존성·훅 동기화 |
| `mise run check` | Markdown·코드 lint, 훅 설정, 테스트·타입 전체 검사 |
| `mise run test` | Node 테스트 |
| `mise run typecheck` | TypeScript 타입 검사 |
| `mise run example` | 예제 게임 실행 |
| `mise run lint:md` / `mise run lint:code` | 변경 범위의 문서·코드 검사 |

npm 의존성은 `package-lock.json`으로 고정합니다. [Lefthook](../../lefthook.yml)은 설치된 로컬 클론에서 스테이징된 파일을 검사합니다. [CI](../../.github/workflows/ci.yml)는 PR/main에서 npm 설치·테스트·타입 검사를 실행하며, 전체 mise 검사나 부트스트랩 성공을 대신하지 않습니다.
