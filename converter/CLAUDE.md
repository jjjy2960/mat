# 서류 변환 (converter/)

기관 제출용 이미지·문서 변환 윈도우 프로그램(C#/.NET 10, WPF). 이 폴더는 저장소의 서가전수조사 프로그램(`app/`, `desktop/`, 바깥 `installer/`)과 별개다. 그쪽 파일은 고치지 않는다.

먼저 읽을 것
- `docs/인계.md` — 지금 상태, 남은 일, 알려진 문제. **일을 마치면 여기를 고친다**
- `docs/설계서.md` — 무엇을 왜 · `docs/조사요약.md` — 근거와 라이선스
- `docs/윈도우_확인목록.md`, `docs/수동확인_오피스.md` — 실제 PC에서 할 시험

화면·메시지·문서는 한국어. 짧고 쉬운 말로 쓴다.

## 만들기·시험
```
dotnet build DocConv.slnx
dotnet test tests/DocConv.Core.Tests     # Imaging, Pdf, Documents, Hwp, Session, Engines도 같은 방식
dotnet run --project src/DocConv.Cli -- --engines
```
설치 파일은 윈도우에서 `tools\build_all.ps1`, 리눅스에서 `tools/build_all.sh`. 준비물은 `engine/README.md`.
HWP 엔진 파일(31MB)은 저장소에 없다. 리눅스는 `src/DocConv.HwpWorker/fetch-rhwp.sh`, 윈도우는 `build_all.ps1`이 받는다. 없으면 HWP 엔진이 꺼지고 관련 시험은 건너뛴다.

## 구조
`App`(화면)·`Cli` → `Engines`(부품 조립) → `Core`(형식 판별, 엔진 순서, 결과 검사, 제출 묶음), `Session`(편집 상태·저장), `Imaging`, `Pdf`, `Documents`(LibreOffice, 한글·오피스), `Hwp`.
따로 뜨는 프로세스: `HwpWorker`(내장 HWP 엔진), `OfficeWorker`(한글·오피스 COM).
엔진을 더하거나 순서를 바꿀 때는 `src/DocConv.Engines/EngineSet.cs`.

## 지켜야 할 규칙
1. 원본 파일은 읽기만 한다. 결과는 새 이름으로 쓰고 덮어쓰지 않는다.
2. 종료 코드나 파일이 있다는 것만으로 성공이라고 하지 않는다. 결과를 열어 검사한다.
3. 한글·오피스 프로세스는 우리가 띄웠고 다른 문서가 없을 때만 끝낸다. 이름으로 끝내지 않는다(`taskkill /IM` 금지).
4. 가리기는 픽셀을 지우고 새 PDF를 쓴다. 저장한 파일을 다시 검사해 하나라도 남으면 저장하지 않는다.
5. 인터넷에 접속하지 않는다.
6. 라이선스: PDFsharp 6.5 이상, Ghostscript, MuPDF, libimagequant, x265를 넣지 않는다. GPL 코드는 복사하지 않는다(H2Orestart는 별도 프로세스로만).
7. 암호·주민등록번호를 기록이나 보고서에 남기지 않는다.
8. `src/DocConv.Core/Contracts.cs`와 `Edits.cs`는 모듈 사이의 약속이다. 바꾸면 모든 모듈을 함께 고친다.
9. 한글 보안 승인 창을 자동으로 누르지 않는다. 암호나 배포용 문서의 보호를 풀지 않는다.
10. 시험에 실제 서류를 쓰면 저장소에 올리지 않는다.
