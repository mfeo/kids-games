import { readFileSync, existsSync, readdirSync, statSync } from "fs";
import { join, extname } from "path";

// 類型定義
interface GameConfig {
  id: string;
  name: string;
  nameEn?: string;
  description: string;
  path: string;
  type: "static" | "bun" | "vite" | "external";
  entry?: string;
  buildCmd?: string;
  distDir?: string;
  externalUrl?: string;
  category?: string;
  ageGroup?: string;
  thumbnail?: string;
  enabled?: boolean;
}

interface Config {
  port: number;
  autoDiscover: boolean;
  autoBuild: boolean;
  games: GameConfig[];
}

// MIME 類型對照表
const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

// 讀取設定檔
function loadConfig(): Config {
  const configPath = join(import.meta.dir, "games.json");
  const configData = readFileSync(configPath, "utf-8");
  return JSON.parse(configData);
}

// 取得 MIME 類型
function getMimeType(filePath: string): string {
  const ext = extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || "application/octet-stream";
}

// 建置需要編譯的遊戲
async function buildGames(games: GameConfig[]): Promise<void> {
  const gamesToBuild = games.filter(
    (g) => (g.type === "bun" || g.type === "vite") && g.enabled !== false
  );

  if (gamesToBuild.length === 0) {
    console.log("📦 沒有需要建置的遊戲");
    return;
  }

  console.log(`🔨 建置 ${gamesToBuild.length} 個遊戲...`);

  for (const game of gamesToBuild) {
    const gamePath = join(import.meta.dir, "..", game.path);
    const distPath = join(gamePath, game.distDir || "dist");

    // 檢查 dist 是否已存在
    if (existsSync(distPath)) {
      console.log(`  ✓ ${game.name} (已建置)`);
      continue;
    }

    console.log(`  📦 ${game.name}...`);

    try {
      const proc = Bun.spawn(["bun", "run", "build"], {
        cwd: gamePath,
        stdout: "inherit",
        stderr: "inherit",
      });
      await proc.exited;

      if (proc.exitCode === 0) {
        console.log(`  ✓ ${game.name} 建置完成`);
      } else {
        console.error(`  ✗ ${game.name} 建置失敗`);
      }
    } catch (error) {
      console.error(`  ✗ ${game.name} 建置錯誤:`, error);
    }
  }

  console.log("✅ 建置流程完成");
}

// 處理遊戲請求
function handleGameRequest(
  games: GameConfig[],
  gameId: string,
  subPath: string
): Response {
  const game = games.find((g) => g.id === gameId && g.enabled !== false);

  if (!game) {
    return new Response("遊戲未找到", { status: 404 });
  }

  // 外部連結遊戲
  if (game.type === "external" && game.externalUrl) {
    return Response.redirect(game.externalUrl, 302);
  }

  // 決定檔案來源目錄
  let baseDir: string;
  switch (game.type) {
    case "static":
      baseDir = join(import.meta.dir, "..", game.path);
      break;
    case "bun":
    case "vite":
      baseDir = join(import.meta.dir, "..", game.path, game.distDir || "dist");
      break;
    default:
      baseDir = join(import.meta.dir, "..", game.path);
  }

  // 處理入口檔案
  let filePath: string;
  if (subPath === "/" || subPath === "") {
    filePath = join(baseDir, game.entry || "index.html");
  } else {
    filePath = join(baseDir, subPath);
  }

  // 檢查檔案是否存在
  if (!existsSync(filePath)) {
    // 嘗試添加 index.html
    const indexPath = join(filePath, "index.html");
    if (existsSync(indexPath)) {
      filePath = indexPath;
    } else {
      return new Response(`檔案未找到: ${subPath}`, { status: 404 });
    }
  }

  // 確保是檔案而非目錄
  const stat = statSync(filePath);
  if (stat.isDirectory()) {
    const indexPath = join(filePath, "index.html");
    if (existsSync(indexPath)) {
      filePath = indexPath;
    } else {
      return new Response("目錄無法直接存取", { status: 403 });
    }
  }

  const file = Bun.file(filePath);
  return new Response(file, {
    headers: {
      "Content-Type": getMimeType(filePath),
    },
  });
}

