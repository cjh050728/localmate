# 로컬메이트 (LocalMate) — 작업 안내서

> 이 파일은 Claude Code가 이 프로젝트를 열면 자동으로 읽는 안내서예요.
> 원래 기획서는 `docs/기획서.md`에 있어요.

## 사용자에 대해 (중요)
- 사용자는 바이브코딩을 배우는 대학생이고 **코딩 초보**예요. **항상 한국어로**, 각 단계마다 "무엇을 했고 왜 필요한지"를 쉽게 설명해 주세요.
- 명령어를 실행해야 할 때는 어디에 무엇을 입력하는지 하나하나 알려 주세요.
- 대학 창업 아이디어 과제에 쓰지만, 목표는 **실제로 반복해서 쓸 수 있는 MVP**예요.

## 서비스 요약
- 이름: **로컬메이트** (이전 가칭 "처음이라서"에서 변경) / 슬로건: **해외 생활, 처음이어도 괜찮아.**
- 해외에 처음 사는 한국인(초기 타깃: 미국 단기연수생·교환학생)을 돕는 AI 도우미예요.
- 핵심: 사진이나 상황을 입력하면 **상황 이해 → 문제 해결 → 실전 현지어 표현**을 한 번에 줘요. 단순 번역 앱이 아니에요.
- 이름과 슬로건은 `public/js/config.js`의 `APP`에서만 바꾸면 돼요.

## 정해진 기술 결정
- **설치 없는 구조**: Node.js 20.12 이상 기본 기능만 써요. npm 패키지는 없어요. 실행은 `node server.js`, 주소는 http://localhost:3000
- **프론트엔드**: `public/` 폴더에 HTML + CSS + 순수 JS(ES 모듈)로 만들어요. 빌드 도구는 없어요. 모바일 우선, 해시 라우팅(`#/ask` 같은 주소)을 써요.
- **AI**: Google Gemini API. 기본 `gemini-3.5-flash`, 503/404면 `gemini-3.5-flash-lite`로 자동 재시도(`GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`로 바꿀 수 있어요). 2026-11-25 사용자 키로 확인: `gemini-2.5-flash`는 "새 사용자 사용 불가(404)", `gemini-3.8-flash`는 503이 잦음. 내 키로 되는 모델은 `node scripts/check-gemini.js`(키는 출력 안 함)
  - 무료 키에서는 **구글 검색 기능(지역 최신 정보)이 429로 막혀 있음** → `aiLocalSearch`가 429면 지어내지 않고 "사용량이 다 찼어요" 안내(`available:false, reason:'quota'`). 결제 등록 시 풀릴 수 있음
  - 자동 테스트는 `LOCALMATE_NO_ENV_FILE=1`로 서버를 켜서 .env의 진짜 키를 쓰지 않아요
- **API 키**: 서버 환경변수 `GEMINI_API_KEY`(`.env` 파일)에만 둬요. **프론트엔드에 절대 노출하지 마세요.**
- **모드 구분**: 키가 없으면 `test` 모드예요. 이때는 `public/js/mock.js`의 예시 답변을 쓰고, 화면에 "테스트 모드" 표시를 꼭 보여줘요. 작동하지 않는 기능을 완성된 것처럼 보이게 하면 안 돼요.
  - 서버 없이 정적 파일만 열었을 때(`/api/status` 실패)는 `demo` 모드예요. 브라우저에서 mock.js를 직접 사용해요.
- **저장**: 보관함과 질문 기록은 localStorage에 저장해요. "이 기기에만 저장돼요"라고 안내해요. 나중에 로그인과 DB(Supabase 등)로 확장할 예정이에요.
- **배포**: Vercel을 써요. `api/*.js`가 서버리스 함수이고, `public/`이 정적 파일이에요. Vercel 환경변수에 `GEMINI_API_KEY`를 넣어요.
- **생활 정보 검증**: 기본 가이드에는 "미국 일반 기준 · 지역마다 다를 수 있음 · 검토일"을 표시해요. 지역 최신 정보는 `/api/local-search`(Gemini + 구글 검색 근거)로 가져와 **출처 링크**와 함께 보여줘요. 출처가 없으면 "확인되지 않은 정보"로 표시해요. 테스트 모드에서는 검색 결과를 지어내지 않아요.
- 확장: 국가 목록은 `config.js`의 `COUNTRIES`에 있어요(미국 기본, 캐나다·영국·호주·일본은 AI 답변만 돼요). 지역 기본값은 샌프란시스코예요.

