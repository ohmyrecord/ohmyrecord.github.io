# PRODUCT04 — NAVIAR (2030 명동 거리)

환경미화원을 위한 AR 마스크 NAVIAR 제품 사이트입니다. 빌드·설치 없이 `PRODUCT04/index.html` 을 열거나 GitHub Pages 로 올려 사용합니다.

## 폴더 구성
- index.html : 페이지 콘텐츠
- css/naviar.css : 색상·글꼴(tokens) → 레이아웃 → 컴포넌트 → 인트로 순서로 합친 스타일
- js/navigation.js : 전체 메뉴 / contact.js : 문의 안내 창 / walkthrough.js : 작동 단계 스크롤 및 탭 전환
- js/motion.js : 메인 3D 스크롤 회전·등장 연출 / intro.js : 첫 화면 사진 전환 / problem-fade.js : WHO & WHY 항목 서서히 진해지기
- js/viewer.js : 3D 뷰어 자동 로드 (화면 근처에 오면 불러옵니다)
- js/model-data.js : GLB 데이터 사본 (파일 직접 열기 지원). **naviar.glb 를 바꾸면 이 파일도 다시 만들어야 합니다.**
- js/vendor/ : model-viewer 4.0.0 (오프라인 사용) + 라이선스
- assets/models/naviar.glb : 3D 모델 (ar_마스크_수정본(2))
- assets/images/ : 사이트 이미지 (webp). product-hero / product-scenario-01 은 템플릿 기본 파일입니다.
- assets/audio · videos · images/sequence : 템플릿 안내(_README.txt)가 있는 빈 폴더
- docs/content-notes.md : 반영 내역과 미확정 사항

## 공용 파일 연결 (한 단계 위 폴더)
- ../assets/images/favicon.png : 파비콘
- ../index.html#select : "2030 명동 거리로 돌아가기" (전체 메뉴·마무리 영역)
- ../PRODUCT01/index.html : "다음 제품"

## 3D 모델
`orientation="0deg 0deg 0deg"` 로 세워 표시하며 정면은 camera-orbit theta 0deg 입니다. 뷰어는 `model-viewer[data-naviar]` 로 지정되고 모두 하나의 GLB 데이터를 공유합니다. 메인 제품 영역 등에 사용됩니다. (06 PRODUCT DESIGN 섹션은 삭제됨)

## 미확정
팀 정보·문의 채널은 자료가 없어 비워 두었습니다. (치수·무게·전원·센서·소재는 반영 완료) (docs/content-notes.md 참고)
