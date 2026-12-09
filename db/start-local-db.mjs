import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(root, '.agora-data', 'postgres');

if (!existsSync(path.join(dataDir, 'PG_VERSION'))) process.exit(0);
const status = spawnSync('pg_ctl', ['-D', dataDir, 'status'], { encoding: 'utf8' });
if (status.status === 0) process.exit(0);
const start = spawnSync('pg_ctl', ['-D', dataDir, '-l', path.join(dataDir, 'server.log'), '-o', '-h 127.0.0.1 -p 5434', 'start'], { encoding: 'utf8' });
if (start.status !== 0) {
  process.stderr.write(start.stderr || start.stdout || 'Não foi possível iniciar o PostgreSQL local.\n');
  process.exit(start.status || 1);
}
console.log('Banco local da Ágora iniciado na porta 5433.');
