import { VERSION } from './version.js';

// 쇼케이스(#/showcase)는 시연 전용 진입점이다. 저장·매칭·본편 진행을 시작하지 않는다(PM-016).
const showcase = location.hash === '#/showcase';

const app = document.getElementById('app');
app.textContent = showcase ? `쇼케이스 시연 중 · v${VERSION}` : `새 게임 v${VERSION}`;

// TODO(신규 게임): 본편 시작은 이 모듈이 평가된 뒤에만 한다. 준비 단계에서 저장·매칭을 시작하지 않는다.
