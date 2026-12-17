import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function run(cmd, cwd = process.cwd()) {
  execSync(cmd, { stdio: 'inherit', cwd });
}

const repoRoot = process.cwd();
const remoteUrl = execSync('git remote get-url origin', { cwd: repoRoot }).toString().trim();

console.log('1. Compilando versión de producción...');
run('npm run build', repoRoot);

const distDir = path.join(repoRoot, 'dist');
if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('No se encontró dist/index.html');
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kino-gh-pages-'));
console.log(`2. Publicando dist/ en rama gh-pages de ${remoteUrl}...`);

try {
  fs.cpSync(distDir, tmpDir, { recursive: true });
  run('git init -b gh-pages', tmpDir);
  run('git config user.name "ciBermonk"', tmpDir);
  run('git config user.email "mauriciovelazquez@espacio3i.com"', tmpDir);
  run('git add -A', tmpDir);
  run('git commit -m "chore(deploy): publish production build to gh-pages"', tmpDir);
  run(`GIT_TERMINAL_PROMPT=0 git push -f "${remoteUrl}" gh-pages:gh-pages`, tmpDir);
  console.log('3. Rama gh-pages actualizada correctamente.');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
