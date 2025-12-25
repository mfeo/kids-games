import { readFileSync, existsSync } from "fs";
import { join } from "path";

interface GameConfig {
  id: string;
  name: string;
  path: string;
  type: "static" | "bun" | "vite" | "external";
  buildCmd?: string;
  distDir?: string;
  enabled?: boolean;
}

interface Config {
  games: GameConfig[];
}

const isParallel = process.argv.includes("--parallel");

// 讀取設定檔
const configPath = join(import.meta.dir, "..", "games.json");
const config: Config = JSON.parse(readFileSync(configPath, "utf-8"));

// 取得需要建置的遊戲
const gamesToBuild = config.games.filter(
  (g) => (g.type === "bun" || g.type === "vite") && g.enabled !== false
);

if (gamesToBuild.length === 0) {
  console.log("📦 沒有需要建置的遊戲");
  process.exit(0);
}

console.log(`🔨 建置 ${gamesToBuild.length} 個遊戲...`);
console.log(`   模式: ${isParallel ? "並行" : "序列"}`);
console.log("");

// 建置單一遊戲
async function buildGame(game: GameConfig): Promise<boolean> {
  const gamePath = join(import.meta.dir, "..", "..", game.path);
  const distPath = join(gamePath, game.distDir || "dist");

  // 檢查是否已建置
  if (existsSync(distPath)) {
    console.log(`  ✓ ${game.name} (已建置，跳過)`);
    return true;
  }

  console.log(`  📦 建置 ${game.name}...`);

  try {
    const proc = Bun.spawn(["bun", "run", "build"], {
      cwd: gamePath,
      stdout: "inherit",
      stderr: "inherit",
    });

    const exitCode = await proc.exited;

    if (exitCode === 0) {
      console.log(`  ✓ ${game.name} 建置完成`);
      return true;
    } else {
      console.error(`  ✗ ${game.name} 建置失敗 (exit code: ${exitCode})`);
      return false;
    }
  } catch (error) {
    console.error(`  ✗ ${game.name} 建置錯誤:`, error);
    return false;
  }
}

// 主函數
async function main() {
  const startTime = Date.now();
  let successCount = 0;
  let failCount = 0;

  if (isParallel) {
    // 並行建置
    const results = await Promise.all(gamesToBuild.map(buildGame));
    successCount = results.filter(Boolean).length;
    failCount = results.filter((r) => !r).length;
  } else {
    // 序列建置
    for (const game of gamesToBuild) {
      const success = await buildGame(game);
      if (success) {
        successCount++;
      } else {
        failCount++;
      }
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log("");
  console.log("════════════════════════════════");
  console.log(`✅ 成功: ${successCount}`);
  if (failCount > 0) {
    console.log(`❌ 失敗: ${failCount}`);
  }
  console.log(`⏱️  耗時: ${elapsed}s`);
  console.log("════════════════════════════════");

  if (failCount > 0) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("建置腳本錯誤:", error);
  process.exit(1);
});
