# 함께 들어 있는 부품과 라이선스

"서류 변환"의 설치 파일에 든 부품이다. 전문은 이 폴더 안에 있고, 설치하면 `licenses` 폴더로 들어간다.
판 번호의 기준은 `engine/versions.lock`과 각 프로젝트의 `packages.lock.json`이다. 부품을 올리면 이 표도 함께 고친다.

## 프로그램에 연결되는 것

| 부품 | 판 | 라이선스 | 설치 폴더 안의 위치 | 소스 | 지킬 것 |
|---|---|---|---|---|---|
| .NET 런타임, WPF | 10.0 (SDK가 정한 판) | MIT | 프로그램 폴더의 `System.*`, `Presentation*` 등 | https://github.com/dotnet/dotnet | 고지: `dotnet/` |
| Magick.NET (ImageMagick) | 15.1.2 | Apache-2.0, ImageMagick. **안에 LGPL 부품**(libheif, libde265 등) | `Magick.NET*.dll`, `Magick.Native-Q16-x64.dll` | https://github.com/dlemstra/Magick.NET, https://github.com/dlemstra/Magick.Native | 고지: `magick.net/`. LGPL 부품은 따로 떨어진 DLL 안에만 있어 사용자가 바꿔 끼울 수 있다. 우리 실행 파일에 합치지 않는다 |
| OpenCvSharp, OpenCV | 4.14.0.20261127 | Apache-2.0, 안의 부품은 BSD·zlib·MIT 계열과 Intel Simplified Software License | `OpenCvSharp.dll`, `OpenCvSharpExtern.dll` | https://github.com/shimat/opencvsharp, https://github.com/opencv/opencv | 고지: `opencvsharp/` |
| PDFium (bblanchon 빌드) | 162.0.8244 | BSD-3-Clause, Apache-2.0 | `pdfium.dll` | https://pdfium.googlesource.com/pdfium/, https://github.com/bblanchon/pdfium-binaries | 고지: `pdfium/` |
| qpdf | 12.4.4 | Apache-2.0. 안에 OpenSSL(Apache-2.0), zlib, libjpeg-turbo(IJG, BSD) | `engine\qpdf\qpdf30.dll` | https://github.com/qpdf/qpdf | 고지: `qpdf/`. pikepdf 10.20.0 휠에서 DLL만 꺼냈다. pikepdf 자체는 들어 있지 않다 |
| rhwp, ClearScript·V8, SkiaSharp, HarfBuzz, 대체 글꼴 | `hwp/NOTICE.md` | MIT, BSD, OFL | `DocConv.HwpWorker.*`, `rhwp\`, `fonts\` | `hwp/NOTICE.md` | 고지: `hwp/` |
| Visual C++ 런타임 | 14.x | Microsoft 재배포 허용 코드 | `engine\` 안의 `msvcp140*.dll`, `vcruntime140*.dll` | 소스 없음 | 고치지 않고 그대로 준다: `msvc-runtime/` |
| 한글 승인 모듈 (직접 만든 것) | | 이 프로그램의 일부. 컴파일러가 넣은 libgcc(GPLv3 + 런타임 예외)와 mingw-w64 실행 코드 | `HwpGate.dll` | `native/HwpGate` | 고지: `hwpgate/` |
| Inno Setup | 7.1.1 | Inno Setup License | `unins000.exe`, 설치 파일 | https://github.com/jrsoftware/issrc | 고지: `inno-setup/` |

## 따로 떨어진 프로그램으로만 실행하는 것

우리 코드는 아래 것들을 불러 연결하지 않고, 명령줄로 실행해 파일만 주고받는다.

| 부품 | 판 | 라이선스 | 위치 | 소스 | 지킬 것 |
|---|---|---|---|---|---|
| LibreOffice | 26.8.4 (26.8.4.1) | MPL-2.0, 안의 부품은 여러 라이선스 | `engine\libreoffice` | 아래 '소스 받는 곳' | 고지: `libreoffice/`. 안의 부품 전문은 `engine\libreoffice\LICENSE.html`과 `license.txt`에 그대로 둔다 |
| H2Orestart | 0.9.1 | **GPL-3.0** | `engine\libreoffice\share\extensions\H2Orestart` | `engine\sources` | 전문: `h2orestart/`. **같은 판의 소스를 함께 준다** |
| OpenJDK (Microsoft Build) | 21.0.13.1+2 | **GPL-2.0 + Classpath 예외** | `engine\jre` | 아래 '소스 받는 곳' | 전문: `openjdk/`, 모듈별 고지는 `engine\jre\legal` |

## 글꼴

| 글꼴 | 판 | 라이선스 | 위치 | 원본 | 지킬 것 |
|---|---|---|---|---|---|
| 나눔고딕, 나눔명조 | 20250212 | SIL OFL 1.1 (이름 예약) | `engine\fonts`, `fonts\NanumGothic.ttf` | https://hangeul.naver.com | 고치지 않은 원본 그대로. 전문: `fonts/nanum-OFL.txt` |
| 바탕, 궁서 | 6.0.1 (Fontsource) | SIL OFL 1.1 | `engine\fonts` | https://github.com/googlefonts/batang | 나뉜 글꼴을 하나로 합쳤다. 이름 예약 없음. 전문: `fonts/batang-gungsuh-OFL.txt` |
| 굴림, 돋움 | 6.0.1 (Fontsource) | SIL OFL 1.1 | `engine\fonts` | https://github.com/googlefonts/gulim | 위와 같다. 전문: `fonts/gulim-dotum-OFL.txt` |

글꼴만 따로 팔지 않는다. 고친 글꼴도 OFL로만 준다. 합치는 방법은 `engine/fonts/build_fonts.py`.

## 소스 받는 곳 (GPL, LGPL, MPL)

아래 부품은 **고치지 않은 원본 실행 파일**이다. LibreOffice에서는 쓰지 않는 파일을 빼고(`engine/trim.list`) 설정 파일 하나를 더하고(`engine/docconv.xcd`), 설정 파일 `main.xcd`에서 네트워크 접속 부품을 빼고(`tools/PackTool/NetworkOff.cs`), 내장 자바의 위치를 적었다(`jvmfwk3.ini`).

| 부품 | 정확히 같은 판의 소스 |
|---|---|
| H2Orestart 0.9.1 | 설치 폴더의 `engine\sources\H2Orestart-0.9.1-src.tar.gz`. 원래 주소: https://github.com/ebandal/H2Orestart/archive/refs/tags/v0.9.1.tar.gz |
| LibreOffice 26.8.4.1 | https://download.documentfoundation.org/libreoffice/src/26.8.4/ 의 `libreoffice-26.8.4.1.tar.xz`, `libreoffice-translations-26.8.4.1.tar.xz`, `libreoffice-dictionaries-26.8.4.1.tar.xz` |
| OpenJDK 21.0.13.1+2 | https://github.com/microsoft/openjdk-jdk21u (릴리스 파일에 적힌 커밋 `ebf06653af97`). 같은 상위 판의 묶음: https://deb.debian.org/debian/pool/main/o/openjdk-21/openjdk-21_21.0.13.1+2.orig.tar.xz |
| Magick.NET 안의 LGPL 부품 | https://github.com/dlemstra/Magick.Native (15.1.2에 해당하는 판이 받아 쓰는 소스 목록이 들어 있다) |

주소가 없어질 수 있다. **설치 파일을 다른 사람에게 나누어 준다면** 위 LibreOffice와 OpenJDK 소스 묶음을 내려받아 설치 파일과 함께 보관하고, 요청하면 줄 수 있어야 한다. 설치 파일을 내려받게 하는 곳에 이 표의 주소도 함께 적는다.

## 아직 확인할 것

- Microsoft는 Visual C++ 런타임의 재배포를 Visual Studio 사용권자에게 허용한다. 여기서는 LibreOffice와 pikepdf가 배포하는 파일을 그대로 옮겼다. 널리 배포하기 전에 조건을 다시 확인한다.
- `OpenCvSharpExtern.dll`은 만든 쪽이 '비자유 알고리즘 포함'으로 빌드했다. 이 프로그램은 그 기능(SURF 등)을 부르지 않는다.
- HEIC 읽기에는 특허가 걸려 있을 수 있다(설계서 10절).
- 이 프로그램은 한컴의 HWP 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다.
