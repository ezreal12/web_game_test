import { Game } from './game/Game.js';

const game = new Game();

let lastTime = 0;
function gameLoop(timestamp) {
    const deltaTime = (timestamp - lastTime) / 1000; // 초 단위
    lastTime = timestamp;

    game.update(deltaTime);
    game.render();

    requestAnimationFrame(gameLoop);
}

game.init().then(() => {
    requestAnimationFrame(gameLoop);
}).catch(err => {
    console.error('게임 초기화 실패:', err);
});