## 파일 구조
```
server.js            로컬 서버 (정적 파일 + /api 라우팅 + 간단한 요청 제한)
lib/ai.js            Gemini 호출, 프롬프트, JSON 응답 스키마
lib/handlers.js      입력 검사 → 실제 AI 또는 테스트 모드 (server.js와 api/가 같이 씀)
api/*.js             Vercel 배포용 래퍼 (status, ask, correct, local-search)
public/js/config.js  이름·슬로건·국가·카테고리 설정 (서버와 화면이 같이 씀)
public/js/mock.js    테스트 모드 예시 답변 (세탁/식당/버스/마트/결제/일반)
public/index.html    화면 틀 (위쪽 막대 · 화면 영역 · 아래 탭)
public/css/style.css 디자인 (색은 전부 맨 위 :root 변수에서 바꿔요)
public/js/app.js     시작점: 주소 ↔ 화면 연결표(ROUTES), 아래 탭, 모드 표시
public/js/router.js  해시 주소(#/answer/:id?x=1) 해석
public/js/api.js     서버 호출 (live/test/demo 모드 처리)
public/js/store.js   localStorage: 설정·질문 기록·보관함(저장·취소·실행취소)
public/js/ui.js      모드 배지, 안내 상자, 빈 화면, 토스트, "준비 중" 표시
public/js/utils.js   esc(HTML 이스케이프), safeUrl, formatAiText, formatDate, timeAgo, truncate
public/js/icons.js   선형 SVG 아이콘 + 로고
public/js/phrases.js 홈 "오늘의 추천 표현" 데이터 (영어·일본어)
public/js/pages/     화면별 파일: home, ask, answer, info, info-detail, practice, saved, history, not-found
public/js/photo.js   사진 줄이기 (canvas → JPEG)
public/js/speech.js  🔊 소리 내어 읽기 (speechSynthesis)
public/js/phrase-actions.js 표현 카드 버튼(듣기·크게 보기·저장) + 크게 보기 화면
public/js/guides.js  생활 가이드 데이터(미국 22개) + 검색
public/js/local-search.js 지역 최신 정보 찾기 상자 (출처 표시)
.claude/launch.json  미리보기용 서버 실행 설정 (node server.js)
test/ui.test.js      화면 도구 테스트 (라우터·이스케이프·사진·보관함·가이드·검색)
test/api.test.js     서버 API 테스트 (테스트 모드, 서버를 3999번 포트로 잠깐 켜요)
.env.example         API 키 예시 (.env로 복사해서 사용)
```

## API (모두 POST, JSON)
- `GET /api/status` → `{ mode: 'live'|'test', model }`
- `POST /api/ask` `{ text, image(dataURL, 선택), country, region, followUp? }` → `{ mode, answer }`
  - answer: `title, category, imageAnalysis, understanding, solution, steps[], cautions[], askForHelp, phrases[{text, pron, ko, tone('정중'|'일상'), when, replies[{text,ko}]}], needsLocalCheck, localCheckNote, confidence`
- `POST /api/correct` `{ sentence, country, context? }` → `{ mode, result: { inputType, corrected, pron, ko, explanation, changes[], alternatives[] } }` (영어 문장 교정 또는 한국어 → 현지어)
- `POST /api/local-search` `{ query, country, region }` → `{ mode, result: { available, answer, sources[{title,url}], verified, checkedAt } }`

## 진행 상황
- [x] 1. 서비스 구조와 기술 스택 정하기
- [x] 서버와 AI 연동(Gemini), 테스트 모드, Vercel 래퍼 만들기. 테스트 모드 API는 동작 확인함
- [x] 2~3. 전체 화면 UI와 페이지 이동 (브라우저 확인, 390px 폰 화면 확인, 테스트 6개 통과)
  - 작동함: 홈, 글 질문 → 로딩 → 답변 화면, 이어서 질문하기, 영어 연습(교정, 저장은 아직), 국가·지역 설정, 질문 기록(삭제·실행취소·전체 삭제)
  - "준비 중"으로 표시해 둔 것: 카메라·갤러리 버튼(4단계), 생활 가이드·검색·지역 최신 정보(6단계), 보관함 저장·검색(7단계). 답변 카드의 🔊 듣기·크게 보기·저장은 아직 없음(5단계)
