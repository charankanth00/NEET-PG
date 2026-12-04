import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const appDir = resolve(root, 'frontend');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';
const pythonCmd = process.env.PYTHON || 'python';

if (!existsSync(resolve(appDir, 'node_modules'))) {
  console.log('Installing frontend dependencies in frontend/...');
  const install = spawnSync(npmCmd, ['--prefix', 'frontend', 'install'], {
    cwd: root,
    stdio: 'inherit',
    shell: isWin,
  });
  if (install.status !== 0) {
    process.exit(install.status ?? 1);
  }
}

console.log('Seeding database...');
const seed = spawnSync(pythonCmd, ['-m', 'database.seed'], {
  cwd: root,
  stdio: 'inherit',
});
if (seed.status !== 0) {
  process.exit(seed.status ?? 1);
}

console.log('Starting backend API (http://127.0.0.1:8765) and frontend (http://127.0.0.1:5174)...');

const backend = spawn(pythonCmd, ['-m', 'backend.api.server'], {
  cwd: root,
  stdio: 'inherit',
});

const frontend = spawn(npmCmd, ['--prefix', 'frontend', 'run', 'dev', '--', '--port', '5174', '--strictPort'], {
  cwd: root,
  stdio: 'inherit',
  shell: isWin,
});

function shutdown(code = 0) {
  if (!backend.killed) backend.kill();
  if (!frontend.killed) frontend.kill();
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

backend.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`Backend exited with code ${code}`);
    shutdown(code);
  }
});

frontend.on('exit', (code) => {
  shutdown(code ?? 0);
});
