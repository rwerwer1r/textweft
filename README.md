# Textweft

> 말로 세계를 엮다.

Textweft는 AI와 협업하는 창작자를 위한 웹 게임 제작 프레임워크입니다. 주 사용자는 자연어로 의도를 설명하고 AI 코딩 도구로 게임을 만드는 바이브코더입니다.

## Goal

먼저 텍스트와 정적 이미지로 구성된 웹 게임에 집중합니다. 창작자는 엔진 내부의 복잡성보다 이야기·규칙·표현에 집중할 수 있어야 합니다. 자연어 의도에서 게임 정의·에셋 참조·게임별 확장·실행·오류 수정까지 이어지는 제작 경험을 지향합니다.

게임 개발자는 공개 타입·문서·예제·진단을 통해 게임을 이해하고 수정할 수 있어야 합니다. 간단한 미연시는 검증 사례일 뿐, 프레임워크를 특정 장르에 한정하지 않습니다.

새 실행 코어는 Rust로 구현하며 웹 표시 계층과 분리합니다. 확정 사항과 초기 설계 제안은 [아키텍처](docs/architecture.md)에 둡니다. 오디오·영상·ComfyUI 연동·2D 애니메이션(Spine 계열)·게임별 선택적 MOD는 후속 가능성으로 남기며 현재 구체화하지 않습니다.

## Current prototype

현재 v0.1은 선택 중심 텍스트 게임의 headless TypeScript 프로토타입입니다. 선언형 YAML/JSON 게임 정의를 검증하고 선택적 TypeScript 훅을 지원하며, 웹·CLI·사용자 정의 렌더러에서 활용할 수 있습니다. 정적 이미지 웹 플레이어와 새 Rust 코어는 아직 구현되지 않았습니다.

비주얼 에디터, 자유 텍스트 입력 파서, 인벤토리·전투, 동적 장면 생성, 렌더링 프레임워크, 영속 저장 어댑터, 세이브 마이그레이션, 자동 이벤트·타임라인 엔진은 현재 구현 범위에 없습니다. 게임별 기능이나 후속 확장으로 검토할 수 있습니다. 공개 npm 패키지와 안정된 API도 아직 없습니다.

## Quick start

