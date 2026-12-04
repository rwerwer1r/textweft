# Development

## Environment

Git과 [mise](https://mise.jdx.dev/) 설치 후 저장소 루트에서 `mise run setup`으로 개발 환경을 준비합니다. `mise run check`로 준비 상태를, `mise run test`로 변경을 검증합니다. 나머지 작업은 `mise tasks` 또는 [mise.toml](../mise.toml)을 확인합니다.

문서의 상대 링크·앵커는 별도로 확인합니다.

## Roadmap

1. P0 — 개발 환경 정비: 새 클론의 setup·check·sync와 검증으로 환경 재현을 확인합니다.
2. P1 — MVP 설정: 최소 제작 시나리오, 범위·비목표, 공개 계약·실행 경로·수용 조건을 확정합니다.
3. P2 — MVP 구현: 최소 수직 기능으로 자연어 의도 → 게임 정의 → 실행 → 수정 경로를 검증합니다.

기존 v0.1 동작을 유지하며 P0의 미검증 사항을 건너뛰지 않습니다.
