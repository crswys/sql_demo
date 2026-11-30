import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const IS_WIN = process.platform === 'win32';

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

function findCloudflared() {
  if (!IS_WIN) return 'cloudflared';
  const candidates = [
    'cloudflared',
    'C:\\Program Files (x86)\\cloudflared\\cloudflared.exe',
    'C:\\Program Files\\cloudflared\\cloudflared.exe',
    path.join(
      process.env.LOCALAPPDATA ?? '',
      'Microsoft\\WinGet\\Links\\cloudflared.exe'
    ),
  ];
  for (const c of candidates) {
    if (c === 'cloudflared') {
      const check = spawnSync('where', ['cloudflared'], { stdio: 'ignore' });
      if (check.status === 0) return 'cloudflared';
    } else if (c && fs.existsSync(c)) {
      return c;
    }
  }
  return null;
}

function findSsh() {
  if (!IS_WIN) return 'ssh';
  const winOpenSsh = 'C:\\Windows\\System32\\OpenSSH\\ssh.exe';
  if (fs.existsSync(winOpenSsh)) return winOpenSsh;
  const check = spawnSync('where', ['ssh'], { stdio: 'ignore' });
  return check.status === 0 ? 'ssh' : null;
}

function readSavedVercelUrl() {
  const savedFile = path.join(ROOT_DIR, 'frontend', '.vercel', 'public-url.txt');
  if (fs.existsSync(savedFile)) {
    const raw = fs.readFileSync(savedFile, 'utf-8').trim();
    if (raw) return raw.replace(/\/+$/, '');
  }
  return null;
}

function printShareBanner(tunnelUrl, vercelUrl) {
  console.log('');
  console.log('==================================================================');
  console.log('  SERVER ĐÃ PUBLIC THÀNH CÔNG!');
  console.log('==================================================================');
  if (vercelUrl) {
    const shareUrl = `${vercelUrl}/?api=${tunnelUrl}`;
    console.log('  👉 LINK CHÍNH THỨC GỬI CHO BẠN BÈ:');
    console.log(`     ${shareUrl}`);
    console.log('');
    console.log('  👉 HOẶC LINK DỰ PHÒNG:');
    console.log(`     ${tunnelUrl}`);
  } else {
    console.log('  👉 LINK GỬI CHO BẠN BÈ:');
    console.log(`     ${tunnelUrl}`);
  }
  console.log('------------------------------------------------------------------');
  console.log('  Lưu ý: Bạn bè chỉ cần bấm vào link trên là truy cập được ngay!');
  console.log('  Nhấn Ctrl + C để tắt server khi dùng xong.');
  console.log('==================================================================');
  console.log('');
}

async function waitForTunnelReachable(tunnelUrl, maxAttempts = 20) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(`${tunnelUrl}/api/health`);
      if (res.ok) return true;
    } catch {
      // Wait for tunnel DNS/edge propagation
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

function ensureBackendDeps() {
  const backendModules = path.join(ROOT_DIR, 'backend', 'node_modules');
  if (fs.existsSync(backendModules)) return;
  console.log('[Public] Đang cài đặt dependencies cho backend...');
  const res = IS_WIN
    ? spawnSync('cmd.exe', ['/d', '/c', 'npm.cmd', 'install'], {
        cwd: path.join(ROOT_DIR, 'backend'),
        stdio: 'inherit',
      })
    : spawnSync('npm', ['install'], {
        cwd: path.join(ROOT_DIR, 'backend'),
        stdio: 'inherit',
      });
  if (res.status !== 0) {
    throw new Error('Cài đặt dependencies cho backend thất bại.');
  }
}

async function waitForHealth(url, timeoutMs = 40000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // Backend still starting
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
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
      // Ignore already exited
    }
  }
}

function startCloudflareTunnel(cloudflaredBin, onReadyUrl, onUnexpectedClose) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      cloudflaredBin,
      ['tunnel', '--url', 'http://localhost:4000', '--no-autoupdate'],
      {
        cwd: ROOT_DIR,
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    );

    let established = false;
    let lastErrorLine = '';

    const handleChunk = (chunk) => {
      const raw = chunk.toString();
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (
          trimmed &&
          /(failed|error|429|ERR)/i.test(trimmed) &&
          !trimmed.includes('ICMP')
        ) {
          lastErrorLine = trimmed;
        }
      }
      const match = raw.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
      if (match && !established) {
        established = true;
        onReadyUrl(match[0]);
        resolve(child);
      }
    };

    child.stdout.on('data', handleChunk);
    child.stderr.on('data', handleChunk);
    child.on('error', (err) => {
      if (!established) reject(new Error(err.message));
      else onUnexpectedClose(1);
    });
    child.on('exit', (code) => {
      if (!established) {
        reject(new Error(lastErrorLine || `cloudflared exited with code ${code ?? 1}`));
      } else {
        onUnexpectedClose(code ?? 0);
      }
    });
  });
}

