import './style.css';
import { Game } from './game';
const root = document.getElementById('app');
if (!root) {
    throw new Error('找不到 #app 掛載點');
}
const game = new Game(root);
game.start();
if (import.meta.hot) {
    import.meta.hot.accept();
    import.meta.hot.dispose(() => {
        game.stop();
    });
}
