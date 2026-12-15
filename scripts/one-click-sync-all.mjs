#!/usr/bin/env node
/**
 * one-click-sync-all.mjs
 * 1-Click Pipeline: Check -> Sync Artifacts -> Build Vite -> Git Pull Rebase -> Commit & Push GitHub -> Deploy Cloudflare Workers -> Verify Live Health
 */

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const WORKER_URL = 'https://kids-english-agent.leluongbaonguyen.workers.dev';
const ARGS = new Set(process.argv.slice(2));
const IS_AUTO = ARGS.has('--auto') || ARGS.has('-y') || !process.stdin.isTTY;
const IS_DRY_RUN = ARGS.has('--dry-run');
const SKIP_DEPLOY = ARGS.has('--no-deploy');

const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

const stepResults = [];
const startedAt = Date.now();

function formatVnTime(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function runCapture(cmd) {
  return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function runLive(cmd) {
  execSync(cmd, { stdio: 'inherit' });
}

function askQuestion(promptText) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(promptText, (ans) => {
      rl.close();
      resolve(ans.trim());
    });
  });
}

async function runStep(index, total, title, fn) {
  const t0 = Date.now();
  console.log(`\n${C.cyan}${C.bold}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${C.reset}`);
  console.log(`${C.cyan}${C.bold}[BƯỚC ${index}/${total}] ${title}${C.reset}`);
  console.log(`${C.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${C.reset}`);
  try {
    const detail = await fn();
    const sec = ((Date.now() - t0) / 1000).toFixed(2);
    const status = detail?.skipped ? 'SKIP' : 'PASS';
    stepResults.push({ step: `${index}/${total}`, title, status, sec, note: detail?.note || '' });
    if (status === 'SKIP') {
      console.log(`${C.yellow}⏭  Bỏ qua (${sec}s)${detail?.note ? `: ${detail.note}` : ''}${C.reset}`);
    } else {
      console.log(`${C.green}✅ Hoàn tất (${sec}s)${detail?.note ? ` — ${detail.note}` : ''}${C.reset}`);
    }
    return detail;
  } catch (err) {
    const sec = ((Date.now() - t0) / 1000).toFixed(2);
    stepResults.push({ step: `${index}/${total}`, title, status: 'FAIL', sec, note: err.message });
    console.error(`${C.red}❌ LỖI ở bước ${index}/${total} (${sec}s): ${err.message}${C.reset}`);
    throw err;
  }
}

function printSummary(success, branch, remoteUrl) {
  const totalSec = ((Date.now() - startedAt) / 1000).toFixed(2);
  console.log(`\n${C.magenta}${C.bold}╔══════════════════════════════════════════════════════════════════════╗${C.reset}`);
  console.log(`${C.magenta}${C.bold}║            BÁO CÁO TỔNG KẾT ĐỒNG BỘ 1-CLICK (SIÊU CHI TIẾT)          ║${C.reset}`);
  console.log(`${C.magenta}${C.bold}╚══════════════════════════════════════════════════════════════════════╝${C.reset}`);
  for (const r of stepResults) {
    const badge = r.status === 'PASS'
      ? `${C.green}[PASS]${C.reset}`
      : r.status === 'SKIP'
        ? `${C.yellow}[SKIP]${C.reset}`
        : `${C.red}[FAIL]${C.reset}`;
    console.log(`  ${badge} Bước ${r.step} (${r.sec}s): ${r.title}${r.note ? ` ${C.dim}(${r.note})${C.reset}` : ''}`);
  }
  console.log(`\n  • Thời gian hoàn thành : ${C.bold}${totalSec}s${C.reset} (${formatVnTime()})`);
  console.log(`  • GitHub Branch        : ${C.cyan}${branch}${C.reset} -> ${remoteUrl || 'origin'}`);
  console.log(`  • Production Live URL  : ${C.cyan}${WORKER_URL}${C.reset}`);
  if (IS_DRY_RUN) {
    console.log(`  • Chế độ chạy          : ${C.yellow}DRY-RUN (chỉ kiểm tra, không commit/push/deploy)${C.reset}`);
  }
  console.log(
    success
      ? `\n${C.green}${C.bold}🎉 THÀNH CÔNG 100%! Code GitHub & Production Cloudflare Workers đã đồng bộ hoàn toàn.${C.reset}\n`
      : `\n${C.red}${C.bold}⚠️  QUY TRÌNH DỪNG DO CÓ LỖI. Vui lòng xem chi tiết lỗi ở trên để xử lý.${C.reset}\n`
  );
}

