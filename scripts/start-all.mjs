import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const IS_WIN = process.platform === 'win32';
const NO_OPEN = process.argv.includes('--no-open');
function spawnNpm(args, options = {}) {
  if (IS_WIN) {
    return spawn('cmd.exe', ['/d', '/c', 'npm.cmd', ...args], {
      cwd: ROOT_DIR,
      ...options,
    });
  }
  return spawn('npm', args, {
    cwd: ROOT_DIR,
    ...options,
  });
}

function ensureDependencies(subdir) {
  const targetDir = path.join(ROOT_DIR, subdir);
  const nodeModulesDir = path.join(targetDir, 'node_modules');
  if (fs.existsSync(nodeModulesDir)) {
    return;
  }
  console.log(`[Launcher] Đang cài đặt dependencies cho ${subdir}...`);
  const res = IS_WIN
    ? spawnSync('cmd.exe', ['/d', '/c', 'npm.cmd', 'install'], {
        cwd: targetDir,
        stdio: 'inherit',
      })
    : spawnSync('npm', ['install'], {
        cwd: targetDir,
        stdio: 'inherit',
      });
  if (res.status !== 0) {
    throw new Error(`Cài đặt dependencies cho ${subdir} thất bại.`);
  }
}

function prefixStream(stream, label, colorCode, outStream) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.trim().length > 0) {
        outStream.write(`\x1b[${colorCode}m[${label}]\x1b[0m ${line}\n`);
      }
    }
  });
  stream.on('end', () => {
    if (buffer.trim().length > 0) {
      outStream.write(`\x1b[${colorCode}m[${label}]\x1b[0m ${buffer}\n`);
    }
  });
}

async function waitForUrl(url, timeoutMs = 40000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // Server still booting
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

function openBrowser(url) {
  if (NO_OPEN) return;
  if (IS_WIN) {
    spawn('cmd', ['/c', 'start', '', url], {
      detached: true,
      stdio: 'ignore',
    }).unref();
  } else if (process.platform === 'darwin') {
    spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
  } else {
    spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
  }
}

function killProcessTree(child) {
  if (!child || !child.pid) return;
  if (IS_WIN) {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
    });
  } else {
    try {
      child.kill('SIGTERM');
    } catch {
      // Ignore already-exited process
    }
  }
}

async function main() {
  console.log('==========================================================');
  console.log('   NOVATRUST BANK & CYBERSECURITY LAB — ONE-CLICK LAUNCH');
  console.log('==========================================================');

  ensureDependencies('backend');
  ensureDependencies('frontend');

  const backend = spawnNpm(['--prefix', 'backend', 'run', 'dev'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const frontend = spawnNpm(
    ['--prefix', 'frontend', 'run', 'dev', '--', '--port', '5173'],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );

  prefixStream(backend.stdout, 'BACKEND', '36', process.stdout);
  prefixStream(backend.stderr, 'BACKEND', '31', process.stderr);
  prefixStream(frontend.stdout, 'FRONTEND', '34', process.stdout);
  prefixStream(frontend.stderr, 'FRONTEND', '31', process.stderr);

  let shuttingDown = false;
  const shutdown = (exitCode = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log('\n[Launcher] Đang dừng Backend và Frontend...');
    killProcessTree(frontend);
    killProcessTree(backend);
    process.exit(exitCode);
  };

  process.on('SIGINT', () => shutdown(0));
  process.on('SIGTERM', () => shutdown(0));

  backend.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`[Launcher] Backend đã dừng (code ${code ?? 0}).`);
      shutdown(code ?? 1);
    }
  });

  frontend.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`[Launcher] Frontend đã dừng (code ${code ?? 0}).`);
      shutdown(code ?? 1);
    }
  });

  const [backendReady, frontendReady] = await Promise.all([
    waitForUrl('http://localhost:4000/api/health'),
    waitForUrl('http://localhost:5173/'),
  ]);

  if (!backendReady || !frontendReady) {
    console.error('[Launcher] Khởi động quá thời gian chờ. Vui lòng kiểm tra log phía trên.');
    shutdown(1);
    return;
  }

  console.log('');
  console.log('----------------------------------------------------------');
  console.log('  Website Ngân hàng : http://localhost:5173');
  console.log('  Backend API       : http://localhost:4000/api/health');
  console.log('  Tài khoản Demo    : demo01 .. demo05 / NovaTrust@2026');
  console.log('  Mở Lab bí mật     : Shift + CapsLock (hoặc Esc để đóng)');
  console.log('  Nhấn Ctrl + C để dừng toàn bộ hệ thống.');
  console.log('----------------------------------------------------------');
  console.log('');

  openBrowser('http://localhost:5173');
}

main().catch((err) => {
  console.error('[Launcher] Lỗi:', err.message);
  process.exit(1);
});
