import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(process.env.LOCALAPPDATA || root, 'ProjetoAgora', 'data', 'postgres');

function postgresCommand(command) {
  const roots = [process.env.PG_BIN, ...(process.env.ProgramFiles ? [path.join(process.env.ProgramFiles, 'PostgreSQL')] : [])].filter(Boolean);
  for (const root of roots) {
    if (existsSync(path.join(root, `${command}.exe`))) return path.join(root, `${command}.exe`);
    if (!existsSync(root)) continue;
    const versions = readdirSync(root, { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .map(entry => path.join(root, entry.name, 'bin'))
      .reverse();
    for (const bin of versions) if (existsSync(path.join(bin, `${command}.exe`))) return path.join(bin, `${command}.exe`);
  }
  return command;
}

if (!existsSync(path.join(dataDir, 'PG_VERSION'))) process.exit(0);
const status = spawnSync(postgresCommand('pg_ctl'), ['-D', dataDir, 'status'], { encoding: 'utf8' });
if (status.status === 0) process.exit(0);
if (status.error?.code === 'ENOENT') throw new Error('Não encontrei pg_ctl. Instale o PostgreSQL ou defina PG_BIN para a pasta bin da instalação.');
const start = spawnSync(postgresCommand('pg_ctl'), ['-D', dataDir, '-l', path.join(dataDir, 'server.log'), '-o', '-h 127.0.0.1 -p 5434', 'start'], { encoding: 'utf8', stdio: 'ignore' });
if (start.status !== 0) {
  process.stderr.write(start.stderr || start.stdout || 'Não foi possível iniciar o PostgreSQL local.\n');
  process.exit(start.status || 1);
}
console.log('Banco local da Ágora iniciado na porta 5434.');
