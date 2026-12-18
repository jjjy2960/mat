# 포트폴리오 v40 (2026-12-18)

- `portfolio.html`: 웹 포트폴리오(사진을 안에 넣은 한 파일). `portfolio-src.html` + `img/`가 원본이고, `{{HERO}}`·`{{CHECK}}`·`{{DRAW}}` 자리에 사진을 base64로 넣어 만든다.
- `서가전수조사 프로그램 포트폴리오 v40.pdf`: A4 9쪽 인쇄 전용(`portfolio-print-src.html` 원본, `build_print.py`로 사진·요약을 넣고 `pdf.js`로 PDF). 디자인 검토(ui-review, 21st check) 후 쪽 균형·막대 대비·취소선 가독성 고침.
- 구성: case-study 스킬의 기본 6단 구성 + 결정 기록(Decision Log), 그림은 diagram-design 원칙(테두리, 강조 1~2곳).
- 참고 문헌: 논문 13편은 DOI·arXiv로 존재 확인, 해외 사례 5곳은 원문에서 인용 문장 확인(2026-12-18).
- "직무명 빈칸"은 사용자 답을 받아 채운다.
- 고친 사실: 이전 portfolio.html의 "외부 라이브러리 없음"은 틀림(src/vendor에 ExcelJS·SheetJS·글꼴을 넣음). 해당 줄을 고침. 이전 PDF는 그대로라 다시 만들어야 함.
- 2026-12-18 AI 문체 점검: im-not-ai(한국어 AI 티 규칙집)·humanizer 체크리스트·한국어 글쓰기 안내를 기준으로 손으로 점검·수정. 대구(A가 아니라 B) 4→0, 강조 따옴표 24→12(남은 것은 실제 인용·화면 문구), 연결어미 뒤 쉼표 24→18, 굵은 표어 문단 제거, 구호형 제목 6개를 평서 제목으로.
