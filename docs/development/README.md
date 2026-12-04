---
description: "개발 우선순위, 환경 설치 및 검증 명령을 확인합니다."
---
# Development

## Priorities

현재 개발 순서는 **P0 개발 환경 정비 → P1 MVP 설정 → P2 MVP 구현**입니다.

| 단계 | 범위와 완료 조건 |
| --- | --- |
| P0 | 버전·의존성·부트스트랩·검증 환경을 재현하고 새 클론의 setup, check, sync와 필요한 검증을 실제 확인 |
| P1 | 바이브코더의 최소 사용 시나리오, MVP 범위·비목표, API/콘텐츠 계약, 실행 경로와 수용 조건 확정 |
| P2 | 합의한 최소 수직 기능을 구현하고 자연어 의도 → 게임 정의 → 실행 → 수정 경로 검증 |

기존 v0.1 런타임의 동작을 유지합니다. P0의 미검증 사항을 건너뛰어 제품 범위를 확장하지 않습니다.

## Development tasks

Git과 mise를 설치한 후 저장소 루트에서 [mise.toml](../../mise.toml)의 다음 여섯 작업을 사용합니다. 별도 셸 스크립트나 플랫폼별 작업 파일은 두지 않습니다.

| 명령 | 목적 |
| --- | --- |
| `mise run setup` | sync 실행 후 저장소 로컬 커밋 템플릿 등록 |
| `mise run update` | 개발 유틸리티 최신화 및 선언 범위 내 npm 의존성 갱신 |
| `mise run sync` | 선언된 도구 버전, npm 잠금 의존성 및 Git 훅 동기화 |
| `mise run check` | 개발 환경 준비 상태 확인 |
| `mise run format` | Markdown·코드 포맷 적용 |
| `mise run test` | Markdown·코드 lint, 타입 검사, 동작 테스트 |

### Environment lifecycle

Node.js는 정확한 버전으로 고정하고 Biome·Lefthook은 mise의 `latest`로 관리합니다. 최초 설정 및 마이그레이션에는 `setup`, 이후 환경 동기화에는 `sync`를 사용합니다. 두 작업 모두 선언된 도구를 설치하고 `npm ci`로 `package-lock.json`을 재현합니다. 이미 설치된 최신 요청 일치 버전은 mise의 기본 해석에 따라 재사용될 수 있습니다.

`update`는 준비된 환경에서 Biome·Lefthook을 최신 안정 버전으로 갱신하고 `npm update`로 선언 범위 내 의존성을 갱신합니다. Node.js 버전과 전역 도구 설정은 변경하지 않습니다. 갱신된 잠금 파일을 검토하고 `check`, `test`로 검증합니다. 유틸리티 버전은 고정하지 않으므로 설치 시점에 따라 달라질 수 있습니다.

`check`는 활성 도구 버전을 표시하고 선언된 프로젝트 도구의 설치 여부, npm 의존성 트리, Lefthook 설정·설치 상태를 확인합니다. 커밋 템플릿 등 개인 설정은 검사하지 않습니다. 자동 설치를 비활성화하므로 준비되지 않은 환경에서 검사만으로 도구를 설치하지 않습니다. 이 작업은 lint·타입 검사·제품 테스트를 실행하지 않습니다. npm 의존성 트리 확인은 잠금 파일의 완전한 재현 검증을 대신하지 않으며, 정확한 재설치는 sync를 사용합니다.

Markdown과 JS·TS·JSON의 린트 및 포맷은 [biome.json](../../biome.json)에서 관리합니다. Git 무시 규칙과 생성된 npm 잠금 파일을 제외하며, Markdown frontmatter는 파싱하되 코드 예제 등 임베디드 블록은 그대로 유지합니다. Biome의 Markdown 린트는 상대 링크·앵커의 존재까지 검증하지 않으므로 링크 변경은 별도로 확인합니다.

필요한 개별 명령은 `mise exec --`로 도구를 직접 실행합니다. 예를 들어 `mise exec -- npm run example`, `mise exec -- npm run typecheck`입니다.

[Lefthook](../../lefthook.yml)은 설치된 클론에서 스테이징된 파일을 검사합니다. [CI](../../.github/workflows/ci.yml)는 Linux 단일 Runner에서 mise-action으로 필요한 도구를 설치하고 `npm ci`, `mise run test`를 실행합니다. 로컬 전용 Lefthook 설치·커밋 템플릿 설정·환경 준비 검사는 생략합니다. CI의 npm 설치는 라이프사이클 스크립트·감사·fund 출력을 비활성화합니다. 다른 플랫폼과 로컬 환경의 검증은 별도로 수행합니다.
