# 내장 HWP 엔진 고지

본 제품은 한컴의 HWP 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다.

| 구성 요소 | 판 | 라이선스 | 전문 |
|---|---|---|---|
| rhwp (@rhwp/core) | 0.9.3 | MIT | rhwp/LICENSE, 안에 든 것들은 rhwp/notices |
| Microsoft ClearScript | 7.5.1.1 | MIT | clearscript/LICENSE.txt |
| V8 (ClearScript에 포함) | | BSD-3-Clause | clearscript/licenses/V8 |
| SkiaSharp, Skia | 4.159.0 | MIT, BSD-3-Clause | skiasharp |
| HarfBuzzSharp, HarfBuzz | 15.0.0.100 | MIT | harfbuzzsharp, skiasharp/THIRD-PARTY-NOTICES.txt |
| Newtonsoft.Json (ClearScript가 씀) | 13.0.3 | MIT | newtonsoft.json/LICENSE.md |
| DocConv Fallback Korean·Symbols·Math | 1.0 | SIL OFL 1.1 | fallback-fonts |

- DocConv Fallback 글꼴은 Noto Sans KR·Noto Sans Symbols 2·Noto Sans Math에서 필요한 글자만 남기고 이름을 바꾼 것이다(src/DocConv.HwpWorker/fonts/build_fallback.py).
- rhwp 안에는 GUST Font License의 수식 글꼴 조각(RHWP LMM Variable Outline)과, AGPL-3.0(글꼴 예외) 글꼴인 Nimbus Roman에서 뽑은 **글자 폭 숫자표**가 들어 있다. 글꼴 자체는 들어 있지 않다. 원문 고지는 rhwp/notices/data/font-metrics에 있다.
- rhwp/notices에서는 이 제품에 들어 있지 않은 웹 글꼴의 PDF 고지 3개만 뺐다.
- 이 소프트웨어의 일부는 Independent JPEG Group의 작업에 바탕을 둔다.
