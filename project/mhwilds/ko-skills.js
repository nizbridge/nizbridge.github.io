(()=>{
'use strict';
// Korean skill names and summaries checked against the Korean Wilds skill databases.
window.WILDS_KO_SKILLS = {
  "Adaptability": {
    "name": "환경 적응",
  "description": "더위, 추위 및 피해를 주는 지형에 대한 내성을 얻습니다."
  },
  "Adrenaline Rush": {
    "name": "교격",
  "description": "몬스터의 공격에 맞춰 회피하면 일정 시간 공격력이 증가합니다."
  },
  "Agitator": {
    "name": "도전자",
  "description": "대형 몬스터가 분노한 동안 공격력과 회심률이 상승합니다."
  },
  "Airborne": {
    "name": "비연",
    "description": "점프 공격이 강화된다."
  },
  "Ambush": {
    "name": "급습",
  "description": "대형 몬스터에게 기습 공격을 성공하면 일정 시간 공격력이 상승합니다."
  },
  "Antivirus": {
    "name": "무아지경",
  "description": "광룡 바이러스에 감염되었을 때 극복하기 쉬워지고, 극복 후 회심률이 증가합니다."
  },
  "Aquatic/Oilsilt Mobility": {
    "name": "물가/기름 진흙 적응",
  "description": "물가와 기름 진흙에서 받는 행동 제한, 물살의 영향에 대한 내성을 얻습니다."
  },
  "Artillery": {
    "name": "포술",
  "description": "건랜스 포격, 용격포, 차지액스 병 공격, 철갑유탄 등 폭발 공격의 위력이 증가합니다."
  },
  "Attack Boost": {
    "name": "공격",
    "description": "플레이어의 공격력을 올린다."
  },
  "Ballistics": {
    "name": "탄도 강화",
  "description": "탄과 화살이 최대 위력을 내는 거리가 늘어나며, 레벨에 따라 위력도 증가합니다."
  },
  "Bind Resistance": {
    "name": "속박 내성",
  "description": "실 속박과 동결 상태에 대한 내성을 얻습니다."
  },
  "Bladescale Honing": {
    "name": "칼날비늘 연마",
  "description": "무기를 든 상태에서 몬스터의 공격에 맞춰 회피하면 특수한 예리도를 얻습니다."
  },
  "Bladescale Loading": {
    "name": "칼날비늘 장전",
  "description": "무기를 든 상태에서 몬스터의 공격에 맞춰 회피하면 특수한 탄이나 병을 얻습니다."
  },
  "Blast Attack": {
    "name": "폭파속성 강화",
  "description": "폭파속성 축적치가 증가합니다. 무기의 속성치 강화에는 상한이 있습니다."
  },
  "Blast Functionality": {
    "name": "폭파병 추가",
  "description": "활에 폭파병을 장착할 수 있습니다."
  },
  "Blast Resistance": {
    "name": "폭파 피해 내성",
    "description": "폭파 피해에 대한 내성을 얻는다."
  },
  "Bleeding Resistance": {
    "name": "열상 내성",
    "description": "열상 상태에 대한 내성을 얻는다."
  },
  "Blight Resistance": {
    "name": "속성 피해 내성",
  "description": "모든 속성 피해 상태에 대한 내성을 얻습니다."
  },
  "Blindsider": {
    "name": "섬광 강화",
  "description": "자신이 일으킨 섬광이 효과를 발휘할 확률이 높아집니다."
  },
  "Bludgeoner": {
    "name": "둔기 사용",
    "description": "예리도가 나쁠 때 주는 대미지가 오른다."
  },
  "Bombardier": {
    "name": "보머",
  "description": "폭탄 계열 아이템의 피해량이 증가합니다."
  },
  "Botanist": {
    "name": "식생학",
  "description": "약초 등 소비 아이템의 채집량이 증가합니다."
  },
  "Burst": {
    "name": "연격",
  "description": "연속 공격을 맞히면 공격력과 속성치가 단계적으로 증가합니다. 상승량은 무기 종류에 따라 다릅니다."
  },
  "Catburglar": {
    "name": "냥냥봉",
  "description": "회심 공격이 발생하면 낮은 확률로 아이템을 얻습니다."
  },
  "Charge Master": {
    "name": "차지 마스터",
  "description": "모으기 공격의 속성치와 상태 이상 축적치가 증가합니다."
  },
  "Charge Up": {
    "name": "모으기 타격 강화",
  "description": "해머 모으기 공격의 기절 위력과 피해량이 증가합니다."
  },
  "Cliffhanger": {
    "name": "클라이머",
  "description": "덩굴에 매달려 행동할 때 소비하는 스태미나가 줄어듭니다."
  },
  "Coalescence": {
    "name": "전화위복",
  "description": "상태 이상이나 속성 피해를 해제하면 일정 시간 속성치와 상태 이상치가 상승합니다."
  },
  "Constitution": {
    "name": "체술",
  "description": "회피처럼 스태미나를 고정량 소비하는 행동의 소비량이 감소합니다."
  },
  "Convert Element": {
    "name": "속성 변환",
  "description": "속성 공격을 받으면 일정 시간 용속성 계열 효과를 얻습니다. 효과 종료 후에는 재발동 대기 시간이 있습니다."
  },
  "Convert Thunder Resistance": {
    "name": "내성 변환〖번개〗",
  "description": "번개 내성치가 높을수록 무기의 속성 공격치가 상승합니다."
  },
  "Counterstrike": {
    "name": "역습",
  "description": "공격을 받아 날아간 뒤 일정 시간 공격력이 상승합니다."
  },
  "Crackling Cornpopper": {
    "name": "구운 포수수",
  "description": "건랜스 용격 게이지가 붉게 점멸하는 동안 포격 위력과 불속성 공격치가 상승합니다."
  },
  "Critical Boost": {
    "name": "슈퍼회심",
    "description": "회심 공격 대미지가 증가한다."
  },
  "Critical Draw": {
    "name": "발도술〖기〗",
  "description": "무기 발도 행동 후 일정 시간 회심률이 상승합니다. 탑승 중에는 발동하지 않습니다."
  },
  "Critical Element": {
    "name": "회심격〖속성〗",
  "description": "회심 공격의 불·물·번개·얼음·용속성 피해량이 증가합니다."
  },
  "Critical Eye": {
    "name": "간파",
    "description": "회심률이 상승한다."
  },
  "Critical Status": {
    "name": "회심격〖특수〗",
  "description": "회심 공격의 마비·독·수면·폭파 축적치가 증가합니다."
  },
  "Darkside": {
    "name": "암흑",
  "description": "일부 모아베기를 2단계 이상 모으면 피해를 받는 대신 일정 시간 공격력이 상승합니다."
  },
  "Defense Boost": {
    "name": "방어",
  "description": "방어력이 증가하고, 레벨에 따라 속성 내성치도 증가합니다."
  },
  "Divine Blessing": {
    "name": "정령의 가호",
  "description": "일정 확률로 받는 피해를 줄입니다."
  },
  "Dragon Attack": {
    "name": "용속성 공격 강화",
  "description": "용속성 공격치가 증가합니다. 무기의 속성치 강화에는 상한이 있습니다."
  },
  "Dragon Resistance": {
    "name": "용 내성",
  "description": "용 내성이 증가하고, 레벨에 따라 방어력도 증가합니다."
  },
  "Earplugs": {
    "name": "귀마개",
  "description": "대형 몬스터의 포효에 대한 내성을 얻습니다."
  },
  "Elemental Absorption": {
    "name": "속성 흡수",
  "description": "속성 공격을 받으면 일정 시간 속성 계열 효과를 얻습니다. 효과 종료 후에는 재발동 대기 시간이 있습니다."
  },
  "Entomologist": {
    "name": "곤충박사",
  "description": "곤충형 소형 몬스터를 토벌하면 일부 예외를 제외하고 갈무리할 수 있는 사체가 남습니다."
  },
  "Evade Extender": {
    "name": "회피 거리 UP",
    "description": "회피 시 이동 거리가 길어진다."
  },
  "Evade Window": {
    "name": "회피 성능",
    "description": "회피 시 무적 시간이 늘어난다."
  },
  "Evading Reload": {
    "name": "회피 장전",
  "description": "회피하면 선택 중인 탄이 자동 장전됩니다."
  },
  "Exhaust Functionality": {
    "name": "멸기병 추가",
  "description": "활에 멸기병을 장착할 수 있습니다."
  },
  "Fire Attack": {
    "name": "불속성 공격 강화",
  "description": "불속성 공격치가 증가합니다. 무기의 속성치 강화에는 상한이 있습니다."
  },
  "Fire Resistance": {
    "name": "불 내성",
  "description": "불 내성이 증가하고, 레벨에 따라 방어력도 증가합니다."
  },
  "Flayer": {
    "name": "쇄인자격",
  "description": "상처를 내기 쉬워지며, 공격으로 피해를 축적하면 추가 무속성 피해가 발생합니다. 일부 공격은 제외됩니다."
  },
  "Flinch Free": {
    "name": "움찔 감소",
  "description": "가벼운 공격을 받을 때의 경직이 줄어듭니다."
  },
  "Focus": {
    "name": "집중",
  "description": "모으기 공격의 충전 속도와 각종 무기 게이지의 축적 속도가 빨라집니다."
  },
  "Foray": {
    "name": "공세",
  "description": "독 또는 마비 상태인 대형 몬스터를 공격할 때 공격력과 회심률이 상승합니다."
  },
  "Free Meal": {
    "name": "만족감",
  "description": "먹거나 마시는 아이템을 일정 확률로 소모하지 않습니다."
  },
  "Geologist": {
    "name": "지질학",
  "description": "채집 지점에서 얻는 아이템 수가 증가합니다."
  },
  "Grillmaster": {
    "name": "불꽃 요리사",
  "description": "고기를 구우면 예리도가 회복되고 일정 시간 공격 성능이 상승합니다. 결과에 따라 효과가 달라집니다."
  },
  "Guard": {
    "name": "가드 성능",
  "description": "가드 시 경직과 스태미나 소비가 줄어듭니다."
  },
  "Guard Up": {
    "name": "가드 강화",
  "description": "가드 피해를 줄이고, 평소에는 막을 수 없는 공격도 가드할 수 있습니다."
  },
  "Handicraft": {
    "name": "장인",
  "description": "무기의 예리도 게이지가 늘어납니다. 원래 게이지의 한도를 넘을 수는 없습니다."
  },
  "Heroics": {
    "name": "재난대처능력",
  "description": "체력이 최대치의 35% 이하이면 공격력과 방어력이 상승합니다."
  },
  "Horn Maestro": {
    "name": "피리 명인",
  "description": "수렵피리 선율 효과의 지속 시간이 늘어납니다. 무기를 바꾸면 효과가 사라집니다."
  },
  "Hunger Resistance": {
    "name": "배고픔 내성",
  "description": "시간이 지나면서 감소하는 스태미나 최대치를 억제합니다."
  },
  "Ice Attack": {
    "name": "얼음속성 공격 강화",
  "description": "얼음속성 공격치가 증가합니다. 무기의 속성치 강화에는 상한이 있습니다."
  },
  "Ice Resistance": {
    "name": "얼음 내성",
  "description": "얼음 내성이 증가하고, 레벨에 따라 방어력도 증가합니다."
  },
  "Intimidator": {
    "name": "위협",
  "description": "소형 몬스터에게 발견되어도 전투가 시작될 확률이 낮아집니다. 일부 종에는 효과가 없습니다."
  },
  "Iron Skin": {
    "name": "방어력 DOWN 내성",
  "description": "방어력 감소 상태에 대한 내성을 얻습니다."
  },
  "Item Prolonger": {
    "name": "아이템 사용 강화",
  "description": "일부 아이템의 효과 지속 시간이 늘어납니다."
  },
  "Jump Master": {
    "name": "점프 철인",
  "description": "점프 중 공격을 받아도 경직되지 않습니다."
  },
  "Latent Power": {
    "name": "힘의 해방",
  "description": "특정 조건을 만족하면 일정 시간 회심률이 상승하고 고정 스태미나 소비량이 감소합니다."
  },
  "Leap of Faith": {
    "name": "뛰어들기",
  "description": "대형 몬스터를 향해 점프 회피할 수 있고, 회피 거리도 늘어납니다."
  },
  "Load Shells": {
    "name": "포탄 장전",
  "description": "건랜스의 장전 수와 차지액스의 차지 수가 늘어납니다."
  },
  "Marathon Runner": {
    "name": "런너",
  "description": "대시처럼 스태미나를 계속 소비하는 행동의 소비량이 감소합니다."
  },
  "Master's Touch": {
    "name": "달인의 재주",
  "description": "회심 공격이 발생하면 예리도 소모를 억제합니다."
  },
  "Maximum Might": {
    "name": "혼신",
  "description": "스태미나가 가득 찬 상태를 잠시 유지하면 회심률이 상승합니다."
  },
  "Mind's Eye": {
    "name": "심안",
  "description": "공격이 튕길 확률이 줄고 단단한 부위에 주는 피해가 증가합니다."
  },
  "Mushroomancer": {
    "name": "버섯 애호가",
  "description": "평소 먹을 수 없는 버섯을 먹고 그 효과를 얻을 수 있습니다."
  },
  "Normal Shots": {
    "name": "통상탄/통상화살 강화",
  "description": "보우건 통상탄과 활의 통상화살·비연 쏘기 공격력이 증가합니다."
  },
  "Offensive Guard": {
    "name": "공격적인 방어",
  "description": "적절한 타이밍에 가드하면 일정 시간 공격력이 상승합니다."
  },
  "Opening Shot": {
    "name": "퍼스트샷",
  "description": "보우건 장전 속도가 빨라지고, 최대 장전 상태에서 발사한 탄의 위력이 상승합니다."
  },
  "Outdoorsman": {
    "name": "헌터 생활",
  "description": "낚시, 고기 굽기, 운반 기술이 향상됩니다."
  },
  "Palico Rally": {
    "name": "동반자 지휘",
  "description": "동반자의 공격력과 방어력이 증가합니다."
  },
  "Para Functionality": {
    "name": "마비병 추가",
  "description": "활에 마비병을 장착할 수 있습니다."
  },
  "Paralysis Attack": {
    "name": "마비속성 강화",
  "description": "마비속성 축적치가 증가합니다. 무기의 속성치 강화에는 상한이 있습니다."
  },
  "Paralysis Resistance": {
    "name": "마비 내성",
    "description": "마비 상태의 시간을 단축한다."
  },
  "Partbreaker": {
    "name": "파괴왕",
  "description": "대형 몬스터의 부위를 파괴하기 쉬워지고, 집중 약점 공격으로 상처를 파괴할 때 피해가 증가합니다."
  },
  "Peak Performance": {
    "name": "완전 충전",
  "description": "체력이 최대일 때 공격력이 상승합니다."
  },
  "Piercing Shots": {
    "name": "관통탄/용화살 강화",
  "description": "보우건 관통탄과 활의 용화살·용의 천천시 공격력이 증가합니다."
  },
  "Poison Attack": {
    "name": "독속성 강화",
  "description": "독속성 축적치가 증가합니다. 무기의 속성치 강화에는 상한이 있습니다."
  },
  "Poison Duration Up": {
    "name": "독 대미지 강화",
  "description": "몬스터에게 부여한 독의 지속 시간이 늘어납니다."
  },
  "Poison Functionality": {
    "name": "독병 추가",
    "description": "활 장비 중, 독병을 장착할 수 있게 한다."
  },
  "Poison Resistance": {
    "name": "독 내성",
    "description": "독 상태에서 받는 대미지가 줄어든다."
  },
  "Power Prolonger": {
    "name": "강화 지속",
  "description": "태도, 쌍검, 슬래시액스, 차지액스, 조충곤의 강화 상태가 오래 지속됩니다."
  },
  "Power Stone": {
    "name": "파워스톤",
  "description": "광석을 입수하면 일정 시간 공격력이 상승합니다."
  },
  "Protective Polish": {
    "name": "칼날 연마",
  "description": "무기를 연마한 뒤 일정 시간 예리도가 떨어지지 않습니다."
  },
  "Punishing Draw": {
    "name": "발도술〖힘〗",
  "description": "발도 공격에 기절 효과가 추가·강화되고 공격력도 약간 상승합니다. 탑승 중에는 발동하지 않습니다."
  },
  "Quick Sheathe": {
    "name": "납도술",
    "description": "무기를 집어넣는 속도가 빨라진다."
  },
  "Rapid Fire Up": {
    "name": "속사 강화",
  "description": "라이트보우건 속사 공격이 강화됩니다."
  },
  "Rapid Morph": {
    "name": "고속 변형",
  "description": "슬래시액스와 차지액스의 변형 속도와 변형 공격력이 상승합니다."
  },
  "Razor Sharp": {
    "name": "명검",
    "description": "예리도 소모를 억제한다."
  },
  "Recovery Speed": {
    "name": "회복 속도",
  "description": "피해를 입은 뒤 체력 게이지의 붉은 부분이 더 빨리 회복됩니다."
  },
  "Recovery Up": {
    "name": "체력 회복량 UP",
  "description": "체력을 회복할 때 회복량이 증가합니다."
  },
  "Resentment": {
    "name": "앙심",
  "description": "체력 게이지에 붉은 부분이 남아 있는 동안 공격력이 상승합니다."
  },
  "Rice Ball": {
    "name": "주먹밥",
  "description": "고우키 전용 액션의 공격력과 기절 위력이 증가합니다."
  },
  "Self-Improvement": {
    "name": "연찬",
  "description": "퀘스트 시간이 지날수록 공격력과 방어력이 상승하며, 30분이 지나면 최대가 됩니다."
  },
  "Shock Absorber": {
    "name": "완충",
  "description": "동료를 공격하거나 동료의 공격을 받아도 피해 경직이 발생하지 않습니다."
  },
  "Sleep Attack": {
    "name": "수면속성 강화",
  "description": "수면속성 축적치가 증가합니다. 무기의 속성치 강화에는 상한이 있습니다."
  },
  "Sleep Functionality": {
    "name": "수면병 추가",
  "description": "활에 수면병을 장착할 수 있습니다."
  },
  "Sleep Resistance": {
    "name": "수면 내성",
    "description": "수면 상태의 시간을 단축한다."
  },
  "Slicked Blade": {
    "name": "물에 젖은 명검",
  "description": "물에 젖거나 거품 상태가 되면 일정 시간 회심률이 상승합니다. 두 조건의 효과는 중복됩니다."
  },
  "Slugger": {
    "name": "KO술",
  "description": "몬스터를 기절시키는 위력이 증가합니다."
  },
  "Special Ammo Boost": {
    "name": "특수 사격 강화",
  "description": "보우건 특수탄과 활의 용화살·용의 천천시·유도 화살 위력이 증가합니다."
  },
  "Speed Eating": {
    "name": "빨리 먹기",
  "description": "고기나 아이템을 먹는 속도가 빨라집니다."
  },
  "Speed Sharpening": {
    "name": "숫돌 사용 고속화",
    "description": "숫돌 사용 시간이 짧아진다."
  },
  "Spread/Power Shots": {
    "name": "산탄/강사 강화",
  "description": "보우건 산탄과 활의 강사·퀵샷 공격력이 증가합니다."
  },
  "Stamina Surge": {
    "name": "스태미나 급속 회복",
    "description": "스태미나의 회복 속도가 빨라진다."
  },
  "Stamina Thief": {
    "name": "스태미나 탈취",
  "description": "특정 공격의 몬스터 피로 누적 효과가 증가합니다."
  },
  "Stench Resistance": {
    "name": "악취 내성",
    "description": "악취 상태에 대한 내성을 얻는다."
  },
  "Stun Resistance": {
    "name": "기절 내성",
    "description": "기절 상태의 시간을 단축한다."
  },
  "Survival Expert": {
    "name": "환경 이용 지식",
  "description": "환경 요소를 이용할 때 체력을 추가로 회복할 수 있습니다."
  },
  "Synergy": {
    "name": "연계 프로그램",
  "description": "비천나선참을 사용하면 일정 시간 자신과 주변 아군의 회심률이 상승합니다."
  },
  "Synthetic Shield": {
    "name": "방패 장착",
  "description": "저스트 가드에 성공하면 일정 시간 자신과 주변 아군의 방어력이 상승합니다."
  },
  "Tetrad Shot": {
    "name": "포스샷",
  "description": "보우건 탄이나 활 병의 4발째 이후 회심률과 4·6발째 공격력이 상승합니다."
  },
  "Thunder Attack": {
    "name": "번개속성 공격 강화",
  "description": "번개속성 공격치가 증가합니다. 무기의 속성치 강화에는 상한이 있습니다."
  },
  "Thunder Resistance": {
    "name": "번개 내성",
  "description": "번개 내성이 증가하고, 레벨에 따라 방어력도 증가합니다."
  },
  "Tool Specialist": {
    "name": "정비",
  "description": "특수 장비의 재사용 대기 시간이 줄어듭니다."
  },
  "Tremor Resistance": {
    "name": "내진",
    "description": "지면 진동에 대한 내성을 얻는다."
  },
  "Water Attack": {
    "name": "물속성 공격 강화",
  "description": "물속성 공격치가 증가합니다. 무기의 속성치 강화에는 상한이 있습니다."
  },
  "Water Resistance": {
    "name": "물 내성",
  "description": "물 내성이 증가하고, 레벨에 따라 방어력도 증가합니다."
  },
  "Weakness Exploit": {
    "name": "약점 특효",
  "description": "몬스터의 약점이나 상처 부위를 공격할 때 회심률이 상승합니다."
  },
  "Whiteflame Torrent": {
    "name": "백열의 격류",
  "description": "공격을 적중시키면 일정 확률로 추가 피해를 줍니다."
  },
  "Wide-Range": {
    "name": "광역화",
  "description": "일부 아이템 효과가 주변 동료에게도 적용됩니다. 레벨에 따라 범위와 효과가 커집니다."
  },
  "Windproof": {
    "name": "풍압 내성",
    "description": "풍압에 대한 내성을 얻는다."
  }
};
})();

