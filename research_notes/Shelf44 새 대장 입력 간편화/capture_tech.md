# 새 대장 입력 간편화: 촬영·인식 기술(OCR, 카메라, 음성, 바코드)의 오프라인 단일 HTML 적용 가능성

조사일: 2026-12-16. 
조사 환경 제약: 이 세션에서는 developer.mozilla.org, developer.chrome.com, huggingface.co, groups.google.com, paddleocr.ai, wikidocs.net, unpkg.com, GitHub API 직접 열람이 막혀 있었다. 그래서 해당 출처는 검색 결과 요약(스니펫)만 보고 인용했다. 대신 **npm 레지스트리(registry.npmjs.org)에서 실제 패키지를 내려받아 파일 크기를 직접 쟀다**. 아래에서 "[실측]"이라고 쓴 수치가 그것이다. 측정 대상: tesseract.js 7.0.0, tesseract.js-core 6.1.2, @tesseract.js-data/kor 1.0.0, zxing-wasm 3.1.9, barcode-detector 3.2.6, onnxruntime-web 1.31.1.

---

## 1. 브라우저 안 오프라인 OCR(Tesseract.js, PaddleOCR/ONNX, 신기술): 한국어 정확도, 크기, 단일 HTML에 넣을 수 있는가

### Takeaway
인쇄된 한글 표지 제목이라면 Tesseract.js(LSTM 전용 + kor best_int)를 단일 HTML에 넣는 것이 현실적이다. 늘어나는 용량은 약 7MB(base64 기준)다. PaddleOCR PP-OCRv5 한국어 모델은 정확도 근거가 더 좋지만 ONNX Runtime Web의 WASM만 약 15MB라서, 합치면 약 35MB 이상이 된다. 손글씨 한글은 두 방식 모두 쓸 만한 근거를 찾지 못했다. 따라서 "OCR 결과를 초안으로 띄우고 사람이 고치는" 방식에 한정해야 한다.

