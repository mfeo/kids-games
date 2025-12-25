/**
 * 開發伺服器 - 服務靜態檔案和熱重新載入
 */

import { serve } from 'bun';
import path from 'path';

const PORT = 3000;
const DIST_DIR = path.join(import.meta.dir, 'dist');

console.log(`🚀 開發伺服器啟動中...`);
console.log(`📦 Dist 目錄: ${DIST_DIR}`);

serve({
    port: PORT,
    hostname: 'localhost',

    async fetch(request: Request) {
        const url = new URL(request.url);
        let filePath = url.pathname;

        // 根路徑導向 index.html
        if (filePath === '/') {
            filePath = '/index.html';
        }

        // 從 dist 目錄提供所有檔案
        const distFile = path.join(DIST_DIR, filePath);
        const file = Bun.file(distFile);

        if (await file.exists()) {
            return new Response(file, {
                headers: {
                    'Content-Type': getContentType(distFile),
                    'Cache-Control': 'no-cache',
                },
            });
        }

        // 404 回應
        return new Response('Not Found', { status: 404 });
    },

    error(error: Error) {
        console.error('伺服器錯誤:', error);
        return new Response('Internal Server Error', { status: 500 });
    },
});

console.log(`✅ 伺服器運行於 http://localhost:${PORT}`);
console.log(`🌐 打開瀏覽器訪問: http://localhost:${PORT}`);
console.log(`📝 按 Ctrl+C 停止伺服器`);

/**
 * 根據文件擴展名獲取 Content-Type
 */
function getContentType(filePath: string): string {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes: Record<string, string> = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
        '.ico': 'image/x-icon',
        '.woff': 'font/woff',
        '.woff2': 'font/woff2',
        '.ttf': 'font/ttf',
        '.eot': 'application/vnd.ms-fontobject',
        '.mp3': 'audio/mpeg',
        '.wav': 'audio/wav',
        '.ogg': 'audio/ogg',
    };
    return mimeTypes[ext] || 'application/octet-stream';
}
