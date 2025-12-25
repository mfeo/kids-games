export type LocaleKey =
  | 'title'
  | 'start'
  | 'restart'
  | 'continue'
  | 'pause'
  | 'muted'
  | 'unmuted'
  | 'lives'
  | 'score'
  | 'nextLevel'
  | 'gameOver'
  | 'bestScore'
  | 'level'
  | 'instructions';

export const zhHantStrings: Record<LocaleKey, string> = {
  title: '打磚塊',
  start: '開始遊戲',
  restart: '再玩一次',
  continue: '繼續',
  pause: '暫停',
  muted: '靜音',
  unmuted: '開啟音效',
  lives: '剩餘生命',
  score: '分數',
  nextLevel: '下一關',
  gameOver: '遊戲結束',
  bestScore: '最佳分數',
  level: '關卡',
  instructions: '使用左右方向鍵或滑鼠移動擋板'
};
