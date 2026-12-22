# 반 코드 랭킹 켜기

Cloudflare 무료 계정과 Node.js가 필요합니다. 이 `server` 폴더에서 차례로 실행하세요.

1. https://dash.cloudflare.com/sign-up 에서 가입하고 이메일을 확인합니다.
2. `npx wrangler login` 을 실행하고 브라우저에서 허용합니다.
3. `npx wrangler d1 create historygo-rank` 를 실행하고, 화면에 나온 `database_id`를 `wrangler.toml`에 넣습니다. (설정을 자동으로 추가할지 물으면 아니요)
4. `npx wrangler d1 execute historygo-rank --remote --file=schema.sql`
5. `npx wrangler deploy` 를 실행하면 `https://historygo-rank.○○○.workers.dev` 주소가 나옵니다.
6. 저장소의 `config.js`에 그 주소를 넣고 올리면 랭킹 화면에 "우리 반"이 나타납니다.

게임 주소가 바뀌면 `wrangler.toml`의 `ALLOW`도 바꾸고 다시 `deploy` 합니다.

## 저장하는 정보
반 코드, 무작위 기기 번호, 별명, 점수만 저장합니다. 120일 동안 쓰지 않으면 자동으로 지웁니다.
점수는 문제별 결과로 서버가 계산하지만, 결과 자체를 꾸며 보내는 것까지 막지는 못합니다.