### Cited Findings
**Tesseract.js 파일 구성과 크기**
- [실측] tesseract.js 7.0.0(npm 최신): `tesseract.min.js` 62,961B, `worker.min.js` 111,307B — [npm tesseract.js](https://registry.npmjs.org/tesseract.js/latest)
- [실측] tesseract.js-core 6.1.2의 엔진 파일 크기:
  - `tesseract-core-simd-lstm.wasm` 2,871,377B. 같은 파일의 `.wasm.js` 판은 3,954,569B이며, WASM이 `data:application/octet-stream;base64`로 **이미 안에 들어 있다**(grep으로 확인). gzip하면 1,474,968B.
  - `tesseract-core-lstm.wasm.js`(SIMD 없음) 3,954,181B.
  - 레거시 엔진을 포함한 `tesseract-core-simd.wasm.js` 4,751,193B.
  - 출처: [npm tesseract.js-core](https://registry.npmjs.org/tesseract.js-core/latest)
- [실측] @tesseract.js-data/kor 1.0.0의 한국어 데이터:
  - `4.0.0_best_int/kor.traineddata.gz`: 압축 1,572,336B, 풀면 2,208,378B
  - `4.0.0/kor.traineddata.gz`(레거시+LSTM): 압축 6,951,378B, 풀면 15,317,715B
  - 출처: [npm @tesseract.js-data/kor](https://registry.npmjs.org/@tesseract.js-data/kor/latest)
- [실측] tesseract.js 7.0.0 소스(`src/worker-script/index.js`)는 LSTM 전용(oem=1)일 때 기본으로 `@tesseract.js-data/{lang}/4.0.0_best_int`를, 아닐 때 `4.0.0`을 jsDelivr에서 받는다. 즉 기본값이 인터넷 다운로드이므로, 오프라인에서는 `langPath`·`corePath`·`workerPath`를 바꿔야 한다. — [npm tesseract.js 7.0.0 tarball](https://registry.npmjs.org/tesseract.js/-/tesseract.js-7.0.0.tgz)
- [실측] `workerBlobURL: true`가 기본값이다(`src/constants/defaultOptions.js`). 워커를 Blob URL로 띄우므로 별도의 worker 파일 없이 동작할 여지가 있다. — 같은 tarball
- 공식 문서 내용:
  - corePath 디렉터리에는 4개 파일(core / simd / lstm / simd-lstm)이 모두 있어야 한다.
  - corePath를 `.js` 파일 하나로 고정하면 "성능이나 호환성이 크게 떨어진다".
  - 출처: [tesseract.js local-installation.md](https://github.com/naptha/tesseract.js/blob/master/docs/local-installation.md), tesseract.js 7.0.0 `docs/performance.md`(tarball 포함)
- 공식 performance.md: "대부분의 언어 데이터는 ~2MB"이며, 워커는 메모리를 많이 쓰므로 하나를 만들어 재사용해야 한다. fast 데이터(`4.0.0_fast`)는 "정확도·속도 영향을 벤치마크하지 않았다"고 적혀 있다. — tesseract.js 7.0.0 tarball `docs/performance.md`
- v5부터 LSTM 전용 빌드가 기본이 되었다. 파일이 54%(영어)~73%(중국어) 작아졌고, 첫 실행 시간은 약 50% 줄었다. — tesseract.js 7.0.0 README(tarball), [tesseract.js issue #820](https://de.github.com/naptha/tesseract.js/issues/820)
- tessdata 원본 기준 kor 크기: fast 약 1.7MB, best 약 12.5MB, 레거시 포함 약 15.3MB — [HF 미러 tessdata-fast](https://huggingface.co/lm-kit/tessdata-fast/blob/main/kor.traineddata), [HF 미러 tessdata-best](https://huggingface.co/lm-kit/tessdata-best/blob/main/kor.traineddata), [wikidocs 검증 글](https://wikidocs.net/441117) (스니펫만 확인)

**한국어 정확도 근거(서로 엇갈림)**
- 2023 국내 학술대회 논문(CPU, 소량 샘플): 맞게 인식한 글자 수 기준으로 Tesseract가 PaddleOCR보다 높았다. 다만 저화질에서는 Tesseract에 중복 인식과 깨짐이 나타났다. — [koreascience CFKO202333854975639](https://koreascience.or.kr/article/CFKO202333854975639.pdf) (스니펫)
- 2026 블로그 실측(평가셋 140장, Tesseract 5.3.4 / PaddleOCR 3.7.0 / EasyOCR 1.7.2): 한글 문서 CER은 PaddleOCR 0.002, Tesseract 0.031이었다. 숫자가 많은 문서는 Tesseract, 저해상도·작은 글자는 PaddleOCR이 나았다. — [wikidocs 441128](https://wikidocs.net/441128) (스니펫, 블로그 수준 근거)
- 한국 사용자 일화(2018): tessdata_best보다 기본 tessdata가 더 잘 맞았다는 보고가 있다. — [tesseract-ocr 그룹](https://groups.google.com/g/tesseract-ocr/c/gSmIP1XbdWY/m/P9L6gHGXAwAJ) (일화)
- kor 단독이 kor+eng보다 정확했고, 언어를 하나 더하면 시간이 약 2배가 됐다. — [wikidocs 441117](https://wikidocs.net/441117) (스니펫)
- 전처리(이진화, 대비, 기울기 보정)가 정확도에 큰 영향을 준다. v4부터 자동 회전 전처리가 들어갔다. — tesseract.js README(tarball), [codingstairs 노트](https://codingstairs.duckdns.org/en/notes/frontend/12-ocr-stt-tts)
- 모바일에서는 메모리가 병목이므로 이미지 폭을 줄여서 넣으라는 권고가 있다. — [codingstairs 노트](https://codingstairs.duckdns.org/en/notes/frontend/12-ocr-stt-tts)

**PaddleOCR PP-OCRv5 한국어 + ONNX Runtime Web**
- 공식 문서: korean_PP-OCRv5_mobile_rec(한국어+영어)의 정확도는 PaddleOCR 내부 한국어 5,007장 기준 88.0%다. 구형 PP-OCRv3 한국어는 23.0%였다. 다른 표에서는 v3를 60.21%로 적고 있어 데이터셋이 다른 것으로 보인다. — [PP-OCRv5 다국어 문서](https://www.paddleocr.ai/main/en/version3.x/algorithm/PP-OCRv5/PP-OCRv5_multi_languages.html), [HF PaddlePaddle/korean_PP-OCRv5_mobile_rec](https://huggingface.co/PaddlePaddle/korean_PP-OCRv5_mobile_rec) (스니펫)
- ONNX 변환본 크기: korean_PP-OCRv5_mobile_rec.onnx 약 12.8MiB(v3 한국어는 9.5MiB), 문자표 약 81KB. server 검출 모델은 84MB. mobile 검출 모델 크기는 확인하지 못했다. — [HF monkt/paddleocr-onnx](https://huggingface.co/monkt/paddleocr-onnx) (스니펫)
- 브라우저 구현 예: ppu-paddle-ocr는 onnxruntime-web을 쓰고 한국어 모델 `korean_PP-OCRv5_mobile_rec_infer.onnx`를 제공한다. — [ppu-paddle-ocr GitHub](https://github.com/PT-Perkasa-Pilar-Utama/ppu-paddle-ocr), [HF ppu-paddle-ocr-models](https://huggingface.co/snowfluke/ppu-paddle-ocr-models)
- [실측] onnxruntime-web 1.31.1의 WASM 크기:
  - 가장 작은 `ort-wasm-simd-threaded.wasm` 14,848,852B
  - jsep(WebGPU) 판 29,520,971B
  - `ort.wasm.min.js` 53,796B
  - 출처: [npm onnxruntime-web](https://registry.npmjs.org/onnxruntime-web/latest)

### Inferences
**Tesseract.js를 단일 HTML에 넣을 때의 최소 구성(추정)**
- 구성:
  - `tesseract.min.js` + `worker.min.js`: 약 0.17MB
  - `tesseract-core-simd-lstm.wasm.js`: 3.95MB, 이미 base64를 품고 있음
  - kor best_int 2.2MB를 base64로 바꾼 것: 약 2.95MB
- 합계는 **약 7.1MB**다. 현재 3.3MB인 파일이 약 10.4MB가 된다.
- SIMD가 없는 기기를 대비해 lstm 판(3.95MB)을 하나 더 넣으면 약 11MB가 된다.
- 레거시 포함 kor(15.3MB)는 넣을 이유가 없다.

**대안: "OCR 추가 꾸러미" 분리**
- 본체는 그대로 두고, OCR 파일(HTML 또는 JS)을 따로 두는 방식도 생각할 수 있다.
- 다만 file:// 환경에서는 다른 파일을 fetch로 읽을 수 없는 경우가 많다(4번 항목 참고).
- 그래서 사용자가 "파일 선택"으로 OCR 꾸러미를 한 번 지정하면 IndexedDB에 저장해 두는 방식이 안전해 보인다.
- tesseract.js는 traineddata를 IndexedDB에 캐시하므로(performance.md) 이 구조와 잘 맞는다. 단, 캐시 키에 직접 미리 넣어 두는 방법은 시험이 필요하다.

**file:// 환경 주의점**
- file://에서는 corePath·langPath를 URL로 줄 수 없을 수 있다.
- 따라서 base64 문자열 → Blob → `URL.createObjectURL`로 만든 blob: URL을 경로로 넘기는 방식을 시험해야 한다. 기본값 `workerBlobURL: true`가 이 방식에 유리하다.
- 다만 4개 core 파일 중 자동 선택하는 로직이 디렉터리 경로를 전제로 하므로, 단일 파일 지정 경고와 충돌한다. 실제 기기에서 검증해야 한다.

**표지 제목 OCR의 기대 정확도**
- 깨끗한 인쇄 한글(활자, 라벨 프린터 출력)이고 한 줄씩 잘라서 넣으면 쓸 만할 가능성이 높다.
- 손글씨, 바랜 등(spine), 세로쓰기는 크게 떨어질 것이다.
- 그러므로 UX는 "사진에서 제목 영역을 손가락으로 끌어 선택 → OCR → 수정 가능한 입력칸에 초안으로 채움"이 맞다.
- 생산연도처럼 숫자가 많은 칸은 Tesseract가 유리하다는 블로그 근거가 있다.

**PaddleOCR 웹 구현의 부담**
- 크기: ORT WASM 14.8MB + 한국어 인식 모델 12.8MB + 검출 모델(수 MB로 추정)을 base64로 바꾸면 **약 37~40MB 이상**이다. 단일 HTML 앱에는 과하다.
- 런타임: ORT는 .mjs 동적 import와 threaded WASM을 쓴다. file:// 환경과 교차 출처 격리가 없는 환경에서는 동작이 불확실하다.
- 결론: 1차 후보는 Tesseract.js이고, PaddleOCR은 PC용 별도 도구 후보로 본다.

**손글씨 한글**
- 오프라인 브라우저에서 실용 수준에 이른 근거를 찾지 못했다.
- 손글씨 표지는 "사진만 찍고 나중에 사람이 입력"하는 흐름이 현실적이다.

### Gaps
- 모바일 기기(갤럭시탭 등)에서 tesseract.js로 한국어 한 줄이나 한 장을 처리하는 시간을 실측한 자료가 없다. 직접 재야 한다.
- tessdata_fast kor와 best_int kor의 정확도 차이를 비교한 공식 벤치마크가 없다. performance.md도 "벤치마크 안 함"이라고 명시한다.
- PP-OCRv5 mobile 검출 모델의 정확한 크기와 한국어 모델의 제3자 평가가 없다.
- 2024~2026 사이 브라우저용 한국어 경량 OCR 신규 선택지(예: 브라우저 내장 Text Detection API)도 조사했다. 크롬의 Shape Detection 중 TextDetector는 여전히 실험 단계로 알려져 있으나 이번에 확인하지 못했다.
- 손글씨 한글 OCR의 브라우저 적용 사례를 찾지 못했다.

---

## 2. file:// 또는 오프라인 HTML에서 카메라 쓰기: getUserMedia와 `<input type=file capture>` (안드로이드 Chrome, 삼성 인터넷)

### Takeaway
가장 안전한 방법은 `<input type="file" accept="image/*" capture="environment">`다. 보안 컨텍스트가 필요 없고, 기기 기본 카메라 앱으로 바로 찍는다. getUserMedia는 보안 컨텍스트(https, localhost)를 요구한다. 로컬 파일을 보안 컨텍스트로 볼지는 브라우저마다 다르다. 특히 안드로이드에서 HTML을 파일 관리자로 열면 content:// 주소가 되는데, 이 경우의 동작은 확인되지 않았으므로 실제 기기 시험이 필요하다.

### Cited Findings
- Chrome 74부터 getUserMedia와 enumerateDevices는 보안 출처에서만 보인다. http://localhost는 보안 출처로 취급된다. — [discuss-webrtc PSA](https://groups.google.com/g/discuss-webrtc/c/QUdwwa-83K8), [blink-dev Intent to Remove](https://groups.google.com/a/chromium.org/g/blink-dev/c/Dsoq5xPdzyw/m/21znuLWVCgAJ)
- 보안 컨텍스트 정의상 로컬 소스(file)는 안전한 것으로 본다는 해석이 있다(Mozilla 버그와 Chromium 논의). — [Mozilla Bug 1379511](https://bugzilla.mozilla.org/show_bug.cgi?id=1379511), [caniuse: getUserMedia secure context](https://caniuse.com/mdn-api_mediadevices_getusermedia_secure_context_required)
- 2025 W3C 논의에서 file:// HTML이 캡처 API를 쓰면 로컬 파일 픽셀을 훔칠 수 있다는 우려가 나왔다. file://의 캡처 권한은 여전히 논쟁 중이다. — [public-webrtc 2025May](https://lists.w3.org/Archives/Public/public-webrtc/2025May/0002.html)
- 안드로이드 Chrome에서 로컬 HTML을 다른 파일 탐색기로 열면 content:// URL이 된다. 이 경우 상대 경로의 하위 자원(스크립트, 이미지)이 깨진다. 안드로이드 11 이상의 scoped storage 때문으로 보인다. Firefox for Android는 로컬 파일 열기를 지원하지 않게 됐다. — [Mozilla Bug 1806171](https://bugzilla.mozilla.org/show_bug.cgi?id=1806171), [fenix #7546](https://github.com/mozilla-mobile/fenix/issues/7546), [dev.to: Open an HTML file on Android](https://dev.to/trydroply/open-an-html-file-on-android-3jpf)
- HTML Media Capture 표준: `capture`는 `user`와 `environment` 값을 받는다. 안드로이드 Chrome은 25부터 지원한다. accept와 맞지 않으면 capture를 무시한다. — [W3C HTML Media Capture](https://w3.org/TR/html-media-capture), [web-features: html-media-capture](https://web-platform-dx.github.io/web-features-explorer/features/html-media-capture), [W3C public-device-apis 2012](https://lists.w3.org/Archives/Public/public-device-apis/2012May/0137.html)
- 안드로이드 14·15의 Chrome에서 `accept="video/*"` 입력의 카메라 옵션 동작이 바뀌었다는 2025년 보고가 있다(이미지 쪽 영향은 불명). — [addpipe 블로그](https://blog.addpipe.com/html-file-input-accept-video-camera-option-is-missing-android-14-15/)

### Inferences
**Shelf44는 단일 파일이라 상대 경로 자원이 없다.** 따라서 content://로 열려도 문서 자체는 동작할 가능성이 높다. 다만 다음 두 가지는 실제 시험 항목이다.
- content:// 출처에서 IndexedDB와 localStorage가 유지되는지(출처가 열 때마다 바뀌지 않는지)
- getUserMedia가 동작하는지

**권장 구현 순서**
- `<input capture>`를 기본으로 쓴다. 이 방식은 권한 대화상자 없이 OS 카메라 앱을 쓰며, file://, content://, http 어디서든 동작한다.
- getUserMedia는 "되면 연속 촬영 화면, 안 되면 input으로 대체"하는 점진적 개선으로 붙인다.
- 연속 촬영(한 철 찍고 바로 다음 철)이 필요하면 getUserMedia 화면이 훨씬 빠르다. 하지만 보안 컨텍스트가 보장되지 않으므로 기능 감지가 필수다.

**삼성 인터넷**의 file:// 처리와 getUserMedia 허용 여부는 근거를 찾지 못했다.

### Gaps
- 안드로이드 Chrome과 삼성 인터넷에서 file:// 또는 content://로 연 페이지의 `window.isSecureContext` 값, getUserMedia 동작 여부에 대한 공식 문서를 찾지 못했다. 갤럭시탭 실기 시험이 필요하다.
- 폐쇄망 PC(Windows Chrome, Edge, 웨일)에서 file://의 웹캠 권한이 기억되는지 확인하지 못했다.

---

## 3. 사진 먼저 찍고 PC에서 나중에 입력하는 흐름: IndexedDB 저장 용량과 압축

### Takeaway
기술적으로 가능하고, OCR보다 위험이 적은 1순위 보조 수단이다. 사진은 canvas로 긴 변 1280~1600px, JPEG 또는 WebP 품질 0.6~0.7로 줄이면 장당 약 100~300KB(추정)다. 1천 철이면 수백 MB 수준으로 추정되며, 큰 IndexedDB 저장이 필요하다. 다만 Shelf44의 백업과 내보내기 파일에 사진을 넣으면 파일이 커지므로, 사진은 별도 꾸러미로 내보내는 설계가 필요하다.

### Cited Findings
- 출처가 있는 근거는 찾지 못했다(이번 세션에서 MDN·web.dev 저장 용량 문서 접근이 막힘). 브라우저 저장 한도는 MDN의 "Storage quotas and eviction criteria"(https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) 문서에서 확인해야 한다. 접근하지 못했으므로 수치는 인용하지 않는다.
- tesseract.js 문서: 모바일에서 큰 이미지를 디코딩하면 메모리 부담이 크므로 작은 이미지부터 쓰라는 권고가 있다. 같은 축소 처리가 저장 크기 절감에도 맞는다. — [codingstairs 노트](https://codingstairs.duckdns.org/en/notes/frontend/12-ocr-stt-tts)

### Inferences
**UX 패턴(추정 기반 제안)**
- 현장(태블릿):
  - 임시번호 라벨을 출력해 붙인다.
  - 번호를 스캔하거나 자동 증가시킨다.
  - 표지를 촬영하면 해당 행에 사진이 붙는다. 제목 칸은 비워 두거나, OCR 초안 또는 음성 입력을 넣는다.
- 사무실(PC):
  - 사진을 옆에 크게 띄워 두고 제목, 연도, 부서를 키보드로 연속 입력한다.
  - 입력이 끝나면 사진을 지워 용량을 회수할지 선택한다.

**저장 용량 추정**: 1280px JPEG 0.7 기준 장당 약 150KB, 1천 철이면 약 150MB로 추정한다. 실제 표지 사진으로 재야 한다.

**태블릿에서 PC로 옮기는 방법**: 폐쇄망이므로 USB나 파일 공유로 옮긴다. ZIP(사진 + JSON) 내보내기가 필요하다. SheetJS가 이미 포함돼 있지만 ZIP 작성은 별도 구현이나 라이브러리가 필요한지 확인해야 한다.

**영구 저장 요청**: `navigator.storage.persist()` 요청이 필요할 수 있다. file:// 출처에서 지원되는지는 확인하지 못했다.

### Gaps
- file://와 content:// 출처의 IndexedDB 할당량, 그리고 데이터가 지워질(eviction) 위험에 대한 공식 근거를 확보하지 못했다.
- 표지 사진 한 장의 실제 압축 크기를 측정한 자료가 없다. 표본 사진으로 재야 한다.

---

## 4. 음성 입력: Web Speech API 오프라인 여부, 한국어, 개인정보, 그리고 기기 키보드 음성 입력

### Takeaway
웹 페이지 안의 Web Speech API는 폐쇄망 안드로이드 기기에서 쓸 수 없다고 보는 것이 맞다.
- 기본 동작은 클라우드(구글 서버) 인식이다.
- 2025년 Chrome 139에 들어온 온디바이스 인식(`processLocally`)은 데스크톱(Windows, Mac, Linux) 한정이다. 안드로이드와 ChromeOS는 지원하지 않는다는 Chrome 측 언급이 있다.
- 언어팩도 처음 한 번은 내려받아야 한다(약 60MB).

대신 **삼성 키보드의 음성 입력은 한국어 오프라인 언어팩을 지원**한다. 따라서 앱이 할 일은 "음성 버튼"을 만드는 것이 아니라, 입력칸을 키보드 음성 입력에 친화적으로 만드는 것이다.

### Cited Findings
- `SpeechRecognition.processLocally`는 인식을 반드시 기기 안에서 하라고 지정하는 속성이다. `available()`은 언어 가용성("available", "downloadable", "downloading", "unavailable")을 확인하고, `install()`은 언어팩을 설치한다. — [MDN processLocally](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/processLocally), [MDN available()](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/available_static), [MDN install()](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/install_static) (스니펫)
- 온디바이스 Web Speech는 Chrome 139에 들어왔다(2025년 8월 포럼). 이후 ChromeOS에서는 구현이 미완성이라 비활성화됐다. — [chrome-ai-dev-preview-discuss](https://groups.google.com/a/chromium.org/g/chrome-ai-dev-preview-discuss/c/Rlyc2uAsFCY)
- 온디바이스 인식은 Windows, Mac, Linux에서 먼저 지원됐다. 언어팩은 약 60MB다. 목적은 "오디오와 전사 결과가 제3자 서비스로 보내지지 않도록 보장"하는 것이다. — [blink-dev Intent to Ship: On-device Web Speech API](https://groups.google.com/a/chromium.org/g/blink-dev/c/VNOok2dbmHM)
- 2026년 5월 "On-Device Recognition Quality" 출시 공지에 "Android와 ChromeOS는 현재 온디바이스 Web Speech를 지원하지 않는다"고 적혀 있다. — [blink-dev Intent to Ship: On-Device Recognition Quality](https://groups.google.com/a/chromium.org/g/blink-dev/c/P8P-x7AnC6I) (스니펫). caniuse도 `available()`의 options를 Chrome for Android 미지원으로 표시한다. — [caniuse](https://caniuse.com/mdn-api_speechrecognition_available_static_options_parameter_options_langs_parameter)
- Chrome은 클라우드 기반 인식을 점차 없애 나갈 계획이다(2025년 4월 TAG 리뷰 답변). — [W3C TAG #1038](https://tag-github-bot.w3.org/gh/w3ctag/design-reviews/1038), [public-webapps-github 2025Apr](https://lists.w3.org/Archives/Public/public-webapps-github/2025Apr/0450.html)
- Edge는 자체 로컬 모델이 있지만 Canary와 Dev에서만 켤 수 있다고 안내한다. — [Microsoft Edge speech recognition API](https://learn.microsoft.com/en-us/microsoft-edge/web-platform/speech-recognition-api)
- 삼성 키보드의 "오프라인 음성 입력"에서 언어를 고르거나 오프라인 언어팩을 설치할 수 있다. 이 기능은 삼성 음성 입력(삼성 키보드 전용)에 묶여 있다. — [Samsung 지원: Adjust keyboard settings](https://www.samsung.com/us/support/answer/ANS10001592)
- APKMirror 설명: 삼성 음성 입력의 오프라인 받아쓰기는 한국어와 영어(US)만 지원한다(제3자 출처, 오래됐을 수 있음). — [APKMirror Samsung voice input](https://www.apkmirror.com/apk/samsung-electronics-co-ltd/samsung-voice-input/samsung-voice-input-2-2-01-3-release/)
- Gboard 오프라인 음성 인식은 2019년 픽셀 미국 영어로 시작했다. 한국어 오프라인 지원 근거는 이번 검색에서 찾지 못했다. — [Google AI blog 2019](https://ai.googleblog.com/2019/03/an-all-neural-on-device-speech.html), [TechCrunch 2019](https://techcrunch.com/2019/03/12/googles-new-voice-recognition-system-works-instantly-and-offline-if-you-have-a-pixel)

### Inferences
**앱에서 할 일**
- 제목 입력칸을 일반 `<input type="text">`로 두고, `lang="ko"`와 적절한 `enterkeyhint="next"`를 준다.
- 엔터를 누르면 다음 칸이나 다음 행으로 자동 이동하게 한다.
- 이렇게 하면 작업자가 삼성 키보드의 마이크 버튼으로 "○○과 2019년 예산 서류" 같은 말을 받아쓸 수 있다.
- 현장 안내문에 "설정 → 삼성 키보드 → 음성 입력 → 오프라인 한국어 언어팩 설치(망 연결 시 1회)" 절차를 넣는다.

**개인정보·보안 측면**
- 키보드 오프라인 모드를 쓰면 음성이 외부로 나가지 않을 것으로 보인다. 단, 온라인 상태에서는 클라우드로 처리될 수 있으므로 기관 보안 담당과 확인이 필요하다.
- 페이지 안 Web Speech API(클라우드)는 공공기관 폐쇄망 정책상 쓸 수 없다고 보는 것이 맞다.

**PC 쪽**
- 데스크톱 Chrome에서 온디바이스 한국어 언어팩이 있다면 이론상 가능하다.
- 하지만 언어팩 설치(약 60MB 다운로드)에 인터넷이 필요하고, 한국어 지원 여부도 확인되지 않았다. 우선순위가 낮다.

**받아쓰기 후처리**: 음성으로는 "2019년부터 2021년"처럼 말할 것이다. 이런 문장에서 숫자와 연도를 뽑아 생산연도 칸을 자동으로 채우는 보조 파싱이 유용하다(추정).

### Gaps
- 온디바이스 Web Speech의 지원 언어 목록(한국어 포함 여부)을 공식 출처로 확인하지 못했다.
- 삼성 키보드 오프라인 한국어 받아쓰기의 정확도 수치가 없다.
- 최신 One UI에서 언어팩 메뉴의 위치와 이름이 바뀌었는지 확인하지 못했다.

---

## 5. 바코드·QR: BarcodeDetector 지원, zxing 크기, 임시 라벨 스캔으로 철과 라벨을 묶는 방법

### Takeaway
안드로이드 Chrome은 BarcodeDetector를 기본 지원한다(Chrome 83 이상, Google Play 서비스 필요). Windows와 Linux 데스크톱은 기본 지원이 없으므로 대체 수단(폴리필)이 필요하다. 대체 수단으로는 ZXing-C++ WASM 기반 `barcode-detector` 패키지가 적합하며, 읽기 전용 WASM은 약 0.96MB다(base64로 약 1.3MB).

다만 Shelf44는 라벨을 스스로 출력하므로 번호 순서를 이미 알고 있다. 따라서 "다음 번호 자동 증가"만으로도 대부분 충분하다. 스캔은 순서가 어긋났을 때 검증하거나 다시 찾는 용도로 쓰면 된다.

### Cited Findings
- 바코드 감지는 Chrome 83에서 출시됐다. macOS, ChromeOS, Android에서 쓸 수 있으며, Android는 Google Play 서비스가 필요하다. 생성자가 있는지만 보지 말고 실제 감지 호출을 try로 감싸 기능을 감지하라고 권한다. — [Chrome Shape Detection 문서](https://developer.chrome.com/docs/capabilities/shape-detection) (스니펫), [blink-dev Intent to Ship: Barcode Detection](https://groups.google.com/a/chromium.org/g/blink-dev/c/j-PLtssE5fo/m/budv_U6fCwAJ)
- 예전 zxing-js 기반 폴리필은 디코더 전체를 포함해 압축 전 약 430KB였다. — [barcode-detector-api-polyfill README](https://cdn.jsdelivr.net/npm/barcode-detector-api-polyfill@1.2.0/README.md)
- `barcode-detector` 패키지는 ZXing-C++ WebAssembly를 쓰는 BarcodeDetector 폴리필/포니필이다. 전역에 없을 때만 등록하며, WASM 경로를 직접 지정(자체 호스팅)할 수 있다. — [npm barcode-detector](https://npmjs.com/package/barcode-detector), [zxing-wasm README](https://raw.githubusercontent.com/Sec-ant/zxing-wasm/main/README.md)
- [실측] zxing-wasm 3.1.9 WASM 크기: `zxing_reader.wasm` 958,792B, `zxing_full.wasm` 1,442,702B, `zxing_writer.wasm` 554,550B. barcode-detector 3.2.6 패키지 전체(압축 해제)는 295,942B. — [npm zxing-wasm](https://registry.npmjs.org/zxing-wasm/latest), [npm barcode-detector](https://registry.npmjs.org/barcode-detector/latest)
- 도서관 분야 연구: 바코드를 해독하고, 바코드가 흐리거나 바랬을 때 딥러닝 OCR로 보완해 책을 식별하는 방식이 있다(Library Hi Tech 2020). — [DOI 10.1108/LHT-10-2019-0211](https://api.crossref.org/works/10.1108%2FLHT-10-2019-0211)

### Inferences
**권장 사용처**
- 임시번호 라벨에 QR(또는 Code128)을 함께 인쇄한다.
- 현장에서 "라벨 스캔 → 그 행 열기 → 표지 촬영·음성 입력"으로 철과 행을 묶는다.
- 나중에 상자 편성이나 재정리를 할 때 "라벨 스캔 → 행 찾기"로 검색 입력을 없앤다.

**라벨 인쇄 쪽**
- QR 생성에는 별도 라이브러리가 필요하다. zxing writer WASM(0.55MB)을 쓰거나, 순수 JS로 된 소형 QR 생성기(수십 KB로 추정)를 쓸 수 있다.
- 숫자만 있는 짧은 번호라면 Code128이나 Code39로 충분하다. 이 경우 생성은 아주 작은 코드로 가능하다(추정).

**용량 판단**
- 갤럭시탭 Chrome만 대상이면 폴리필 없이 네이티브 API로 0KB 추가다.
- 삼성 인터넷이나 PC 웹캠까지 쓰려면 reader WASM 약 1.3MB(base64)가 추가된다.
- Google Play 서비스가 없는 공공용 단말에서는 네이티브 API가 동작하지 않을 수 있다(근거 문서의 요건에서 추론).

**file://에서 카메라로 실시간 스캔하려면** getUserMedia가 필요하다(2번 항목의 제약을 그대로 받는다). 대체 경로는 `<input capture>`로 사진을 찍은 뒤, 그 정지 이미지에서 BarcodeDetector나 zxing으로 해독하는 것이다. 이 방법은 보안 컨텍스트 없이도 동작한다.

### Gaps
- 삼성 인터넷의 BarcodeDetector 지원 여부를 공식 출처로 확인하지 못했다(caniuse 직접 열람 불가).
- Google Play 서비스 없는 기기에서 BarcodeDetector가 실패하는 방식(예외 발생 또는 빈 결과)을 확인하지 못했다.

---

## 6. 기록관·도서관 목록 작성에서 OCR·음성으로 입력을 빠르게 한 사례와 수치

### Takeaway
기록물 철 표지나 도서 등(spine)을 OCR해서 목록 입력 시간을 줄였다는, 정확도와 시간 수치를 갖춘 동료평가 사례는 이번 조사에서 찾지 못했다. 관련 연구는 "등 분할(segmentation)과 기성 OCR의 한계가 병목"이라고 지적한다. 수치가 있는 자료는 비도서관 업체 사례뿐이어서 신뢰도가 낮다.

### Cited Findings
- JCDL 2017 SmartLibrary: 서가 사진에서 책등 텍스트를 찾아 인식해 디지털 장서 목록을 만든다. 기존 접근의 성능은 책등 분할과 기성 OCR에 의해 제한된다고 지적한다. — [JCDL17 SmartLibrary PDF](https://zihan-z.github.io/paper/JCDL17-SmartLibrary.pdf) (스니펫, 수치 미확인)
- Library Hi Tech 2020: 바코드 해독과 딥러닝 OCR을 결합해 도서를 식별한다. 바코드가 흐리거나 바랬을 때 OCR로 정확도를 높인다(스니펫에 수치 없음). — [DOI 10.1108/LHT-10-2019-0211](https://api.crossref.org/works/10.1108%2FLHT-10-2019-0211)
- Roboflow 블로그: 표지나 등을 촬영하고 잘라 비전 모델로 텍스트를 뽑아 재고 목록에 넣는 시연이 있다. 정확도와 시간 측정은 없다. — [Roboflow: Automated Book Inventory](https://blog.roboflow.com/book-inventory-system/amp)
- 업체 사례(창고, 비도서관): 수동 입력 시간 75% 감소, 사양 추출 정확도 90% 이상이라고 주장한다. — [2hatslogic](https://www.2hatslogic.com/?p=12419) (업체 주장, 신뢰도 낮음)

### Inferences
**도입 판단에 필요한 수치는 자체 측정이 가장 확실하다.** 예를 들어 표지 50장으로 다음 세 가지를 비교할 수 있다.
- 순수 타이핑
- 사진 보며 PC 입력
- OCR 초안 수정

각각 철당 걸린 초와 수정한 글자 수를 재면 된다. 업체 수치(75%)를 근거로 쓰는 것은 부적절하다.

**효과 추정**: 철 표지 제목은 대개 10~30자 정도의 짧은 텍스트다. 그래서 OCR이 이득을 보는 폭은 "긴 문장"보다 작다. 반면 인식 결과를 확인하고 수정하는 비용은 고정적으로 든다. 이 때문에 OCR보다 다음 수단들이 체감 효과가 클 가능성이 있다(추정).
- 음성 받아쓰기
- 자동완성(같은 부서의 이전 제목, 동의어)
- 연도·보존기간 일괄 채우기

### Gaps
- 기록관리(공공기록물) 현장에서 OCR이나 음성으로 철 목록을 입력한 국내 사례, 예를 들어 국가기록원이나 지자체 기록관 보고서를 찾지 못했다. 국내 기록관리 학술지(한국기록관리학회지 등)를 추가로 검색할 필요가 있다.
- 도서관 회고 목록화(retrospective conversion)에서 OCR을 쓴 시간 절감 수치(1990~2000년대 카드목록 OCR 사례)는 이번 범위에서 확인하지 못했다.