- [x] 4. 사진 업로드
  - [x] 4-1·4-2. 카메라·갤러리 버튼 → 숨긴 `<input type=file>` 열기, 미리보기·빼기, 사진 아닌 파일 거절 (`pages/ask.js`)
  - [x] 4-3. `public/js/photo.js`: canvas로 긴 쪽 1280px·JPEG 0.82 압축(3MB 넘으면 화질 낮춤), 이미 작은 jpeg/png/webp는 원본 유지, HEIC·깨진 파일은 안내. 미리보기는 줄인 사진으로 보여 줌. 11.3MB → 541KB 확인
  - [x] 4-4. 줄인 사진을 `/api/ask`의 `image`로 보내기(사진만도 가능), 기록에 160px 썸네일(`thumb`, `hasPhoto`) 저장, 답변·홈·기록 화면에 썸네일
  - 원래 계획: 카메라·갤러리, canvas로 최대 1280px JPEG 압축(Vercel 요청 크기 4.5MB 제한 때문), 기록용 썸네일
- [x] 5. 답변 화면 + 영어 연습 화면 (테스트 10개 통과, 390px 브라우저 확인)
  - `speech.js`: 🔊 듣기(speechSynthesis, 국가 언어 목소리 고르기, 0.9배속, 화면 이동하면 멈춤). 목소리가 없는 기기는 안내 토스트
  - `phrase-actions.js`: 표현 카드 버튼(듣기·크게 보기·저장)과 크게 보기 전체화면(Esc·닫기·소리로 들려주기). 답변·영어연습·보관함이 같이 씀
  - 답변 화면: 표현마다 버튼, "답변 저장"(답변 내용을 통째로 복사 저장 → 기록에서 지워져도 보관함에서 열림)
  - 영어 연습: 고친 문장(듣기·크게 보기·저장), 다르게 말하기(듣기·저장)
  - `store.js` saved: add·has·getByKey·removeByKey·restore, `savedKey`로 중복 저장 방지. 저장 취소는 실행취소 토스트
  - 보관함: 저장한 답변·표현 목록과 탭 필터는 됨. 검색·생활 정보 저장은 아직(7단계)
  - 확인 못 한 것: 실제 소리(미리보기 브라우저에 영어 목소리가 없었음) → 폰·크롬에서 직접 들어보기
- [x] 6. 생활 정보 (테스트 13개 통과, 390px 브라우저 확인)
  - `guides.js`: 미국 가이드 22개(카테고리마다 3~4개, 검토일 `REVIEWED_AT`, 목록은 카테고리 순서로 자동 정렬), `searchGuides`(띄어쓰기·대소문자 무시, 카테고리 필터)
  - 목록(`pages/info.js`): 위치 설정, 글자 칠 때마다 바로 검색, 카테고리 칩, "미국 일반 기준 · 지역마다 다를 수 있음 · 검토일". 가이드 없는 나라는 안내 + AI 질문 버튼
  - 상세(`pages/info-detail.js`): 꼭 알아 둘 것·순서·주의·표현(듣기·크게 보기·저장)·가이드 저장. 보관함 "생활 정보" 탭에 나옴
  - `local-search.js`: 지역 최신 정보 찾기(목록·상세 공용, 상세는 가이드별 검색어 미리 채움). 출처 있으면 "출처 N곳 근거", 없으면 "확인되지 않은 정보". 출처 링크는 `safeUrl`로 http(s)만 허용, AI 글은 `formatAiText`로 이스케이프 후 굵게·목록만 변환
  - 테스트 모드에서는 검색 안 하고 안내만 함(확인함). **실제 AI 검색 결과 화면은 API 키가 없어서 아직 확인 못 함**
- [x] 7. 보관함 + 질문 기록 (테스트 15개 통과, 390px 브라우저 확인)
  - `store.js` `filterSaved(list, {tab, cat, query})`: 종류·카테고리·검색어(띄어쓰기·대소문자 무시, 여러 단어는 모두 포함)
  - 보관함(`pages/saved.js`): 탭마다 개수, 글자 칠 때마다 바로 검색, 카테고리 칩(저장한 항목에 있는 카테고리만 보임), 답변·가이드는 🗑 삭제, 표현은 노란 "저장됨"을 다시 누르면 빠짐 — 모두 실행취소 토스트
  - 표현을 저장할 때 `category`도 같이 저장해요(답변·가이드에서 저장한 것). 영어 연습 표현과 예전에 저장한 표현은 카테고리가 없어서 "전체"에서만 보여요
  - 질문 기록(`pages/history.js`): 검색(`filterHistory`), 하나씩 삭제·실행취소, 전체 삭제(보관함에 저장한 답변은 남는다고 안내)
