import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const storageDir = path.join(process.env.LOCALAPPDATA || root, 'ProjetoAgora', 'data');
const dataDir = path.join(storageDir, 'postgres');
const envFile = path.join(root, '.env');
const initPasswordFile = path.join(storageDir, '.init-password');
const dbUser = 'agora';
const dbName = 'agora';
const dbPort = '5434';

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

function run(command, args, options = {}) {
  const executable = postgresCommand(command);
  console.log(`Executando ${command}...`);
  const result = spawnSync(executable, args, { encoding: 'utf8', ...options });
  if (result.status !== 0) {
    if (result.error?.code === 'ENOENT') throw new Error(`Não encontrei ${command}. Instale o PostgreSQL ou defina PG_BIN para a pasta bin da instalação.`);
    throw new Error(result.stderr || result.stdout || `${command} falhou.`);
  }
  return (result.stdout || '').trim();
}

mkdirSync(storageDir, { recursive: true });
let dbPassword;
let sessionSecret;

if (existsSync(envFile)) {
  const existingEnv = readFileSync(envFile, 'utf8');
  const dbUrl = existingEnv.match(/^DATABASE_URL=(.*)$/m)?.[1]?.trim();
  const secret = existingEnv.match(/^SESSION_SECRET=(.*)$/m)?.[1]?.trim();
  if (!dbUrl || !secret) throw new Error('O .env já existe. Preencha DATABASE_URL e SESSION_SECRET antes de configurar o banco.');
  if (!dbUrl.includes(':5434/')) throw new Error('O .env já aponta para outro banco. O setup local foi interrompido para preservar essa configuração.');
  const parsed = new URL(dbUrl);
  dbPassword = decodeURIComponent(parsed.password);
  sessionSecret = secret;
} else {
  dbPassword = randomBytes(32).toString('hex');
  sessionSecret = randomBytes(48).toString('hex');
  const url = `postgresql://${dbUser}:${dbPassword}@127.0.0.1:${dbPort}/${dbName}`;
  writeFileSync(envFile, `DATABASE_URL=${url}\nSESSION_SECRET=${sessionSecret}\nPORT=3000\n`, { mode: 0o600 });
  chmodSync(envFile, 0o600);
}

if (!existsSync(path.join(dataDir, 'PG_VERSION'))) {
  if (existsSync(dataDir) && readdirSync(dataDir).length > 0) {
    throw new Error('A pasta de dados existe, mas não contém uma instância PostgreSQL válida.');
  }
  mkdirSync(dataDir, { recursive: true });
  rmSync(initPasswordFile, { force: true });
  writeFileSync(initPasswordFile, `${dbPassword}\n`, { mode: 0o600 });
  chmodSync(initPasswordFile, 0o600);
  try {
    run('initdb', ['-D', dataDir, '--username', dbUser, '--auth-local=scram-sha-256', '--auth-host=scram-sha-256', `--pwfile=${initPasswordFile}`, '--encoding=UTF8', '--no-locale']);
  } finally {
    rmSync(initPasswordFile, { force: true });
  }
}

const connectionEnv = { ...process.env, PGPASSWORD: dbPassword };
const serverStatus = spawnSync(postgresCommand('pg_ctl'), ['-D', dataDir, 'status'], { encoding: 'utf8' });
if (serverStatus.status !== 0) {
  console.log('Iniciando o PostgreSQL local...');
  const serverReachable = spawnSync('psql', ['-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', 'postgres', '-Atqc', 'SELECT 1'], { encoding: 'utf8', env: connectionEnv });
  if (serverReachable.status !== 0) run('pg_ctl', ['-D', dataDir, '-l', path.join(dataDir, 'server.log'), '-o', `-h 127.0.0.1 -p ${dbPort}`, 'start'], { stdio: 'ignore' });
}
const hasDatabase = run('psql', ['-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', 'postgres', '-Atqc', `SELECT 1 FROM pg_database WHERE datname = '${dbName}'`], { env: connectionEnv }) === '1';
if (!hasDatabase) run('createdb', ['-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, dbName], { env: connectionEnv });

const tables = run('psql', ['-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-Atqc', "SELECT (CASE WHEN to_regclass('public.enem_questions') IS NULL THEN '0' ELSE '1' END) || (CASE WHEN to_regclass('public.agora_subject_tracks') IS NULL THEN '0' ELSE '1' END)"], { env: connectionEnv });
if (!tables.startsWith('1')) run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '001-enem-questoes.sql')], { env: connectionEnv });
if (!tables.endsWith('1')) run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '002-agora-conteudos-usuarios.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '003-filosofia-mito-logos.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '004-biologia-modulos.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '005-biologia-origem-da-vida.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '006-biologia-redi-pasteur.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '007-biologia-origem-miller-urey.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '008-biologia-origem-da-vida-fases.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '009-biologia-fases-demais-tarefas.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '010-biologia-origem-protocelulas-e-primeiras-evidencias.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '011-resumo-revisao-origem-da-vida.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '012-matematica-unidade-inicial.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '013-desafio-diario.sql')], { env: connectionEnv });
run('psql', ['-q', '-h', '127.0.0.1', '-p', dbPort, '-U', dbUser, '-d', dbName, '-v', 'ON_ERROR_STOP=1', '-f', path.join(root, 'db', '014-sessoes-e-limite-login.sql')], { env: connectionEnv });

console.log(`Banco PostgreSQL local configurado na porta ${dbPort} e arquivos da Ágora importados.`);