async function main() {
  console.log(`${C.magenta}${C.bold}`);
  console.log('╔══════════════════════════════════════════════════════════════════════╗');
  console.log('║     🚀 KIDS ENGLISH AGENT — 1-CLICK PUSH GITHUB & ĐỒNG BỘ TẤT CẢ     ║');
  console.log('╚══════════════════════════════════════════════════════════════════════╝');
  console.log(`${C.reset}${C.dim}Thời điểm bắt đầu: ${formatVnTime()} | Thư mục: ${process.cwd()}${C.reset}`);

  let branch = 'main';
  let remoteUrl = '';
  let changedFiles = [];
  const TOTAL_STEPS = 8;

  try {
    // BƯỚC 1: Kiểm tra Git & môi trường
    await runStep(1, TOTAL_STEPS, 'Kiểm tra môi trường, nhánh Git & danh sách thay đổi', async () => {
      branch = runCapture('git branch --show-current') || 'main';
      try { remoteUrl = runCapture('git remote get-url origin'); } catch {}
      const statusRaw = runCapture('git status --short');
      changedFiles = statusRaw ? statusRaw.split(/\r?\n/).filter(Boolean) : [];
      console.log(`  • Node.js : ${process.version}`);
      console.log(`  • Nhánh   : ${branch}`);
      console.log(`  • Remote  : ${remoteUrl || '(chưa cấu hình origin)'}`);
      console.log(`  • Thay đổi: ${changedFiles.length} file`);
      if (changedFiles.length > 0) {
        for (const line of changedFiles.slice(0, 15)) {
          console.log(`      ${C.dim}${line}${C.reset}`);
        }
        if (changedFiles.length > 15) {
          console.log(`      ${C.dim}... và ${changedFiles.length - 15} file khác${C.reset}`);
        }
      }
      if (!remoteUrl) {
        throw new Error('Chưa cấu hình Git remote "origin". Hãy chạy: git remote add origin <url>');
      }
      return { note: `${branch} • ${changedFiles.length} thay đổi` };
    });

    // BƯỚC 2: Kiểm tra cú pháp toàn bộ Backend & Worker
    await runStep(2, TOTAL_STEPS, 'Kiểm tra cú pháp Server & Cloudflare Worker (npm run check)', async () => {
      runLive('npm run check');
      return { note: '0 lỗi cú pháp' };
    });

    // BƯỚC 3: Đồng bộ tài liệu artifacts (.docx / .xlsx) nếu có
    await runStep(3, TOTAL_STEPS, 'Đồng bộ tài liệu & dữ liệu học liệu (sync_all_artifacts)', async () => {
      const syncScript = path.resolve('scripts/sync_all_artifacts.js');
      if (!fs.existsSync(syncScript)) {
        return { skipped: true, note: 'Không tìm thấy scripts/sync_all_artifacts.js' };
      }
      if (IS_DRY_RUN) {
        return { skipped: true, note: 'Dry-run mode' };
      }
      runLive('node scripts/sync_all_artifacts.js');
      return { note: 'Đã đồng bộ .docx & .xlsx tới client/public và server/data' };
    });

    // BƯỚC 4: Build Production Frontend (Vite)
    await runStep(4, TOTAL_STEPS, 'Build bản Production Frontend (npm run build)', async () => {
      runLive('npm run build');
      return { note: 'client/dist sẵn sàng' };
    });

    // BƯỚC 5: Cập nhật & đồng bộ từ GitHub trước khi push (tránh xung đột đa máy)
    await runStep(5, TOTAL_STEPS, `Đồng bộ code mới nhất từ GitHub (git pull --rebase --autostash origin ${branch})`, async () => {
      if (IS_DRY_RUN) {
        return { skipped: true, note: 'Dry-run mode' };
      }
      runLive(`git pull --rebase --autostash origin ${branch}`);
      return { note: `Đã đồng bộ nhánh origin/${branch}` };
    });

    // BƯỚC 6: Stage, Commit & Push lên GitHub
    await runStep(6, TOTAL_STEPS, `Lưu thay đổi (Commit) & Push code lên GitHub (origin ${branch})`, async () => {
      if (IS_DRY_RUN) {
        return { skipped: true, note: 'Dry-run mode' };
      }
      runLive('git add -A');
      const stagedRaw = runCapture('git status --porcelain');
      const stagedLines = stagedRaw ? stagedRaw.split(/\r?\n/).filter(Boolean) : [];

      if (stagedLines.length === 0) {
        console.log(`  ${C.yellow}ℹ️ Không có thay đổi mới cần commit. Đang đảm bảo đồng bộ push lên GitHub...${C.reset}`);
        runLive(`git push origin ${branch}`);
        return { note: 'Working tree sạch — đã đồng bộ push' };
      }

      let customMsg = '';
      if (!IS_AUTO) {
        customMsg = await askQuestion(
          `\n${C.yellow}📝 Nhập ghi chú commit (nhấn Enter để tự tạo ghi chú tự động): ${C.reset}`
        );
      }

      const defaultMsg = `sync(all): cập nhật & đồng bộ ${stagedLines.length} file [${formatVnTime()}]`;
      const finalMsg = (customMsg || defaultMsg).replace(/"/g, "'");
      console.log(`  • Commit message: "${finalMsg}"`);

      runLive(`git commit -m "${finalMsg}"`);
      runLive(`git push origin ${branch}`);
      return { note: `Đã commit & push ${stagedLines.length} file lên GitHub` };
    });

    // BƯỚC 7: Deploy & đồng bộ Cloudflare Workers Production
    await runStep(7, TOTAL_STEPS, 'Deploy & đồng bộ Production Cloudflare Workers (wrangler deploy)', async () => {
      if (SKIP_DEPLOY || IS_DRY_RUN) {
        return { skipped: true, note: IS_DRY_RUN ? 'Dry-run mode' : 'Flag --no-deploy' };
      }
      runLive('npx wrangler deploy');
      return { note: `Live tại ${WORKER_URL}` };
    });

    // BƯỚC 8: Kiểm tra sống Production Endpoint
    await runStep(8, TOTAL_STEPS, `Kiểm tra trạng thái sống Production (${WORKER_URL}/health)`, async () => {
      if (SKIP_DEPLOY || IS_DRY_RUN) {
        return { skipped: true, note: 'Bỏ qua do chưa deploy' };
      }
      const t0 = Date.now();
      const res = await fetch(`${WORKER_URL}/health`, {
        headers: { 'Cache-Control': 'no-cache' }
      });
      const ms = Date.now() - t0;
      if (!res.ok) {
        throw new Error(`Production /health trả về HTTP ${res.status}`);
      }
      const data = await res.json().catch(() => ({}));
      console.log(`  • HTTP Status : ${res.status} OK (${ms}ms)`);
      if (data?.version || data?.status) {
        console.log(`  • Trạng thái  : ${data.status || 'healthy'}${data.version ? ` (v${data.version})` : ''}`);
      }
      return { note: `HTTP 200 OK • ${ms}ms` };
    });

    printSummary(true, branch, remoteUrl);
  } catch {
    printSummary(false, branch, remoteUrl);
    process.exit(1);
  }
}

main();