- [x] 8. 전체 테스트 (`npm test` 24개 통과 = `node --test`. Node 22에서는 `node --test test/`처럼 폴더를 주면 오류가 나요)
  - `test/api.test.js` 새로 만듦: 요청 처리 함수(테스트 모드) + 서버를 3999번 포트로 잠깐 켜서 주소 요청 시험. API 키를 지우고 돌아가서 비용 없음
  - 고친 버그 ① `server.js`: 주소에 깨진 % 글자(`/%E0%A4%A`)가 오면 서버가 통째로 꺼졌음 → 400으로 답하고, 요청 하나의 오류가 서버를 끄지 않게 감쌈. public 폴더 밖 검사도 더 엄격하게(`ROOT + path.sep`). 화면 파일에 `Cache-Control: no-cache` → 코드 고친 뒤 Ctrl+F5 없이도 새 파일
  - 고친 버그 ② `photo.js`: 썸네일 만들 때 `img.decode()`가 끝나지 않으면 사진 질문이 로딩 화면에서 멈췄음 → createImageBitmap/onload + 3초 제한(실패하면 썸네일 없이 기록)
  - 고친 것 ③ 보관함 표현 카드의 출처 링크는 `#/...` 앱 안 주소일 때만 보여 줌(조작된 데이터로 javascript: 링크가 생기지 않게)
  - 브라우저 확인: 처음 쓰는 사람 흐름(빈 화면 → 질문 → 이어서 질문 → 기록), 영어 연습, 나라 바꾸기(일본), 지역 검색 안내, 없는 페이지, XSS(해킹 글자를 기록·보관함에 넣어도 실행 0번), 사진(4000×3000 → 1280×960, 사진만 질문, 사진 아닌 파일 거절), 데모 모드, 320px·390px 화면 넘침 없음
  - 확인 못 한 것: 실제 Gemini 답변·지역 검색(API 키 필요), 실제 폰 카메라·🔊 소리
- [x] README.md (짧은 버전)
- [x] 배포 (2026-11-25): **https://localmate-gamma.vercel.app** — 진짜 AI 모드 확인(gemini-3.5-flash, 질문 9초)
  - Vercel CLI로 배포(`npx vercel --prod --yes`, 프로젝트 `localmate`). Vercel 환경변수 `GEMINI_API_KEY`(Secret, Production)는 사용자가 직접 넣음. 코드를 고친 뒤 다시 배포하려면 같은 명령
  - 로그인 없는 `vercel deploy --temporary`는 이 PC에서 로컬 빌드하다 Windows symlink 권한(EPERM)으로 실패함 → 로그인 후 배포
  - `.vercelignore`로 .env·test·scripts·docs·.claude는 안 올라감
  - 제출용 zip: 바탕화면 `localmate_제출.zip` (.env·.git·.vercel·node_modules 제외)
  - 남은 위험: Vercel 함수에는 요청 제한이 없어서 링크를 가진 누구나 무료 사용량을 쓸 수 있음(다음에 할 일 후보): 초보자용 실행, API 키 발급, 깃허브·Vercel 배포 안내

## 화면 계획
- 하단 탭: **홈 / 질문 / 생활정보 / 영어연습 / 보관함**
- 홈: 로고·슬로건·모드 배지, "AI에게 질문하기"·"사진으로 질문하기" 큰 버튼, 생활 카테고리 7개, 최근 질문 3개, 추천 영어 표현
- 질문: 텍스트 입력, 카메라/갤러리 버튼, 질문 예시 칩, 로딩 → `#/answer/:id`
- 답변: 섹션별 카드. 표현 카드에는 🔊 듣기(speechSynthesis, 국가 언어), **크게 보기**(직원에게 화면을 보여주는 전체화면), 저장, 예상 답변 펼치기가 있어요. needsLocalCheck이면 노란 안내를 띄워요. "이어서 질문하기"도 있어요.
- 영어연습: 영어 문장 교정 또는 한국어로 하고 싶은 말을 입력하면 자연스러운 표현을 줘요. 저장할 수 있어요.
- 생활정보: 국가·지역 설정, 검색, 카테고리 칩, 가이드 카드 → 상세(`#/info/:id`), 지역 최신 정보 AI 검색
- 보관함: 탭(전체/답변/영어 표현/생활 정보), 검색, 삭제(실행취소 토스트)
- 기록: `#/history` 전체 목록과 삭제