function startSshTunnel(sshBin, onReadyUrl, onUnexpectedClose) {
  return new Promise((resolve, reject) => {
    const nullHosts = IS_WIN ? 'NUL' : '/dev/null';
    const child = spawn(
      sshBin,
      [
        '-o', 'StrictHostKeyChecking=no',
        '-o', `UserKnownHostsFile=${nullHosts}`,
        '-o', 'PubkeyAuthentication=no',
        '-o', 'ServerAliveInterval=30',
        '-o', 'ExitOnForwardFailure=yes',
        '-R', '80:127.0.0.1:4000',
        'nokey@localhost.run',
        '--', '--output=json',
      ],
      {
        cwd: ROOT_DIR,
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    );

    let established = false;
    let stdoutBuf = '';
    let lastErrorLine = '';

    child.stdout.on('data', (chunk) => {
      stdoutBuf += chunk.toString();
      const lines = stdoutBuf.split(/\r?\n/);
      stdoutBuf = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const evt = JSON.parse(trimmed);
          const addr = evt?.data?.address;
          if (typeof addr === 'string' && addr.includes('.lhr.life') && !established) {
            established = true;
            onReadyUrl(`https://${addr}`);
            resolve(child);
            return;
          }
        } catch {
          // Fallback regex if non-JSON line carries the lhr.life URL
          const m = trimmed.match(/https:\/\/[a-z0-9.-]+\.lhr\.life/i);
          if (m && !established) {
            established = true;
            onReadyUrl(m[0]);
            resolve(child);
            return;
          }
        }
      }
    });

    child.stderr.on('data', (chunk) => {
      const raw = chunk.toString();
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (trimmed && /(error|denied|failed|refused|timeout)/i.test(trimmed)) {
          lastErrorLine = trimmed;
        }
      }
    });

    child.on('error', (err) => {
      if (!established) reject(new Error(err.message));
      else onUnexpectedClose(1);
    });

    child.on('exit', (code) => {
      if (!established) {
        reject(new Error(lastErrorLine || `ssh tunnel exited with code ${code ?? 1}`));
      } else {
        onUnexpectedClose(code ?? 0);
      }
    });
  });
}

async function main() {
  console.log('==================================================================');
  console.log('   NOVATRUST BANK — PUBLIC BACKEND SERVER + HTTPS TUNNEL');
  console.log('==================================================================');

  const cloudflaredBin = findCloudflared();
  const sshBin = findSsh();
  if (!cloudflaredBin && !sshBin) {
    console.error(
      '[LỖI] Không tìm thấy cloudflared hoặc OpenSSH (ssh) để mở HTTPS Tunnel.'
    );
    process.exit(1);
  }

  ensureBackendDeps();

  const backend = spawnNpm(['--prefix', 'backend', 'run', 'dev'], {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      PUBLIC_TUNNEL: 'true',
    },
  });

  backend.stdout.on('data', (chunk) => {
    const text = chunk.toString().trim();
    if (text) console.log(`\x1b[36m[BACKEND]\x1b[0m ${text}`);
  });
  backend.stderr.on('data', (chunk) => {
    const text = chunk.toString().trim();
    if (text) console.error(`\x1b[31m[BACKEND]\x1b[0m ${text}`);
  });

  let activeTunnel = null;
  let shuttingDown = false;

  const shutdown = (code = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log('\n[Public] Đang tắt HTTPS Tunnel và Backend...');
    killProcessTree(activeTunnel);
    killProcessTree(backend);
    process.exit(code);
  };

  process.on('SIGINT', () => shutdown(0));
  process.on('SIGTERM', () => shutdown(0));

  backend.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`[Public] Backend đã dừng (code ${code ?? 0}).`);
      shutdown(code ?? 1);
    }
  });

  const healthy = await waitForHealth('http://localhost:4000/api/health');
  if (!healthy) {
    console.error('[Public] Backend không phản hồi sau 40 giây.');
    shutdown(1);
    return;
  }

  console.log('[Public] Backend đã sẵn sàng ở cổng 4000. Đang mở HTTPS Tunnel...');

  const vercelUrl = readSavedVercelUrl();
  const onReadyUrl = (url) => {
    void (async () => {
      console.log(
        `[Public] Đã cấp HTTPS Tunnel (${url}), đang kiểm tra kết nối...`
      );
      await waitForTunnelReachable(url);
      if (!shuttingDown) {
        printShareBanner(url, vercelUrl);
      }
    })();
  };
  const onUnexpectedClose = (code) => {
    if (!shuttingDown) {
      console.error(`[Public] HTTPS Tunnel đã đóng (code ${code}).`);
      shutdown(code || 1);
    }
  };

  if (cloudflaredBin) {
    try {
      activeTunnel = await startCloudflareTunnel(
        cloudflaredBin,
        onReadyUrl,
        onUnexpectedClose
      );
      return;
    } catch (err) {
      if (shuttingDown) return;
      console.warn(`[Public] Cloudflare Quick Tunnel không khả dụng (${err.message}).`);
      if (!sshBin) {
        console.error('[Public] Không có SSH fallback khả dụng.');
        shutdown(1);
        return;
      }
      console.log('[Public] Tự động chuyển sang SSH HTTPS Tunnel (localhost.run)...');
    }
  }

  if (sshBin && !shuttingDown) {
    try {
      activeTunnel = await startSshTunnel(sshBin, onReadyUrl, onUnexpectedClose);
    } catch (err) {
      if (!shuttingDown) {
        console.error(`[Public] Mở SSH HTTPS Tunnel thất bại: ${err.message}`);
        shutdown(1);
      }
    }
  }
}

main().catch((err) => {
  console.error('[Public] Lỗi:', err.message);
  process.exit(1);
});
