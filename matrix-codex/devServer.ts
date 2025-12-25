const DIST_DIR = 'dist';
const ENTRY = 'examples/basic.ts';
const PORT = Number(process.env.PORT ?? 3000);

async function startBuild(): Promise<void> {
  // 複製 HTML 文件
  await Bun.write(`${DIST_DIR}/index.html`, Bun.file('public/index.html'));

  const build = await Bun.build({
    entrypoints: [ENTRY],
    outdir: DIST_DIR,
    target: 'browser',
    format: 'esm',
    sourcemap: 'inline',
    naming: 'basic.js',
    watch: true,
    onRebuild(error) {
      if (error) {
        console.error('[build] 重建失敗', error);
      } else {
        console.info('[build] 已重新編譯 examples/basic.ts');
      }
    }
  });

  if (!build.success) {
    console.error('[build] 初始編譯失敗');
    for (const log of build.logs) {
      console.error(log.message);
    }
    throw new Error('Bun.build failed');
  }

  console.info('[build] 已輸出至 dist/basic.js');
}

function startServer(): void {
  const server = Bun.serve({
    port: PORT,
    async fetch(request) {
      const url = new URL(request.url);
      if (url.pathname.includes('..')) {
        return new Response('Bad Request', { status: 400 });
      }

      const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
      const file = Bun.file(`${DIST_DIR}${pathname}`);
      if (await file.exists()) {
        const headers = new Headers({
          'Cache-Control': 'no-cache'
        });
        if (file.type) {
          headers.set('Content-Type', file.type);
        }
        return new Response(file, { headers });
      }

      return new Response('Not Found', { status: 404 });
    },
    error(error) {
      console.error('[serve] 未捕捉錯誤', error);
      return new Response('Internal Server Error', { status: 500 });
    }
  });

  console.info(`[dev] 伺服器已啟動：http://localhost:${server.port}`);
}

await startBuild();
startServer();
