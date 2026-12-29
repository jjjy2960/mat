# 서류 변환 (converter/)

기관 제출용 이미지·문서 변환 윈도우 프로그램. 이 폴더는 저장소의 서가전수조사 프로그램(`app/`, `desktop/`, `installer/`)과 별개다. 그쪽 파일은 고치지 않는다.

- 무엇을 왜: `docs/설계서.md` · 할 일과 상태: `docs/인계.md`
- 화면·메시지·문서는 한국어. 짧고 쉬운 말로 쓴다.

## 만들기·시험
```
dotnet build DocConv.slnx
dotnet test tests/DocConv.Core.Tests     # Imaging, Pdf, Documents도 같은 방식
```

## 지켜야 할 규칙
1. 원본 파일은 읽기만 한다. 결과는 새 이름으로 쓰고 덮어쓰지 않는다.
2. 종료 코드나 파일이 있다는 것만으로 성공이라고 하지 않는다. 결과를 열어 검사한다.
3. 한글·오피스 프로세스는 우리가 띄웠고 다른 문서가 없을 때만 끝낸다. 이름으로 끝내지 않는다(`taskkill /IM` 금지).
4. 가리기는 픽셀을 지우고 새 PDF를 쓴다. 저장한 파일을 다시 검사해 하나라도 남으면 저장하지 않는다.
5. 인터넷에 접속하지 않는다.
6. 라이선스: PDFsharp 6.5 이상, Ghostscript, MuPDF, libimagequant, x265를 넣지 않는다. GPL 코드는 복사하지 않는다(H2Orestart는 별도 프로세스로만).
7. 암호·주민등록번호를 기록이나 보고서에 남기지 않는다.
8. `src/DocConv.Core/Contracts.cs`와 `Edits.cs`는 모듈 사이의 약속이다. 바꾸면 모든 모듈을 함께 고친다.
