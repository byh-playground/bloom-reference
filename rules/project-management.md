---
title: 공통 프로젝트 관리 규칙
kicker: Project Management Rules
subtitle: 버전, 기준본, 마이그레이션, 검증, 배포, Git, 산출물, 핸드오프를 위한 공통 운영 규칙.
brand_small: 운영·버전·배포 SSOT
badges: 관리 규칙 SSOT*, MAJOR.MINOR.PATCH, Candidate → Validated → Stable
search_placeholder: 규칙 검색 (예: 버전, 마이그레이션, Stable, 태그)
footer: 공통 세계관 / 게임 프로젝트 · 개발 외 관리 규칙 SSOT
---

<!-- bloom-toc:begin -->
## 목차

- [문서 범위](#문서-범위-scope)
- [프로젝트 운영 등급과 작업 범위](#프로젝트-운영-등급과-작업-범위-lifecycle)
    - [대상 선정 순서](#대상-선정-순서)
    - [등급과 예외](#등급과-예외)
- [버전 규칙](#버전-규칙-version)
    - [MAJOR — 제품 생애주기 / 세대](#major--제품-생애주기--세대-version-major)
    - [MINOR — 호환되지 않는 변경](#minor--호환되지-않는-변경-version-minor)
    - [PATCH — 호환되는 변경](#patch--호환되는-변경-version-patch)
    - [버전을 올리지 않는 변경](#버전을-올리지-않는-변경-version-none)
    - [버전 판정 순서](#버전-판정-순서-version-decision)
- [별도 버전 최소화](#별도-버전-최소화-version-split)
- [BUILD_ID](#build_id-build-id)
- [SSOT · 최신 기준본](#ssot--최신-기준본-ssot)
    - [GameKit 소비 버전 고정](#gamekit-소비-버전-고정-gamekit-pin)
- [마이그레이션 기본 정책](#마이그레이션-기본-정책-migration)
    - [호환 계층은 명시적 예외](#호환-계층은-명시적-예외-compat-exception)
    - [마이그레이션 완료 기준](#마이그레이션-완료-기준-migration-done)
- [Candidate · Validated · Stable](#candidate--validated--stable-states)
- [Stable 승격](#stable-승격-stable)
    - [릴리즈 태그 · HTML 프리뷰 배포](#릴리즈-태그--html-프리뷰-배포-tag-preview)
- [Git 운영](#git-운영-git)
- [커밋 메시지](#커밋-메시지-commit)
- [라이브러리 · Consumer 관리](#라이브러리--consumer-관리-consumer)
- [결과물 전달](#결과물-전달-delivery)
- [검증 정책 · 배포 기록](#검증-정책--배포-기록-verification)
    - [개발 중 검증과 영구 시나리오를 구분](#개발-중-검증과-영구-시나리오를-구분-verification-policy)
    - [검증한 의존성과 실패 단계를 기록](#검증한-의존성과-실패-단계를-기록-verification-evidence)
    - [온라인 릴레이와 Pages 배포 검증](#온라인-릴레이와-pages-배포-검증-online-relay-pages)
- [롤백](#롤백-rollback)
- [핸드오프](#핸드오프-handoff)
- [문서 역할 분리](#문서-역할-분리-docs)
    - [소비 게임 사례 링크](#소비-게임-사례-링크-consumer-cases)
- [최소 복잡성 원칙](#최소-복잡성-원칙-complexity)
- [핵심 요약](#핵심-요약-summary)
<!-- bloom-toc:end -->

> [!NOTE] **가장 중요한 원칙**
> 관리 체계가 프로젝트보다 복잡해지지 않게 한다. 기본값은 **메인 버전 하나, Stable 하나, 불필요한 호환 계층 없음**이다.

<a name="scope"></a><!-- bloom-anchor -->

## 문서 범위 {#scope}

이 문서는 **개발 외 프로젝트 운영 규칙**만 다룬다. 코드 스타일·알고리즘·렌더링·구체 구현 방식은 별도 개발 규칙에서 관리한다.

| 이 문서에서 관리 | 별도 개발 규칙에서 관리 |
| --- | --- |
| 버전, Stable, 기준본, 마이그레이션, Git/PR, 배포, 전달, 검증 기록, 핸드오프, README 역할 | 코드 스타일, 자료구조, 알고리즘, 렌더링, 성능 구현, 클래스/믹스인 설계, 구체 기술 선택 |

<a name="lifecycle"></a><!-- bloom-anchor -->

## 프로젝트 운영 등급과 작업 범위 {#lifecycle}

- [PM-017][-] **Allowlist · 일괄 작업** — 저장소 조사 전과 병합 직전 최신 bloom-world에서 `node management/scripts/status.mjs --targets --operation 작업명`으로 범위를 정한다. 조회 실패 시 중단한다. 위반 판별: 사용자 지정 없이 범위 밖을 작업했다.

[BLOOM World](https://byh-playground.github.io/bloom-world/)의 `management` 설정이 등급과 작업별 정책의 원본이다. 에이전트, 예약 검사, 업데이트 자동화는 같은 기준을 사용한다. 프로젝트의 이름·등급 목록을 다른 저장소에 복제하지 않는다.

### 대상 선정 순서

1. **공통 작업 시작 전** World의 최신 `main`에서 `node management/scripts/status.mjs --check`로 설정을 검증한다. 작업에 맞춰 `--targets --operation <작업>`을 실행하고 기준 커밋, 작업 종류, 영향 근거와 선정 결과를 기록한다. 목록을 얻은 뒤에만 대상 저장소의 소스·이슈 조회, 의존성 설치, 분석, 빌드, 검증과 위임을 시작한다. 신규 등록·누락 확인을 위한 저장소 목록 조회로 작업 대상을 넓힐 수 없다.
2. **영향 확인** 시 정책과 실제 변경 범위의 교집합만 처리한다. 근거가 있는 저장소는 `--repo <저장소명>`을 반복해 전달한다. 이 옵션은 등급 제한을 해제하지 않는다. `--targets`만 사용하면 `update`가 적용된다. “전체 게임 업데이트”처럼 영향 범위가 모호하면 주력 게임을 기본으로 한다. 공통 기반 프로젝트는 별도 유형으로 보고서에 표시하고 게임 자동 변경에서 제외한다.
3. **병합·자동 적용 직전** 최신 World 설정으로 같은 조건을 다시 평가한다. 대상에서 빠졌으면 해당 작업을 중단하고 미적용 상태를 기록한다. 새로 포함된 프로젝트에는 사전 조사와 검증을 거치지 않은 변경을 적용하지 않는다. 정책을 읽을 수 없거나 입력이 유효하지 않으면 일괄 작업을 중단한다. 정상적인 빈 목록은 작업 0건으로 처리한다. 이전 목록이나 전체 저장소로 대체하지 않는다.

```sh
# World 저장소 루트에서 실행한다. game-a, game-b는 영향이 확인된 저장소명 예시다.
node management/scripts/status.mjs --targets --operation update
node management/scripts/status.mjs --targets --operation sdk --repo game-a --repo game-b
node management/scripts/status.mjs --targets --operation qa
```

| 작업 | 선택 값 |
| --- | --- |
| 일반 업데이트·신규 기능·SDK 호환성·리팩터링 | `update`, `feature`, `sdk`, `refactor` |
| 예약 버그 검사·회귀검사·공개 실행 확인·모듈 검토 | `qa`, `regression`, `availability`, `modules` |

### 등급과 예외

- **주력**은 적극 개발하고 **유지보수**는 영향이 확인된 변경만 적용한다. 검토·검사 대상에 들었다는 이유로 코드 수정이나 모듈 버전 갱신을 자동 승인하지 않는다. 검사 후 수정할 때 변경 작업의 범위를 별도로 확인한다.
- **보류**와 **레거시**는 정기 개발·자동 수정에서 제외한다. 공개 중인 레거시는 주 1회 가용성 확인만 허용한다. 장애를 발견하면 알리고 보존한 릴리스를 임의로 교체하지 않는다.
- **미분류**는 자동 코드 변경 대상에서 제외한다. 기존 게임의 초기 등록과 신규 게임은 사용자가 직접 분류한다. 최근 활동·커뮤니티 등록·오류 여부로 등급을 추정하지 않는다.
- **사용자가 직접 지정한 프로젝트**는 그 요청에 한해서 작업할 수 있다. 해당 프로젝트를 이후 일괄 작업에 자동으로 포함하지 않는다. 등급 변경으로 서버를 종료하거나 GitHub Archive, 공개·비공개 전환, 배포 삭제를 실행하지 않는다.
- **개별 PR과 배포**의 필수 CI, [PM-016 공통 빌드 검사](#browser-delivery) 및 검증 정책은 모든 등급에 적용한다. 미분류·보류를 검사 생략 사유로 쓰지 않는다.

<a name="version"></a><!-- bloom-anchor -->

## 버전 규칙 {#version}

> [!IMPORTANT] **최상위 규칙**
> **MAJOR는 제품 세대, MINOR는 비호환 변경, PATCH는 호환 변경.**

기본 버전은 프로젝트 전체를 대표하는 **하나의 메인 버전**이다.

```text
MAJOR.MINOR.PATCH
예: 0.8.3 / 1.0.0 / 1.4.2
```

<a name="version-major"></a><!-- bloom-anchor -->

### MAJOR — 제품 생애주기 / 세대 {#version-major}

MAJOR는 기술적인 Breaking Change 횟수가 아니다. 제품 자체의 큰 생애주기나 세대를 표현한다.

- `0.x.x` — 개발 / 알파 / 베타
- `1.x.x` — 최초 정식 릴리즈
- `2.x.x+` — 제품 자체가 다음 세대로 넘어갔다고 판단할 수준의 큰 전환

프로토콜·API·저장 포맷·렌더러·내부 아키텍처가 깨졌다는 이유만으로 MAJOR를 올리지 않는다.

<a name="version-minor"></a><!-- bloom-anchor -->

### MINOR — 호환되지 않는 변경 {#version-minor}

> [!TIP] **판정 질문**
> 기존 버전과 그대로 함께 사용할 수 있는가? **아니라면 MINOR.**

- 네트워크 프로토콜 비호환 변경
- 저장 포맷 비호환 변경
- API / 인터페이스 계약 변경
- 외부 데이터 구조 비호환 변경
- 기존 Consumer를 수정해야 하는 변경
- 기존 사용 방식이 깨지는 마이그레이션

예: `0.7.5 → 0.8.0`. MINOR를 올리면 PATCH는 `0`으로 초기화한다.

<a name="version-patch"></a><!-- bloom-anchor -->

### PATCH — 호환되는 변경 {#version-patch}

> [!TIP] **판정 질문**
> 기존 계약과 사용법을 그대로 유지하는가? **그렇다면 PATCH.**

- 버그 / 회귀 수정
- 성능 최적화
- 호환되는 UX·VFX 개선
- 밸런스 조정
- 기존 API를 유지하는 기능 보완

예: `0.8.0 → 0.8.1`.

<a name="version-none"></a><!-- bloom-anchor -->

### 버전을 올리지 않는 변경 {#version-none}

모든 커밋마다 PATCH를 올리지 않는다. 사용자 동작이나 외부 계약에 의미 있는 변화가 없다면 버전을 유지한다.

- 순수 리팩터링
- 변수명·내부 이름 정리
- Dead Code 제거
- 문서·주석 수정
- 테스트 추가·정리
- CI / 포맷팅 / 내부 파일 구조 정리

<a name="version-decision"></a><!-- bloom-anchor -->

### 버전 판정 순서 {#version-decision}

- [PM-001][-] **SemVer (제품 세대 기준 MAJOR)** — 버전 판정은 제품 세대 변경 → MAJOR, 비호환 변경 → MINOR, 호환되는 의미 있는 변경 → PATCH, 외부 동작·계약이 같은 내부 정리 → 버전 유지 순서로 한다. 위반 판별: 순수 리팩터링·문서 수정에 PATCH를 올렸거나, 비호환 변경에 PATCH만 올렸다.

1. 제품 세대 자체가 바뀌는가? → **MAJOR**
2. 기존 버전과 호환되지 않는가? → **MINOR**
3. 호환되는 의미 있는 변경인가? → **PATCH**
4. 외부 동작·계약이 동일한 내부 정리인가? → **버전 유지**

<a name="version-split"></a><!-- bloom-anchor -->

## 별도 버전 최소화 {#version-split}

- [PM-002][-] **Single Version · KISS** — 기능·모듈별 별도 버전을 만들지 않고 메인 버전 하나만 둔다. 런타임 호환성 판정에 반드시 필요한 기술 식별자만 메인 버전과 분리해 둔다. 위반 판별: Consumer가 없는 `*_VERSION` 상수가 있다.

기능·모듈·서브시스템마다 별도 버전을 만들지 않는다. 기본적으로 프로젝트에는 **메인 버전 하나**만 존재한다.

`SIM_VERSION`, `NETWORK_VERSION`, `PROTOCOL_VERSION`, `SCHEMA_VERSION`, `SAVE_VERSION` 같은 값은 습관적으로 만들지 않는다.

> [!IMPORTANT] **예외**
> 실제 런타임에서 독립적인 호환성 판정이 반드시 필요한 경우에만 기술용 식별자를 둔다. 이 값은 사용자에게 보이는 메인 버전과 분리한다.

<a name="build-id"></a><!-- bloom-anchor -->

## BUILD_ID {#build-id}

`BUILD_ID`는 버전 번호가 아니라, **같은 버전 안의 특정 산출물을 추적하기 위한 식별자**다.

```text
Version: 0.8.2
Build: 20261007T193500+0900-a1b2c3d
```

파일명 숫자만으로 최신 여부를 판단하지 않는다. 제품 상태는 Version, 특정 결과물 추적은 BUILD_ID나 커밋으로 구분한다.

<a name="ssot"></a><!-- bloom-anchor -->

## SSOT · 최신 기준본 {#ssot}

- [PM-003][-] **SSOT · Baseline** — 작업 시작 시 기준본은 사용자 지정본 → 현재 Stable → 최근 Validated → Candidate 순서로 하나만 확정하고, 기억보다 실제 저장소·커밋 상태를 우선한다. 위반 판별: 기준 커밋·태그를 적지 않고 작업을 시작했다.

작업 시작 시 베이스는 하나로 확정한다. 중간본·실패본·과거 후보본이 암묵적으로 새 기준이 되지 않게 한다.

1. **사용자가 명시적으로 지정한 기준본**
2. 현재 **Stable**
3. 가장 최근 검증 완료된 **Validated**
4. 그 외 Candidate

과거 파일명이나 기억보다 **실제 저장소·파일·BUILD_ID·커밋 상태**를 우선한다.

<a name="gamekit-pin"></a><!-- bloom-anchor -->

### GameKit 소비 버전 고정 {#gamekit-pin}

- [PM-015][-] **GameKit Immutable Version Pin** — 게임의 GameKit 배포 모듈은 [GameKit 배포 계약](https://github.com/byh-playground/bloom-gamekit/blob/main/README.md)에 따라 v 없는 불변 버전 태그로 고정한다. 커밋 해시·브랜치로 대체하지 않고 importmap과 lock은 GameKit `project/gamekit-pin.mjs` 생성 도구를 사용한다. 재현 증거인 커밋·파일 해시 기록은 유지한다. 위반 판별: GameKit 모듈 URL이 해시·브랜치로 고정됐거나 수동 생성으로 공식 계약과 어긋났다.

[GameKit 배포 도구](https://github.com/byh-playground/bloom-gamekit/blob/main/project/gamekit-pin.mjs)와 [공통 린트의 검사 범위](../tools/bloom-lint/README.md)를 함께 확인한다. 이 소비 버전 정책은 GameKit에 한정한다. 레퍼런스 린트 도구 자체나 다른 외부 의존성의 커밋 고정까지 금지하는 규칙은 아니다.

<a name="migration"></a><!-- bloom-anchor -->

## 마이그레이션 기본 정책 {#migration}

- [PM-004][-] **Replace, Then Clean Up · No Legacy Fallback** — 마이그레이션은 구 구조를 새 구조로 교체하고 새 경로의 이관을 검증한 뒤 명시적 예외 외의 구 참조·fallback·호환 계층·Legacy를 정리해 최종 검증해야 완료다. 호환 계층은 대상·Consumer·사유·범위·제거 조건을 적은 명시적 예외만 둔다. 위반 판별: 요청 없는 구 구현 fallback 분기·adapter·alias가 남아 있다.

> [!IMPORTANT] **교체 후 정리, 호환은 명시적 예외**
> 마이그레이션은 기본적으로 새 구조를 덧붙이는 작업이 아니라 **구 구조를 새 구조로 교체하는 작업**이다.

사용자가 요청하지 않은 하위 호환 계층을 임의로 남기지 않는다.

| 기본 제거 대상 | 남기지 않는 이유 |
| --- | --- |
| legacy path / fallback | 신·구 경로 이중화로 실행 경로가 복잡해짐 |
| compatibility adapter / bridge / alias | 실제 Consumer가 없으면 유지비만 증가 |
| deprecated wrapper / 구 API forwarding | 새 구조 정착을 방해하고 잘못된 사용을 계속 허용 |
| 옛 설정 분기 / migration shim | 현재 포맷의 SSOT를 흐림 |

“혹시 나중에 쓸 수도 있어서”, “지우기 불안해서”, “과거에 사용했기 때문에”는 호환 계층 유지 사유가 아니다.

<a name="compat-exception"></a><!-- bloom-anchor -->

### 호환 계층은 명시적 예외 {#compat-exception}

호환을 유지한다면 최소한 다음이 명확해야 한다.

- 무엇과의 호환인가
- 실제 Consumer가 무엇인가
- 왜 유지해야 하는가
- 어디까지 유지하는가
- 제거 조건은 무엇인가

이 조건이 없다면 현재 구조로 완전히 전환한다.

<a name="migration-done"></a><!-- bloom-anchor -->

### 마이그레이션 완료 기준 {#migration-done}

```flow
새 구조 구현 → Consumer 이전·이관 검증 → 구 참조 제거 → 예외 외 호환 계층 제거 → Legacy / Dead Code 제거 → 최종 검증
```

> **마이그레이션 완료 = 새 구조 적용 + 구 구조 정리.**

코드상의 구 구현 fallback 판별 예시는 [공통 개발 규칙의 적용 예](development.md#legacy)를 참고한다.

<a name="states"></a><!-- bloom-anchor -->

## Candidate · Validated · Stable {#states}

| 상태 | 의미 | 완료 조건 |
| --- | --- | --- |
| Candidate | 개발 중이거나 검증 전인 결과물 | 구현이 끝났어도 검증 전이면 Candidate |
| Validated | 정해진 검증 기준을 통과한 결과물 | 정적 검사뿐 아니라 프로젝트에 필요한 실제 실행 검증 완료 |
| Stable | 다음 작업·배포의 공식 기준선 | Validated 중 기준본으로 승격된 결과물 |

```flow
Working → Candidate → Validated → Stable
```

<a name="stable"></a><!-- bloom-anchor -->

## Stable 승격 {#stable}

Stable은 단순히 “가장 최신 코드”가 아니라 **검증 완료된 공식 기준선**이다.

변경 성격에 맞는 실제 실행과 고정 사용자 시나리오 E2E를 수행하며 [검증 정책](#verification)을 따른다. 실제로 하지 않은 검증은 PASS로 기록하지 않는다.

<a name="tag-preview"></a><!-- bloom-anchor -->

### 릴리즈 태그 · HTML 프리뷰 배포 {#tag-preview}

- [PM-005][-] **Immutable Tags · Release Channels** — 릴리즈 프리뷰는 해당 Git 태그에 고정한 스냅샷을 사용한다. Nightly는 `main` 푸시마다 자동 태그이고, Stable은 커밋 SHA·제품 버전·검증 승인을 명시할 때만 만들며, 과거 태그를 재지정·삭제하지 않는다. 위반 판별: 태그를 다른 커밋으로 옮겼거나 Nightly를 Stable로 표시했다.

> [!IMPORTANT] **공통 원칙**
> 게임 릴리즈의 프리뷰는 **각 Git 태그가 가리키는 시점의 스냅샷**을 사용한다. Stable/Nightly용 배포 브랜치·저장소·고정 URL을 별도로 만드는 것은 필수가 아니다. **한 게임이 두 채널을 동시에 가질 수 있다.**

| 채널 | 태그 예시 | 생성·공개 기준 |
| --- | --- | --- |
| Stable | `v0.28.14` | [Validated 검증과 승인](#stable)을 마친 동일 산출물에 고유 태그 부여. 기존 Stable 기준선을 임의로 교체하지 않는다. |
| Nightly | `nightly-20261024T030149Z-8846ed24be89` | 개발 중 새 HTML 스냅샷이 생성되면 고유 태그를 자동 발행한다. 실행·플레이·회귀 검증은 발행 조건이 아니며 실행 실패, 미완성 기능, 버그를 허용한다. |

Nightly는 Candidate/Validated/Stable과 같은 **품질 등급이 아니라 공개 채널**이다. Nightly 태그 생성만으로 검증 완료·Stable 승격으로 간주하지 않는다. Nightly 변경이 Stable 배포를 자동 갱신하지 않는다. 두 채널 모두 과거 태그를 재지정·삭제하지 않고 새 태그로 갱신한다.

**실제 운영:** 공통 [태그 발행 워크플로](https://github.com/byh-playground/bloom-reference/blob/main/.github/workflows/game-release-tags.yml)를 게임 저장소에서 불변 커밋으로 참조한다. `main` 푸시마다 `nightly-YYYYMMDDTHHMMSSZ-SHA12` 고유 태그를 자동 발행하며 별도 플레이 검증을 발행 조건으로 두지 않는다. Stable은 `workflow_dispatch`에서 **전체 커밋 SHA·제품 버전·검증 승인**을 명시할 때만 생성한다. 동일 태그 재발행은 같은 커밋이면 멱등 처리하고, 다른 커밋으로는 절대 이동하지 않는다.

태그 조회 실패나 미등록 상태를 Stable로 추정하지 않는다. Nightly 프리뷰에서 발생한 오류를 사용자에게 알린다.

#### 태그가 담아야 하는 파일

- **기본 진입점은 태그 루트의 `index.html`이다.** 추가 JS/CSS/SVG/WASM 등 파일이 필요하면 같은 태그 스냅샷에 포함하고 상대 경로가 그 스냅샷 안에서 해결되도록 한다. 단일 HTML에 내장해도 된다.
- 외부 SDK·CDN 의존성은 불변 버전·커밋으로 고정한다. 가변 `main`/`latest`를 참조해 과거 태그의 동작이 바뀌게 하지 않는다.
- 소스 태그에는 개발 원본과 고정한 의존성, 빌드 설정을 함께 둔다. 태그 프리뷰는 해당 스냅샷을 사용하고, 공개 Pages는 같은 커밋에서 아래 절차로 만든 검증된 산출물을 게시한다. 과거 태그를 현재 Pages로 연결하거나 배포를 위해 태그를 이동하지 않는다.
- HTML 파일이 없거나 자산 경로가 누락되면 **프리뷰를 제공할 수 없음**으로 표시한다. 특히 Nightly는 HTML이 존재한다는 사실만으로 정상 작동을 보장하지 않으며, 깨진 최신 빌드를 Stable이나 과거 Nightly로 몰래 바꿔 보여주지 않는다.

<a name="browser-delivery"></a><!-- bloom-anchor -->

#### 브라우저 게임 배포 {#browser-delivery}

- [PM-016][-] **Build Once · 브라우저 공통 빌드와 로딩** — 신규·기존 게임은 GameKit 공통 빌드와 로더를 사용한다. PR과 게시 CI에서 실제 배포 산출물을 검증하고 통과한 파일만 게시한다. 위반 판별: 원본을 그대로 게시하거나 공통 로더·번들·산출물 검사를 생략했다.

1. 게임 저장소에는 편집 가능한 원본을 유지한다. [PM-015](#gamekit-pin)에 따라 도구와 런타임을 고정한다. 별도 출력 디렉터리에서 실행 시점별로 브라우저 코드를 묶고 공통 의존성을 공유한다. 시뮬레이션 Worker의 실행 경계와 자산 경로, 무결성 검사를 유지한다.
2. 독립 실행과 커뮤니티가 같은 배포 파일을 사용한다. 커뮤니티 SDK는 선택한 게임의 필수 코드를 미리 요청한다. 대기 중에는 게임 본체·저장·매칭을 시작하지 않는다. 시연과 본편의 진입점을 구분하고, 불필요한 콘텐츠는 이용 시점에 불러온다.
3. 일시적 요청 실패는 공통 로더에서 제한적으로 재시도한다. 실패를 숨기거나 다른 버전으로 전환하지 않는다. 시연을 포함해 복구할 수 없는 오류는 호출 화면에 전달하고 재시도와 복귀를 지원한다.
4. 신규 게임부터 빌드와 산출물 검사를 첫 배포 경로에 포함한다. 필수 진입점·공통 로더·실행 파일과 사전 로딩 주소의 일치 여부를 검사한다. 커뮤니티 연동 시 SDK와 쇼케이스도 검사한다. 누락·불일치·빌드 실패 시 게시를 중단하고 원본 게시로 우회하지 않는다. 실제 게시 대상과 같은 폴더에서 시작·실패·복귀를 검증한다.

#### 프로젝트 관리와 게임 실행

- [BLOOM World 대시보드](https://byh-playground.github.io/bloom-world/)에서 관리 범위와 공통 과제를 확인한다. 유지보수 대상은 [관리 설정](https://github.com/byh-playground/bloom-world/blob/main/management/projects.json)에서 읽는다. 커뮤니티 등록이나 최근 배포만으로 관리 등급을 변경하지 않는다.
- [BLOOM Community](https://byh-playground.github.io/bloom-community/)에서 등록된 게임을 탐색하고 쇼케이스와 본편을 실행한다. 등록은 [커뮤니티 연동 규격](https://github.com/byh-playground/bloom-community/blob/main/docs/integration.md)을 따른다. 개별 게임의 독립 실행 주소와 [게임 매니페스트 규격](https://github.com/byh-playground/bloom-world/blob/main/playground/MANIFEST.md)은 유지한다.
- 특정 태그를 프리뷰할 때는 해당 소스와 고정한 의존성으로 빌드한 결과를 사용한다. 제품 버전은 기존 버전 규칙을 따르고, Nightly 날짜와 커밋 식별자는 별도 제품 버전으로 취급하지 않는다.
- Nightly 실행 전 **“개발 중인 버전으로 정상 작동을 보장하지 않습니다”**를 표시한다. 실행 실패 시 프리뷰 이용 불가 또는 오류 상태를 숨기지 않는다.

#### 프리뷰 호스팅과 한계

GitHub의 원본 파일 주소는 브라우저용 HTML/JavaScript 호스팅이 아니다. 예를 들어 [GitHack](https://raw.githack.com/)의 불변 태그 CDN URL은 `https://rawcdn.githack.com/<owner>/<repo>/<tag>/index.html` 형태로 만들 수 있다. **태그 자체가 웹서버인 것은 아니며** MIME·상대 파일·CORS·보안 정책을 충족하는 HTTPS 제공자가 필요하다.

GitHack은 HTML 첫 진입에서 확인 화면이 나올 수 있고 무료 서비스라 가용성을 보장하지 않는다. 서비스 장애나 게임별 리소스 제약이 생기면 해당 프리뷰만 이용 불가로 안내하거나 별도 검증된 호스팅 URL을 사용할 수 있다. 기존 GitHub Pages Stable 주소는 유지 가능하지만 **태그마다 별도의 Pages 배포를 의무화하지 않는다.** 실제 브라우저 실행 여부는 게임별로 검증한 범위만 표기한다.

<a name="git"></a><!-- bloom-anchor -->

## Git 운영 {#git}

- [PM-006][-] **Branch-PR Flow · Merge on Verified** — 작업 브랜치에서 `main` 대상 PR을 만들고, 일반 개발은 검증을 마치면 별도 승인을 묻지 않고 머지한다. 사용자가 검토 후 머지를 요구했거나 [작업 권한·승인 경계](ai-development.md#execution-authority)의 별도 승인/검수 조건이 있으면 그 조건을 먼저 충족한다. 작업 전 실제 Git 상태를 확인하고, 병합된 PR·Draft·CI 실패 상태를 Stable로 착각하지 않는다. 위반 판별: 권한과 검증 조건을 충족한 일반 PR 머지를 불필요하게 미뤘거나, 필수 승인·검증 없이 머지했거나, Git 상태 확인 없이 브랜치를 만들었다.

- `main`은 변경을 통합하는 개발 브랜치이며, 각 푸시의 소스 스냅샷을 Nightly로 공개한다. Stable의 공식 기준선은 검증·승인한 불변 태그가 가리키는 커밋이다.
- Candidate와 Stable을 혼동하지 않는다.
- PR/브랜치 작업 전 실제 Git 상태를 먼저 확인한다.
- 이미 병합된 PR, 오래된 커밋, Draft 상태, CI 실패 상태를 Stable로 착각하지 않는다.

<a name="commit"></a><!-- bloom-anchor -->

## 커밋 메시지 {#commit}

- [PM-007][-] **Conventional Commits (한국어·대괄호 prefix)** — 커밋 메시지는 한국어로 쓰고, 첫 줄에 `[bug-fix]`·`[feature]`·`[refactor]`·`[performance]`·`[docs]`·`[test]`·`[build]` prefix와 변경 목적을 적는다. 위반 판별: prefix가 없거나 첫 줄에 목적이 없다.

기본적으로 한국어를 사용하고 변경 목적이 즉시 보이게 작성한다.

```text
[bug-fix] 싱글 시작 오류 수정

- 캠페인 초기화 과정에서 발생하던 예외 수정
```

대표 prefix: `[bug-fix]`, `[feature]`, `[refactor]`, `[performance]`, `[docs]`, `[test]`, `[build]`

<a name="consumer"></a><!-- bloom-anchor -->

## 라이브러리 · Consumer 관리 {#consumer}

공통 라이브러리와 이를 사용하는 게임은 서로 다른 변경 단위로 본다.

```flow
공통 라이브러리 변경 → 라이브러리 검증 → 기준본 확정 → 각 Consumer에서 명시적 업데이트
```

라이브러리가 바뀌었다는 이유만으로 모든 Consumer를 자동으로 동시에 수정하지 않는다. [PM-017](#lifecycle)로 소비 게임의 적용 범위를 먼저 정하고, 해당 변경을 사용하는 대상에만 검증한 버전을 적용한다.

<a name="delivery"></a><!-- bloom-anchor -->

## 결과물 전달 {#delivery}

- [PM-008][-] **Verified Deliverable** — 최종본으로 전달하는 파일은 검증이 끝난 것이어야 하고, Nightly·중간본은 미검증 상태를 명시할 때만 공개한다. 위반 판별: 검증 기록 없는 파일을 최종본으로 전달했다.

사용자에게 최종 결과물처럼 전달하는 파일은 검증이 끝난 결과물이어야 한다.

[Nightly 프리뷰](#tag-preview)는 최종본 전달과 구분하여 **개발 중·미검증 상태**를 명시할 때만 공개한다.

- 중간본·부분 구현본·실패 후보본·검증 전 파일을 최종본처럼 전달하지 않는다.
- 내부 Candidate는 여러 개 만들 수 있지만 최종 전달은 가능한 한 하나로 정리한다.
- 최종 전달 시 파일/커밋, 메인 버전, 필요 시 BUILD_ID, 기준 베이스, 주요 변경, 검증 결과를 남긴다.

<a name="verification"></a><!-- bloom-anchor -->

## 검증 정책 · 배포 기록 {#verification}

<a name="verification-policy"></a><!-- bloom-anchor -->

### 개발 중 검증과 영구 시나리오를 구분 {#verification-policy}

- [PM-009][-] **Scenario E2E · Time Box 180s** — 게임의 영구 회귀 검증은 고정 사용자 시나리오 E2E만 유지하고 단위 테스트는 개발 중 임시 검증에만 쓴다. 반복 사용하는 공통 검사 도구(린트·변환기·빌드 검사)의 고정 입출력 계약 검증은 도구 자체의 검증으로 유지한다. 이외 별도 테스트는 사용자 요청 범위만 허용한다. 한 번의 버그 검증 실행 전체는 180초를 넘기지 않고 벤치마크는 별도 명령으로 분리한다. 위반 판별: 버그마다 회귀 테스트가 누적되거나, 게임 단위 테스트를 공통 검사 도구의 예외로 남기거나, 버그 검증 실행이 180초를 넘는다.

- [PM-014][-] **Correctness Gate · Fast Feedback** — 머지 전 검사(PR 체크·CI·로컬 사전 검증)는 로직 정합성(기대 동작과 실제 동작의 일치)만 확인하는 과정이다. 부하·성능·할당·프레임 시간을 측정하는 로직은 머지 전 검사에 절대 넣지 않고, 별도 명령·별도 실행으로 분리한다. 위반 판별: PR 체크나 사전 검증 실행 목록에 반복 부하·타이밍 측정·벤치마크가 들어 있거나, 성능 수치로 머지를 막는다.

용어: **Correctness Gate** — 머지 전 검사의 역할을 "맞게 동작하는가"의 판정으로 한정하는 것. **Fast Feedback** — 검사가 짧을수록 자주 돌리고 빨리 고친다는 CI 원칙.

이 규칙을 따로 두는 이유: 성능·부하 측정 로직은 눈에 띄지 않게 사전 검증 목록에 들어와 매 PR마다 실행 시간을 늘린다. 한 번 들어오면 작업마다 누적되어 전체 개발 속도가 떨어진다(사용자 확인 2026-11-02). 머지 전에 알아야 하는 것은 "로직이 맞는가"뿐이고, "얼마나 빠른가"는 [PM-009](#verification-policy)의 별도 벤치마크 명령으로 필요할 때만 측정한다. 기능 검증과 성능 검증의 구분은 [AI-012](ai-development.md#simulation-cadence)와 같다.

- **게임 단위 테스트는 기능 개발 중 임시 검증에만 사용한다.** 작업 완료 시 테스트 실행 코드와 실행 목록에서 제거한다. 실행 결과는 해당 PR·검증 기록에 남길 수 있지만 회귀 파일로 계속 쌓지 않는다.
- **게임의 영구 회귀 테스트는 고정 사용자 시나리오 기반 E2E만 유지한다.** 입력 → 플레이 → 전환 → 저장·복구처럼 실제 사용 흐름과 관찰 가능한 결과를 검증한다. 내부 함수명·자료구조·중간 수치에 맞춘 단위 검사를 E2E라는 이름으로 옮겨 남기지 않는다.
- **공통 검사 도구의 자체 검증:** 예를 들어 BLOOM Lint의 정상/위반 fixture, 문서 변환기의 생성·누락 검사는 검사 도구의 공개 입출력 계약을 검증하는 고정 사례다. 게임 버그마다 추가하는 테스트나 내부 구현 상세를 확인하는 테스트에는 이 예외를 적용하지 않는다. 사용자가 별도의 테스트를 요청하면 그 요청 범위·목적·보존 이유를 기록하며 기본 검증 정책을 자동으로 확대하지 않는다.
- 구현을 바꿔도 같은 사용자 흐름의 기대 동작은 유지한다. 새 사용자 흐름이 실제로 추가되면 그 시나리오를 추가하며, 발견한 버그마다 별도 회귀 테스트를 누적하지 않는다.
- **한 번의 버그 검증 실행 전체는 3분(180초)을 넘기지 않는다.** 필요한 고정 시나리오를 선택하고 시간 초과·미실행 범위는 실패 또는 미검증으로 기록한다. 제한을 피하려고 성공 처리하거나 상한을 늘리지 않는다.
- 기능 실행에서 호출·이벤트·제출 횟수를 읽어 중복 실행·기능 계약을 판별하는 것은 정합성 관찰이다. 시간·부하·할당 분포를 재거나 성능 향상을 합격 조건으로 삼는 것은 성능 검증이므로 머지 게이트와 분리한다. 단순 렌더 변경은 [DEV-032](development.md#preload)·[DEV-033](development.md#draw-call-visibility)·[DEV-034](development.md#count-independent-draw-calls)의 코드 근거와 기존 진단의 선택적 1회 관찰을 따른다.
- **성능·부하·할당 벤치마크는 별도 명령으로 분리한다.** 버그 검증의 기본 실행 목록에 섞지 않으며 목적에 맞는 측정 시간을 사용한다. 벤치마크의 비교 조건·환경·관찰값을 기능 검증 결과와 구분한다.

이 절이 검증 정책의 원본이다. 저장소 README·AGENTS는 이 정책을 참조하고 해당 저장소의 실행 명령·시나리오 범위만 안내한다. 배포에 필요한 실제 빌드·산출물 검증은 테스트 파일 보존과 별개다.

<a name="verification-evidence"></a><!-- bloom-anchor -->

### 검증한 의존성과 실패 단계를 기록 {#verification-evidence}

- [PM-010][-] **Evidence-based Verification · Done ≠ Released** — 검증 기록에는 환경(커밋·브라우저/기기·로드한 라이브러리·mock/fallback 여부), 실패 단계, PASS·FAIL·미실행·환경 차단 범위를 적고, mock·소프트웨어 renderer 통과를 실제 경로의 성공으로 보고하지 않는다. 구현 완료·검증 완료·Stable 승격·배포 완료를 같은 것으로 취급하지 않는다. 위반 판별: 미실행 범위 없이 전체 PASS로 보고했다.

**실제 의존성·mock·fallback을 구분한다.** 대체 응답이나 소프트웨어 renderer로 통과한 검사를 실제 서비스·GPU 경로의 성공으로 보고하지 않는다. 실제 RTC 연결을 검증했다면 signaling, peer 연결, 데이터 송수신, 게임 흐름 중 어디까지 확인했는지 기록한다. 로컬 loopback·전송 mock만 통과한 결과는 실제 RTC 검증이 아니다.

- 환경: 실행물 커밋, 브라우저/기기, 실제로 로드한 라이브러리와 버전, backend/renderer, mock·fallback 사용 여부.
- 실패: 의존성 로드 → 초기화 → 연결 → 입력 → 화면/상태 결과 중 실패한 단계와 관찰 증거. 환경 차단과 제품 결함을 구분한다.
- 범위: PASS·FAIL·미실행·환경 차단을 각각 표시한다. 뒤 단계까지 실행하지 못했다면 앞 단계 성공으로 전체 성공을 선언하지 않는다.

시각·모바일 변경은 [UI/UX 확인 기준](visual-ux.html#verification), 수치 변경은 [STAT 계약](stats.html), 지형 변경은 [생성·이동 가능성 검증](../algorithms/terrain-generation.html)과 연결한다. 이 항목은 위 실행 상한과 테스트 보존 정책을 대체하지 않는다.

다음 상태를 서로 같은 것으로 취급하지 않는다.

```flow
구현 완료 ≠ 검증 완료 ≠ Stable 승격 ≠ 배포 완료
```

파일 생성은 배포 완료가 아니며, CI 실행은 검증 성공을 의미하지 않는다. **실제 결과**를 기록한다.

<a name="online-relay-pages"></a><!-- bloom-anchor -->

### 온라인 릴레이와 Pages 배포 검증 {#online-relay-pages}

Cloudflare Workers를 사용하는 게임은 [공통 배포 워크플로](https://github.com/byh-playground/bloom-reference/blob/main/.github/workflows/game-worker.yml)와 [GameKit 서버 모듈의 호출 예제](https://github.com/byh-playground/bloom-gamekit/tree/main/modules/game-server)로 시작한다. 호출하는 게임 저장소에 Wrangler 설정과 게임별 입장 검증을 둔다. PR은 자격증명 없이 번들만 검사하고, main 게시 작업은 Worker 배포 또는 재사용 → 공개 가용성·호환성 확인 → 게임별 입장 검사 → Pages 순서로 연결한다. 이미 실행 중인 Worker를 덮어썼다면 Pages 게시를 막아도 서버는 이전 상태로 돌아가지 않는다.

서버와 클라이언트를 함께 바꾸는 릴리스는 같은 릴리스 소스로 검증한다. 게임이 입장 기준으로 사용하는 프로토콜과 버전을 `/health`와 실제 WebSocket 핸드셰이크에서 확인한다. 버전이 다르거나 확인되지 않으면 의도대로 온라인 입장을 거부한다.

버전 전용 Worker를 별도 주소에 두는 프로젝트는 다음 순서로 전환할 수 있다.

1. 후보 클라이언트와 짝이 되는 새 Worker를 별도 주소에 배포한다. 이미 공개된 클라이언트가 쓰는 Worker는 계속 서비스한다.
2. 후보의 `/health`에서 프로토콜과 버전을 확인한다. 같은 버전의 후보 클라이언트로 실제 핸드셰이크와 방 입장을 확인한다. 다른 버전은 거부되는지 확인한다.
3. 검증한 Worker에 연결하도록 Pages를 게시한다. 공개 주소에서 배포 버전과 실제 브라우저의 온라인 방 입장을 확인한다.

기존 릴레이를 사용하는 변경은 후보 클라이언트와 현재 릴레이의 호환성을 확인하고 게시한다. Pages 빌드에서 `/health`의 버전 검사를 자동화해도 실제 온라인 입장은 배포 후 확인한다. [소울모리 배포 사례](https://github.com/byh-playground/bloom-soulmori/blob/51f90da11f625fc5e3a8a508d61cc2db08c83685/docs/multiplayer-deployment.md#v045-레이드-입장) (근거 사례·역사) · [IO 방 인수 검수](visual-ux.html#io-room-recovery-acceptance)

<a name="rollback"></a><!-- bloom-anchor -->

## 롤백 {#rollback}

- 롤백 대상은 명확한 기준본으로 지정한다.
- 파일명이 오래됐다는 이유만으로 롤백하지 않는다.
- 롤백 대상 기능과 독립적인 리팩터링·성능 개선·버그 수정·구조 정리는 가능한 한 유지한다.
- 롤백 대상에 종속된 변경은 함께 제거한다.

<a name="handoff"></a><!-- bloom-anchor -->

## 핸드오프 {#handoff}

- [PM-011][-] **Handoff Document** — 작업 공간을 옮길 때는 기준본·메인 버전·커밋·완료/진행/남은 작업·중요 결정·폐기 방향·검증 결과·다음 작업 순서를 담은 핸드오프를 쓴다. 위반 판별: 요약만 있고 다음 작업 순서나 기준 커밋이 없다.

대화 또는 작업 공간을 옮길 때는 단순 요약이 아니라 **즉시 작업을 이어갈 수 있는 상태 전달**을 작성한다.

- 현재 Stable / 기준본
- 현재 메인 버전
- BUILD_ID 또는 커밋
- 완료 / 진행 중 / 남은 작업
- 중요 결정
- 폐기된 방향 및 재도입하면 안 되는 Legacy 방향
- 검증 결과
- 다음 작업 순서

새 작업에서는 오래된 기억보다 **핸드오프와 실제 저장소 상태**를 우선한다.

<a name="docs"></a><!-- bloom-anchor -->

## 문서 역할 분리 {#docs}

- [PM-012][-] **Definition of Done · Docs as Code** — 작업 완료에는 변경된 API·사용법·실행 명령·운영 정책의 원본 문서 동기화가 포함된다. 새로 확정된 계약은 해당 기능의 원본 문서와 PR에 남긴다. README는 현재 프로젝트 소개·사용·실행·문서 탐색에 집중하고 기획·변경 이력·검증 기록은 해당 원본에 남긴다. 정책 원문을 여러 문서에 복제하지 않는다. 위반 판별: 해당 원본 문서가 갱신되지 않았거나 새 계약이 PR에 기록되지 않았거나 README에 날짜·버전별 변경 내역, 상세 기획·개발 기록을 누적했다.

| 문서 | 역할 |
| --- | --- |
| README | 현재 프로젝트 소개·주요 특징·사용·실행 방법·관련 문서 링크 |
| PRD / 기획 원본 | 제품 목표·요구사항·기능 기획 및 승인된 설계 |
| CHANGELOG / HISTORY / Releases | 날짜·버전별 변경 이력 (기존 이력 원본을 사용) |
| AGENTS.md | 에이전트와 개발자의 작업 진입 지침 |
| 기술 문서 | 상세 API·아키텍처·기능별 구현 계약 |
| PR | 변경 이유·작업 범위·검증 결과와 미검증 범위 |
| 개발 규칙 | 코딩, 아키텍처, 알고리즘, 구현 원칙 |
| 관리 규칙 | 버전, Stable, Git, 마이그레이션, 배포, 산출물 |
| 사용자 도움말 / Wiki | 게임 규칙과 최종 사용자 사용법 |
| 검증 기록 | 어떤 버전/커밋에서 무엇을 실제로 검증했는지 |

같은 내용을 여러 문서에 복제해 서로 다른 SSOT가 생기지 않게 한다.

README는 누적 일지가 아니라 외부 방문자를 위한 현재형 진입 문서다. 게임은 플레이 링크·대표 이미지(있는 경우)·주요 특징·기본 사용법을 우선한다. 라이브러리·레퍼런스는 모듈/API 색인·퀵스타트·문서 링크가 핵심 사용법인 경우 유지한다. 개인 환경의 절대 경로, 상세 기획·내부 수치·검수 결과·날짜별 패치 내용을 README에 쌓지 않는다. 소개나 사용법이 달라지면 기존 설명을 갱신하고 이전 기록은 PR·기존 이력 원본 또는 불변 Git 원문으로 보존한다. 새 문서는 기존 원본으로 해결할 수 없는 경우에만 만든다. 상세 작성법·유형별 구성 및 플레이 GIF 수동 제작은 [README 작성 가이드](readme-writing.md)를 따른다.

문서를 동기화할 때는 오래된 설명·삭제된 경로 참조도 정리한다. 실제 검증 결과는 해당 작업 PR에 남긴다([PM-010](#verification-evidence)). 완료 보고에서 이 동기화를 확인하는 절차는 [AI-014](ai-development.md#verification)를 따른다.

<a name="consumer-cases"></a><!-- bloom-anchor -->

### 소비 게임 사례 링크 {#consumer-cases}

규칙·가이드가 소비 게임이나 GameKit의 실제 코드를 사례로 들 때는 **대표 사례**와 **근거 사례**를 구분한다. 전체 색인은 [소비 게임 사례 색인](../docs/consumer-cases.md)이 소유하고, 이 절은 선정·표기 기준만 소유한다.

| 구분 | 뜻 | 링크 형식 | 필수 메타데이터 |
| --- | --- | --- | --- |
| 대표 사례 | 지금 따라 하거나 현재 상태를 확인할 대상 | 소비 게임 `main` 링크 (`blob/main/...`·`tree/main/...`, 저장소 루트 링크 금지) | 게임, 확인일, 현재 상태(파일 존재·역할 유지 여부) |
| 근거 사례 | 당시 판단·측정·검수의 증거 | 40자 커밋 permalink 또는 PR 링크 | 역사 표시, 당시 버전·맥락, 복사 대상 아님 |

- **선정**: 현재 계약·API·구현 방식을 보여 주는 사례만 대표로 올린다. 특정 버전의 수치·실패·검수 기록처럼 시점이 본질인 사례는 처음부터 근거로 둔다.
- **교체**: 대표 사례의 파일이 `main`에서 사라지거나 역할이 바뀌면 현재 위치로 링크를 갱신하고 확인일을 새로 적는다. 현재 위치를 특정할 수 없으면 대표로 남기지 않는다.
- **강등**: 갱신할 현재 위치가 없거나 사례가 더 이상 현재 방식을 대표하지 못하면 근거 사례로 강등한다. 강등할 때는 permalink를 유지하고 역사 표시와 강등 사유를 색인에 남긴다. 근거 사례를 현재 구현의 복사 대상으로 인용하지 않는다.
- **단축 해시 금지**: 커밋 링크는 40자 전체 해시를 쓴다. 단축 해시(7~39자) 링크는 대상이 바뀌어도 알아차리기 어려우므로 쓰지 않으며, 오프라인 검사가 이를 막는다.
- **PM-015와의 구분**: [PM-015](#gamekit-pin)의 해시 고정 금지는 게임이 GameKit 배포 모듈을 가져오는 소비 버전 고정에 대한 것이다. 사례 링크의 permalink는 재현 증거 기록이므로 PM-015 위반이 아니다. 반대로 대표 사례의 `main` 링크를 GameKit 소비 버전 고정으로 쓰지 않는다.
- GameKit 공식 API를 가리키는 링크는 현재 API 안내이므로 대표 사례로 보고 `main` 링크를 쓴다. 특정 커밋의 API 동작을 증거로 들 때만 근거 사례로 고정한다.
- PR 링크는 머지 시점의 검수·변경 기록이므로 근거 사례로 분류한다.
- 새 사례를 추가하거나 대표 링크를 교체·강등하면 색인을 같은 변경에서 갱신한다. HTML 전용 가이드·알고리즘 레퍼런스·규칙 Markdown의 사례 링크가 색인에 없거나, 색인 행의 링크가 본문에서 사라졌거나, 색인의 규칙 ID가 실존하지 않거나 확인일이 유효하지 않으면 오프라인 검사가 실패한다. 외부 링크의 실존 여부는 네트워크 검사로 머지를 막지 않고([PM-014](#verification-policy)), 대표 사례 확인일에 사람이 확인한 결과를 색인에 남긴다.

<a name="complexity"></a><!-- bloom-anchor -->

## 최소 복잡성 원칙 {#complexity}

- [PM-013][-] **KISS · Minimal Complexity** — 관리 계층(버전·호환 계층·문서·분기)은 실제 문제를 해결하는 경우에만 추가한다. 위반 판별: 사용처 없는 관리 요소가 추가되었다.

관리 체계 자체가 프로젝트보다 복잡해지지 않게 한다.

- 메인 버전 하나
- Stable 기준본 하나
- 불필요한 Compatibility Layer 없음
- 불필요한 별도 Schema / Protocol Version 없음
- 불필요한 중간 산출물 전달 없음
- 불필요한 문서 중복 없음

> 새 관리 계층은 **실제 문제를 해결하는 경우에만** 추가한다.

<a name="summary"></a><!-- bloom-anchor -->

## 핵심 요약 {#summary}

| 영역 | 핵심 규칙 |
| --- | --- |
| 버전 | **MAJOR = 제품 세대 / MINOR = 비호환 변경 / PATCH = 호환 변경** |
| 마이그레이션 | **교체 후 정리. 호환 계층은 명시적 예외.** |
| 기준본 | 항상 하나의 명확한 Stable / SSOT에서 시작 |
| 승격 | Candidate → Validated → Stable |
| 릴리즈 프리뷰 | 고유 Git 태그에 고정한 스냅샷을 프리뷰. Stable은 검증·승인, Nightly는 실행 보장 없음. |
| 완료 | 구현 + 시나리오 검증 + 임시 검사·Legacy 정리 + 관련 문서 동기화 |
| 복잡성 | 실제 필요가 없는 버전·호환 계층·문서·분기를 만들지 않음 |