## 디자인 방향
- 미니멀, 친근함, 신뢰감, 현대적인 모바일 앱. 카드 레이아웃과 여백을 넉넉하게 써요. 폰트는 Pretendard(CDN, 시스템 폰트 대체)예요.
- 색상: **흰 바탕 + 네이비 포인트** (2026-11-25 사용자 결정. 빨강·코랄·민트·베이지·알록달록 카테고리 색 안 씀. 홈 헤더를 네이비로 칠한 버전도 해 봤는데 별로라서 **헤더는 흰색**). 모든 색은 `style.css` 맨 위 `:root` 변수에만 있어요.
  - `--primary #132B5E`(주요 버튼·선택된 탭·링크·보조 버튼 테두리. 예전 #1B3A7A에서 더 진하게), `--primary-soft #E8EDF7`(카테고리 칩·모드 배지·해결 카드), `--text #0B1F4B`, `--text-2 #5B6B8C`, `--text-3 #9AA6BF`(선택 안 된 탭), `--bg`·`--card #FFFFFF`, `--border`·`--divider #E5E9F2`
  - 흰 바탕 위 흰 카드라서 카드에는 얇은 테두리(`--border`)를 둬요
  - **저장 = 노랑** `--save #FFC93C`, 노랑 위 글자는 진한 네이비 `--save-ink`. 저장 전 = 노랑 테두리만, 저장 후 = 꽉 찬 노랑. 보관함 하단 탭(선택 시)·보관함 안 선택된 탭도 노랑. 노랑은 저장 말고 다른 곳에 쓰지 않기
  - 상태 색은 꼭 필요한 곳만: 연한 주황(`--warn*`, `.notice-warn` 주의 안내 + ⚠ 아이콘·"주의할 점" 카드·출처 없음 — 저장 노랑과 헷갈리지 않게 주황), 초록(`--ok*` 출처 확인됨·사진 줄임 완료), 빨강(`--error*` 오류 안내만)
  - 홈: 주요 기능 카드 4개(2×2, 아이콘+제목+영어+한 줄 설명. "AI에게 질문하기"만 진한 네이비). 표현 버튼(듣기·크게 보기·저장)은 아이콘+글자, 같은 너비, 높이 44px
  - 보조 버튼(`.btn-outline`, `.cta-secondary`): 흰 바탕 + 네이비 글자 + 네이비 테두리. 칩·카테고리·배지: 연한 네이비 바탕 + 네이비 글자(선택된 칩만 진한 네이비)
  - 클래스 이름: `card-tint`, `notice-info`, `notice-warn`, `badge-live`·`badge-test`, `card-warn`, `feature`·`feature-main`, `pa-save`. 로고는 네이비 핀(`.logo` CSS가 색을 정함)
- 영어 한마디: 홈 맨 위 나라별 인사(`config.js`의 `welcome`), 버튼·섹션 제목·하단 탭에 작은 영어 이름표(Ask AI, Daily Life, Home…)
- 작업 방식: 사용자는 **같이, 천천히** 하길 원해요. 단계마다 설명하고 확인받은 뒤 넘어가요. 단, 작은 수정 여러 개는 **한 번에 묶어서** 하고 zip 한 번으로 전달해요. 디자인은 먼저 미리보기 사진으로 보여 주고 고르게 해요.
- 전달 방법: 사용자는 Windows, 프로젝트 위치 `C:\Users\USER\Desktop\localmate`. zip은 `docs/` 폴더를 빼고 만들어요(한글 파일 이름 때문에 `tar` 오류). 적용: `cd ..` → `tar -xf "%USERPROFILE%\Downloads\파일.zip"` → `cd localmate` → `node server.js` → 브라우저 `Ctrl+F5`
- 로고: 네이비 위치 핀 안에 흰 말풍선 = "현지(local)에서 옆에 있는 대화 친구(mate)" (`icons.js`의 `logo()`와 `public/icon.svg`)
- 아이콘은 이모지 대신 일관된 선형 SVG 아이콘을 써요.
- AI가 준 텍스트는 화면에 넣기 전에 반드시 HTML 이스케이프해요(XSS 방지).
