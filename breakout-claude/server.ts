/**
 * 簡單的開發 Web 服務器
 * 用於本地測試遊戲（從 dist 目錄提供文件）
 */

import path from 'path';

const port = 3000;
const hostname = 'localhost';
const DIST_DIR = path.join(import.meta.dir, 'dist');

const server = Bun.serve({
  port,
  hostname,
  async fetch(req) {
    const url = new URL(req.url);
    let pathname = url.pathname;

    // 根路徑返回 index.html
    if (pathname === '/') {
      pathname = '/index.html';
    }

    try {
      const filePath = path.join(DIST_DIR, pathname);
      const file = Bun.file(filePath);
      const exists = await file.exists();

      if (!exists) {
        return new Response('404 Not Found', { status: 404 });
      }

      // 根據文件擴展名設定 Content-Type
      let contentType = 'application/octet-stream';
      if (pathname.endsWith('.html')) contentType = 'text/html';
      else if (pathname.endsWith('.js')) contentType = 'application/javascript';
      else if (pathname.endsWith('.css')) contentType = 'text/css';
      else if (pathname.endsWith('.json')) contentType = 'application/json';
      else if (pathname.endsWith('.png')) contentType = 'image/png';
      else if (pathname.endsWith('.jpg') || pathname.endsWith('.jpeg')) contentType = 'image/jpeg';
      else if (pathname.endsWith('.svg')) contentType = 'image/svg+xml';

      return new Response(file, {
        headers: {
          'Content-Type': contentType,
          'Access-Control-Allow-Origin': '*',
        },
      });
    } catch (error) {
      console.error(`Error serving ${pathname}:`, error);
      return new Response('500 Internal Server Error', { status: 500 });
    }
  },
});

console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║          🎮 打磚塊遊戲開發服務器已啟動                        ║
║                                                              ║
║  📍 訪問地址: http://${hostname}:${port}                          ║
║                                                              ║
║  🔨 開發命令:                                                ║
║     bun run dev   - 開發模式（監視模式 + 服務器）           ║
║     bun run build - 構建生產版本                            ║
║     bun test      - 運行測試                                ║
║                                                              ║
║  📂 資源:                                                    ║
║     http://${hostname}:${port}         - 遊戲主頁             ║
║     http://${hostname}:${port}/index.js - 遊戲腳本           ║
║                                                              ║
║  ⌨️  遊戲控制:                                               ║
║     鼠標/← → - 移動檔板                                      ║
║     SPACE - 開始/暫停                                       ║
║     P - 暫停/繼續                                           ║
║     R - 重置遊戲                                            ║
║                                                              ║
║  按 Ctrl+C 停止服務器                                        ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
`);
