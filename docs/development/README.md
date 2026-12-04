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
| `mise run update` | 선언된 버전 범위 내 도구와 npm 의존성 갱신 |
| `mise run sync` | 선언된 도구 버전, npm 잠금 의존성 및 Git 훅 동기화 |
| `mise run check` | 개발 환경 준비 상태 확인 |
| `mise run format` | Markdown·코드 포맷 적용 |
| `mise run test` | Markdown·코드 lint, 타입 검사, 동작 테스트 |

### Environment lifecycle

최초 설정 및 이전 작업 구조에서의 마이그레이션은 `setup`을 사용합니다. 이후 선언된 환경을 재현할 때는 `sync`를 사용합니다. 둘 다 고정된 버전과 `package-lock.json`을 유지하며 `npm ci`로 의존성을 설치합니다. `update`는 기존에 준비된 환경에서 선언된 버전 범위 안의 `mise upgrade`와 `npm update`를 실행합니다. 현재 도구 버전은 정확히 고정되어 있으므로 자동으로 상향되지 않습니다. 도구 버전을 변경하려면 `mise use --pin <tool>@<version>`으로 명시적으로 선택한 뒤 `sync`를 실행합니다. 갱신된 잠금 파일을 검토하고 `check`, `test`로 검증합니다. 전역 도구의 설치·갱신을 피하기 위해 프로젝트 도구만 지정합니다.

`check`는 활성 도구 버전을 표시하고 선언된 프로젝트 도구의 설치 여부, npm 의존성 트리, Lefthook 설정·설치 상태를 확인합니다. 커밋 템플릿 등 개인 설정은 검사하지 않습니다. 자동 설치를 비활성화하므로 준비되지 않은 환경에서 검사만으로 도구를 설치하지 않습니다. 이 작업은 lint·타입 검사·제품 테스트를 실행하지 않습니다. npm 의존성 트리 확인은 잠금 파일의 완전한 재현 검증을 대신하지 않으며, 정확한 재설치는 sync를 사용합니다.

Markdown과 JS·TS·JSON의 린트 및 포맷은 [biome.json](../../biome.json)에서 관리합니다. Git 무시 규칙과 생성된 npm 잠금 파일을 제외하며, Markdown frontmatter는 파싱하되 코드 예제 등 임베디드 블록은 그대로 유지합니다. Biome의 Markdown 린트는 상대 링크·앵커의 존재까지 검증하지 않으므로 링크 변경은 별도로 확인합니다.

필요한 개별 명령은 `mise exec --`로 도구를 직접 실행합니다. 예를 들어 `mise exec -- npm run example`, `mise exec -- npm run typecheck`입니다.

[Lefthook](../../lefthook.yml)은 설치된 클론에서 스테이징된 파일을 검사합니다. [CI](../../.github/workflows/ci.yml)는 같은 설정으로 Linux와 Windows에서 setup, check, test를 실행합니다. CI의 npm 설치는 라이프사이클 스크립트·감사·fund 출력을 비활성화합니다. 로컬의 update·format 실행 성공을 의미하지는 않습니다.