Git과 [mise](https://mise.jdx.dev/) 설치 후 저장소 루트에서 실행합니다.

```sh
mise run setup
mise run check
mise run test
mise exec -- npm run example
```

[항해 예제](examples/lighthouse/game.yaml)는 조건부 선택지와 무작위 경로를 포함합니다. [실행 코드](examples/lighthouse/main.ts)와 [런타임 테스트](tests/runtime.test.ts)에서 실제 사용법과 동작을 확인할 수 있습니다.

## Authoring model

- **Scene:** 텍스트와 선택지를 담습니다. 종료 장면은 `end: true`로 표시합니다.
- **Choice:** 고유 `id`, 표시용 `label`, 선택적 `when`·`effects`, 목적지 `to`로 구성합니다.
- **State:** 게임이 소유하는 JSON 직렬화 가능 최상위 키·값 변수입니다.
- **Conditions:** `{ path: "count", equals: 2 }`, `{ path: "count", gte: 1 }`, `{ call: "myCondition" }` 형태를 사용합니다.
- **Effects:** `{ set: { flag: true } }`, `{ add: { count: 1 } }`, `{ call: "myEffect" }` 형태를 사용합니다.
- **Routes:** 목적지 장면 ID 또는 `{ call: "myRoute" }` 형태를 사용합니다.

고급 규칙은 TypeScript의 조건·효과·경로 훅으로 등록합니다. 콘텐츠에서 임의 코드를 실행하거나 등록되지 않은 훅을 호출할 수는 없습니다.

```ts
const game = defineGame(parseGameYaml(source), {
  conditions: { canContinue: ({ state }) => state.ready === true },
  effects: { spend: ({ state }) => ({ ...state, tokens: Number(state.tokens) - 1 }) },
  routes: { choosePath: ({ random }) => random() < 0.5 ? 'left' : 'right' },
});

const runtime = createRuntime(game, { seed: 42 });
const first = runtime.start();
const next = runtime.choose(first.choices[0].id);
const save = runtime.snapshot();
const resumed = createRuntime(game, { snapshot: save });
```

## Execution contract

1. `start()`는 초기 장면에 한 번만 진입합니다. 반복 호출해도 `onEnter`를 다시 실행하지 않습니다.
2. `view()`는 게임을 진행시키지 않고 렌더러 중립의 `{ sceneId, text, choices, ended }`를 반환합니다.
3. `choose(id)`는 선택지의 유효성을 확인하고 효과를 적용한 뒤, **갱신된 상태**로 목적지를 결정하고 대상 장면의 `onEnter`를 실행하여 전이를 확정합니다.
4. 잘못된 선택지·없는 목적지·예외를 던지는 훅이 발생해도 런타임 상태·이력·난수 상태는 변경되지 않습니다.
5. `snapshot()`은 장면·상태·난수·선택 이력·게임/스키마 버전을 저장합니다. 복원은 호환성을 검사하며 `onEnter`를 다시 실행하지 않습니다.

재현성과 롤백 안전성을 보장하려면 훅은 **동기식**이어야 하고 외부 상태 변경에 의존하지 않아야 합니다. 시드 기반 무작위성에는 런타임이 제공하는 `random()`을 사용합니다. `conditions`는 순수해야 하며 난수를 소비하면 안 됩니다.

## Development

개발 도구 버전과 명령은 [mise.toml](mise.toml)이 소유합니다. Node.js와 npm 잠금 의존성은 고정하고 Biome·Lefthook은 `latest`로 관리합니다. 유틸리티 버전은 설치 시점에 따라 달라질 수 있습니다.

| Task | 책임 |
| --- | --- |
| `setup` | 최초 설정: sync 및 로컬 커밋 템플릿 등록 |
| `update` | 유틸리티 최신화 및 선언 범위 내 npm 의존성 갱신 |
| `sync` | 선언된 도구 설치, npm 잠금 재현, Git 훅 동기화 |
| `check` | 도구·의존성·훅 준비 상태 검사 (자동 설치 없음) |
| `format` | Markdown·코드 포맷 |
| `test` | Markdown·코드 린트, 타입·동작 검사 |

`mise run <task>`로 실행합니다. setup/sync는 npm 잠금을 변경하지 않으며, 기존 도구를 재사용할 수 있습니다. update는 Node 버전이나 전역 도구 설정을 바꾸지 않습니다. 개별 명령은 `mise exec -- <command>`로 실행합니다.

[Biome](biome.json)은 Git에서 무시하는 파일과 npm 잠금 파일을 검사·포맷에서 제외하며 Markdown의 코드 예제를 그대로 유지합니다. 상대 링크와 앵커는 별도로 검토합니다. [Lefthook](lefthook.yml)은 스테이징된 파일을 검사합니다. [CI](.github/workflows/ci.yml)는 Linux에서 필요한 도구와 잠금 의존성을 설치하고 test만 실행합니다.

## Roadmap

1. P0 — 개발 환경 정비: 새 클론에서 setup, check, sync 및 필요한 검증으로 환경 재현을 확인합니다.
2. P1 — MVP 설정: 최소 제작 시나리오, 범위·비목표, 공개 계약·실행 경로·수용 조건을 확정합니다.
3. P2 — MVP 구현: 합의한 최소 수직 기능으로 자연어 의도 → 게임 정의 → 실행 → 수정 경로를 검증합니다.

기존 v0.1 동작을 유지하며 P0의 미검증 사항을 건너뛰어 제품 범위를 확장하지 않습니다.

## License

공개 소스 라이선스는 아직 선언하지 않았습니다. npm 배포도 설정되어 있지 않습니다.
