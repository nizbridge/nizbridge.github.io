# LMU 인수인계

갱신: 2026-12-15

사용자는 SVM을 사용하지 않고 사이트에서 값을 확인해 인게임에 직접 입력하기로 했다. 셋업 파일을 생성하지 않는다.

- 프로젝트: /Users/kimss/git/nizbridge/project/lmu (상위 nizbridge 저장소 소속)
- 현재 기준: V1.5, 2026-12-08. Hotfix 1.5.0.1도 확인했다.
- 기준 데이터: data/normalized/manual-setups.json, 웹용 산출: data/derived/catalog.json
- 368개 조합의 기존 표시값을 보존했다. SVM 설정 인덱스는 인게임 값으로 사용하지 않는다.
- 기존 SVM 898개와 build_v141/v142/v143_candidates.py를 제거했다. 과거 manifest는 이력만 보존한다.
- 사이트에서 검색 → 세팅값 보기 → 수동 입력. 다운로드 기능은 제거했다.
- 기존 다른 차량 기반 추정값은 INFERRED_VALIDATE로 유지한다. 실제 차량의 범위·단위와 대조해야 한다.
- V1.5 실주행 검증은 수행하지 않았다. sourceSetupRelease는 실제 값의 출처이며 release는 검토 대상 게임 버전이다.
- 공식 패치로 확인된 컴파운드 변경·검토 항목만 반영했으며, BoP를 이유로 임의 수치를 만들지 않는다.
- 신규 Watkins Glen/Indianapolis, 미지원 차량·트랙에는 검증되지 않은 값을 생성하지 않는다.
- Fixed 이벤트는 세팅 변경이 제한된다.

재생성: python3 lmu/scripts/build_catalog.py (저장소 작업 디렉터리 기준).
상세 변경: docs/releases/2026-12-v1.5.md.
사용자가 최신화를 요청할 때 공식 자료 확인 → 수동 입력 기준 JSON/릴리스 기록 갱신 → 카탈로그 재생성. 원격 배포 여부는 로컬 수정과 구분한다.
기존 사용자 변경 및 LMU 외 프로젝트 변경을 보존한다.
