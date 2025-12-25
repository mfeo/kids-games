const server = Bun.serve({
    port: 3000,
    async fetch(req) {
        const url = new URL(req.url);
        let filePath = url.pathname;

        // 預設載入 index.html
        if (filePath === '/') {
            filePath = '/index.html';
        }

        // 建立完整的檔案路徑
        const file = Bun.file(`.${filePath}`);

        // 檢查檔案是否存在
        const exists = await file.exists();
        if (!exists) {
            return new Response('404 Not Found', { status: 404 });
        }

        // 根據副檔名設定 Content-Type
        const ext = filePath.split('.').pop();
        const contentTypes = {
            'html': 'text/html',
            'css': 'text/css',
            'js': 'application/javascript',
            'png': 'image/png',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'gif': 'image/gif',
            'svg': 'image/svg+xml',
        };

        const contentType = contentTypes[ext] || 'text/plain';

        return new Response(file, {
            headers: {
                'Content-Type': contentType,
            },
        });
    },
});

console.log(`🎮 遊戲伺服器已啟動於 http://localhost:${server.port}`);