// 處理靜態檔案請求
function handleStaticFile(filePath: string): Response {
  const fullPath = join(import.meta.dir, filePath);

  if (!existsSync(fullPath)) {
    return new Response("檔案未找到", { status: 404 });
  }

  const file = Bun.file(fullPath);
  return new Response(file, {
    headers: {
      "Content-Type": getMimeType(fullPath),
    },
  });
}

// 主函數
async function main() {
  const config = loadConfig();
  const port = Number(process.env.PORT) || config.port || 4000;

  console.log("🎮 兒童遊戲啟動器");
  console.log("==================");

  // 自動建置
  if (config.autoBuild) {
    await buildGames(config.games);
  }

  // 準備遊戲清單 API 回應
  const gamesApiResponse = {
    success: true,
    games: config.games
      .filter((g) => g.enabled !== false)
      .map((g) => ({
        id: g.id,
        name: g.name,
        nameEn: g.nameEn,
        description: g.description,
        url: g.type === "external" ? g.externalUrl : `/${g.id}/`,
        thumbnail: g.thumbnail ? `/thumbnails/${g.thumbnail}` : null,
        type: g.type,
        category: g.category,
        ageGroup: g.ageGroup,
      })),
  };

  // 啟動伺服器
  const server = Bun.serve({
    port,
    fetch(request) {
      const url = new URL(request.url);
      const pathname = url.pathname;

      // 首頁
      if (pathname === "/" || pathname === "/index.html") {
        return handleStaticFile("index.html");
      }

      // API 端點
      if (pathname === "/api/games") {
        return new Response(JSON.stringify(gamesApiResponse, null, 2), {
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }

      // 單一遊戲 API
      if (pathname.startsWith("/api/games/")) {
        const gameId = pathname.slice("/api/games/".length);
        const game = gamesApiResponse.games.find((g) => g.id === gameId);
        if (game) {
          return new Response(JSON.stringify({ success: true, game }), {
            headers: { "Content-Type": "application/json; charset=utf-8" },
          });
        }
        return new Response(
          JSON.stringify({ success: false, error: "遊戲未找到" }),
          {
            status: 404,
            headers: { "Content-Type": "application/json; charset=utf-8" },
          }
        );
      }

      // 靜態檔案（CSS、JS、Favicon）
      if (
        pathname === "/style.css" ||
        pathname === "/app.js" ||
        pathname === "/favicon.svg" ||
        pathname === "/favicon.ico" ||
        pathname.startsWith("/assets/")
      ) {
        // 如果請求的是 .ico 但我們只有 .svg，則導向 .svg
        const fileToServe = (pathname === "/favicon.ico") ? "favicon.svg" : pathname.slice(1);
        return handleStaticFile(fileToServe);
      }

      // 預覽圖
      if (pathname.startsWith("/thumbnails/")) {
        return handleStaticFile(pathname.slice(1));
      }

      // 遊戲路由
      const pathParts = pathname.slice(1).split("/");
      const gameId = pathParts[0];
      const subPath = "/" + pathParts.slice(1).join("/");

      if (gameId) {
        return handleGameRequest(config.games, gameId, subPath);
      }

      return new Response("找不到頁面", { status: 404 });
    },
  });

  console.log(`\n🚀 伺服器已啟動！`);
  console.log(`   首頁: http://localhost:${port}/`);
  console.log(`   API:  http://localhost:${port}/api/games`);
  console.log(`\n📚 可用遊戲：`);
  config.games
    .filter((g) => g.enabled !== false)
    .forEach((g) => {
      const url =
        g.type === "external" ? g.externalUrl : `http://localhost:${port}/${g.id}/`;
      console.log(`   - ${g.name}: ${url}`);
    });
  console.log(`\n按 Ctrl+C 停止伺服器`);
}

main().catch(console.error);
