# 쓰다보니 작가가 너무 많아 — 경수중학교 학생 작품집 사이트

- `index.html` : 사이트 본체 (한 파일, 빌드 없음)
- `admin.html` : 응원 관리 페이지 (악플 숨기기, 박수 초기화) → `/admin.html`
- `pages/` : 인디자인 PDF를 이미지로 만든 책 페이지 (0 = 앞표지, 1~344 = 본문, 345 = 뒤표지). **폴더째 올려야 합니다.**
- `vercel.json` : `/book1` ~ `/book25`, `/ebook` 주소를 index.html로 연결
- `api/cheers.js`, `package.json` : 응원·박수 저장 API (Vercel 서버리스 + Upstash Redis). **지우지 마세요.**

## 업데이트
GitHub main 브랜치에 파일을 올리면 Vercel이 자동으로 다시 배포합니다.

## 응원 관리
- `/admin.html` 비밀번호는 Vercel → Settings → Environment Variables 의 `ADMIN_TOKEN` 값입니다.
- 응원마다 숨기기 / 다시 보이기, 박수 0으로 초기화.

## 작품별 주소
`/book1` 안정형 연애의 마침표 … `/book25` 한판 (차례 순서). 책을 열면 아래 바의 🔗 버튼으로 링크를 복사할 수 있습니다.
