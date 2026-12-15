# LMU Setup

차량·트랙별 세팅값을 사이트에서 확인하고 인게임에 직접 입력하는 개인용 라이브러리입니다.

- 기준: V1.5 (2026-12-08), Hotfix 1.5.0.1 확인, 검토일 2026-12-15
- 368개 차량·트랙 조합: 검색 후 **주요 세팅값 보기**에서 리어 윙·브레이크 밸런스·TC/ABS·타이어 압력만 확인. 바르셀로나 Hypercar는 변경된 컴파운드 안내도 표시합니다. 동일한 압력은 네 바퀴 또는 앞/뒤로 묶습니다.
- 기본값과의 차이는 아직 확보하지 않았으므로 우선 조정할 참고값입니다. 나머지는 기본값으로 시작하고 연료는 경기 길이에 맞춥니다.
- 원본 표시값을 보존했으며 V1.5 실주행 검증본은 아닙니다. 다른 차량 기반 추정값은 카드에 표시합니다.
- 셋업 파일 생성·다운로드는 사용하지 않습니다. 기존 SVM 898개와 생성 스크립트를 제거했습니다.

## 데이터

- `data/normalized/manual-setups.json`: 수동 입력용 기준값·출처·검증 상태
- `data/normalized/lmu-setup-db-2026-07.json`: 기존 데이터베이스 보존
- `data/derived/catalog.json`: 사이트용 생성 데이터
- `data/derived/raw-data.json`: 서킷·차량 특성
- 과거 manifest와 릴리스 문서는 이력이며, 과거 파일 경로는 더 이상 제공되지 않습니다.

## 실행

```bash
python3 scripts/build_catalog.py
python3 scripts/build_raw_data.py
python3 -m http.server 4173
```

[로컬 사이트](http://localhost:4173/web/)에서 확인합니다. 세팅값 변경은 기준 JSON에 반영한 뒤 카탈로그를 재생성합니다.

V1.5 영향과 제한은 [릴리스 기록](docs/releases/2026-12-v1.5.md)에 있습니다.
