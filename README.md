# Mellow Todo

귀여운 체크 스위치를 가진 데스크톱 플로팅 To-Do List 위젯입니다. 실행하면 컴퓨터 화면 우측 하단에 둥근 아이콘이 뜨고, 아이콘을 클릭하면 풍선 모양 할 일 창이 열립니다.

## 바탕화면에서 이용 가능 여부

가능합니다. 이 앱은 Electron 기반 데스크톱 프로그램이라 Windows 바탕화면 위에서 작은 위젯처럼 사용할 수 있습니다.

- 실행 중에는 우측 하단 플로팅 아이콘으로 표시됩니다.
- 아이콘을 클릭하면 To-Do 풍선창이 열리고 다시 접을 수 있습니다.
- 아이콘 전체를 드래그하면 위치를 옮길 수 있습니다.
- 아이콘은 `assets/launcher-icon.png` 이미지 자산으로 처리되어 있습니다.
- 설치 파일을 만들면 일반 Windows 프로그램처럼 바탕화면 바로가기를 만들 수 있습니다.

## 주요 기능

- 우측 하단 플로팅 아이콘
- 드래그로 위치 이동
- 클릭 시 풍선창 열기/닫기
- 할 일 추가, 수정, 삭제
- 우측 체크 스위치로 완료/미완료 전환
- 완료 항목 정리
- `localStorage` 기반 로컬 저장

## 개발 실행

```powershell
cd cute-todo-widget
npm install
npm start
```

## 다운로드 (Windows)

미리 빌드된 설치 파일은 GitHub Releases에서 받을 수 있습니다.

- [Mellow Todo 0.1.0 릴리스](https://github.com/ousia-web3/cute-todo-widget/releases/tag/v0.1.0)
- `Mellow Todo Setup 0.1.0.exe` — 설치형 (바탕화면/시작 메뉴 바로가기 생성)

## 설치 파일 만들기

```powershell
cd cute-todo-widget
npm install
npm run dist
```

빌드 결과물은 `cute-todo-widget/release/` 아래에 생성됩니다. 설치형 파일을 실행하면 바탕화면 바로가기와 시작 메뉴 바로가기를 만들 수 있습니다.

## 브라우저 프리뷰

Electron 실행 전 UI만 확인하고 싶다면 프로젝트 루트에서 정적 서버를 열어 확인할 수 있습니다.

```powershell
python -m http.server 8790
```

브라우저에서 `http://127.0.0.1:8790/cute-todo-widget/src/index.html`을 엽니다.

브라우저 프리뷰에서도 아이콘 드래그 이동을 확인할 수 있습니다. 실제 바탕화면 위젯처럼 쓰려면 `npm start`로 Electron 앱을 실행합니다.
