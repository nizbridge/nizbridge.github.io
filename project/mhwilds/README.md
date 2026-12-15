# Hunter's Forge · Monster Hunter Wilds simulator

정적 HTML/CSS/JavaScript 시뮬레이터입니다. `index.html`을 직접 열거나 정적 서버에서 제공하면 됩니다.

## 기능

- 목표 스킬 레벨, 무기, 호석, 방어구 고정, 최소 방어력으로 빠른 조합 후보 검색
- 몬스터 계열 또는 개별 방어구를 검색 후보에서 제외 (이 데이터 스냅샷의 32개 몬스터 계열 지원)
- 무기/방어구 장식품 슬롯을 분리하여 장식품 배치
- 희귀도 8 아티어 무기를 거극 아티어로 강화한 경우 시리즈·그룹 효과를 각각 지정하고 무기를 발동 장비 수에 포함
- 장비 수동 편집, 스킬·방어력·속성 내성·세트/그룹 스킬 합산
- 세트 이름 저장·수정·삭제 및 JSON 가져오기/내보내기
- 방어구·장식품·스킬 도감 검색

검색은 상위 후보를 단계별로 좁히는 **휴리스틱 탐색**입니다. 모든 가능한 조합을 완전 탐색하거나 최적해를 보장하지 않습니다. 세트/그룹 효과는 발동 장비 수를 표시하며, 발동 효과를 일반 스킬 레벨에 더하지 않습니다. 거극 아티어 효과는 실제 무기에 부여된 옵션을 직접 선택해야 합니다. 실제 게임 버전에 따라 데이터가 바뀔 수 있습니다.

검색 결과는 최대 420개의 탐색 후보 중 조건을 만족한 조합을 모두 보관하고, 화면에는 페이지당 12개씩 표시합니다. 페이지 이동으로 나머지 후보를 볼 수 있습니다.

방어력은 원본 데이터의 방어구 **기본 방어력** 합계입니다. 무기 강화, 방어구 강화, 스킬에 따른 실제 방어력 변화는 계산하지 않습니다. 실제 무기 대신 슬롯 프리셋을 선택할 수도 있습니다.

## 데이터

데이터는 [cecilbowen/mhwilds-set-search](https://github.com/cecilbowen/mhwilds-set-search)의 2026-02-28 커밋 `2cf89ea3baa8f7494b81d68fb00c427eeadc3860`에서 정규화했습니다. 원본 프로젝트의 MIT 저작권 표시와 허가문은 [THIRD_PARTY_LICENSE.md](./THIRD_PARTY_LICENSE.md)에 보존했습니다. 방어구 703개의 한국어 이름은 [인벤 와일즈 방어구 DB](https://mhf.inven.co.kr/db/mhwilds/armor/), [Kiranico 방어구 도감](https://mhwilds.kiranico.com/ko/data/armor-series), [GameConductor 방어구 도감](https://wilds.gameconductor.com/ko/armor/)의 한글 표기와 대조해 앱에 포함했습니다. 이 데이터 스냅샷의 방어구명은 인터넷 연결 없이 표시됩니다. 무기와 호석 이름은 [MHDB Wilds API](https://docs.wilds.mhdb.io/)의 영어·한국어 목록을 ID로 대조해 적용하며, 처음 열 때 인터넷 연결이 필요하고 이후 7일간 브라우저 저장소에 대응표를 보관합니다. 한국어 스킬 검색 별칭은 앱에 포함되어 있습니다.

장식품 361개의 한국어 이름은 [Kiranico 영문](https://mhwilds.kiranico.com/data/decorations)·[한국어](https://mhwilds.kiranico.com/ko/data/decorations) 목록을 같은 항목 순서로 대조해 앱에 포함했습니다. 장식품 이름은 인터넷 연결 없이 표시됩니다.

스킬 135개의 한국어 이름과 요약 설명은 [인벤 와일즈 스킬 DB](https://mhf.inven.co.kr/db/mhwilds/skill/)를 참고하고 [Kiranico 영문](https://mhwilds.kiranico.com/data/skills)·[한국어](https://mhwilds.kiranico.com/ko/data/skills) 목록을 대조해 앱에 포함했습니다. 스킬 도감과 세트 요약의 설명은 인터넷 연결 없이 한국어로 표시됩니다. 원본 영어 설명은 데이터의 `enDescription`에 보존합니다.

원본 데이터가 갱신되면 다음 명령으로 `data/wilds.json`과 `data/wilds.js`를 다시 생성할 수 있습니다.

```sh
python3 scripts/build_data.py /path/to/mhwilds-set-search-master
```
