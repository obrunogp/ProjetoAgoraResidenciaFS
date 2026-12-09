import 'dotenv/config';
import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';
import { createInterface } from 'node:readline/promises';
import pg from 'pg';

const { Pool } = pg;
const scrypt = promisify(scryptCallback);

function readSecret(prompt) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    throw new Error('Execute este comando em um terminal interativo para manter a senha oculta.');
  }

  process.stdout.write(prompt);
  process.stdin.setRawMode(true);
  process.stdin.resume();

  return new Promise((resolve, reject) => {
    let value = '';
    const finish = (error) => {
      process.stdin.off('data', onData);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
      error ? reject(error) : resolve(value);
    };
    const onData = (chunk) => {
      for (const char of chunk.toString('utf8')) {
        if (char === '\u0003') return finish(new Error('Operação cancelada.'));
        if (char === '\r' || char === '\n') return finish();
        if (char === '\u007f' || char === '\b') value = Array.from(value).slice(0, -1).join('');
        else if (char >= ' ') value += char;
      }
    };
    process.stdin.on('data', onData);
  });
}

async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${Buffer.from(derived).toString('hex')}`;
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL não está configurada no arquivo .env.');

  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const email = (await prompt.question('E-mail da conta: ')).trim().toLowerCase();
  prompt.close();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Informe um e-mail válido.');

  const password = await readSecret('Nova senha (mínimo 8 caracteres; entrada oculta): ');
  const confirmation = await readSecret('Digite a nova senha novamente: ');
  if (password.length < 8 || password.length > 200) throw new Error('A senha precisa ter entre 8 e 200 caracteres.');
  if (password !== confirmation) throw new Error('As senhas não coincidem. Nenhuma alteração foi feita.');

  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  try {
    const result = await pool.query(
      `UPDATE agora_users
       SET password_hash = $1, updated_at = now()
       WHERE lower(email) = lower($2) AND is_active = true
       RETURNING id`,
      [await hashPassword(password), email]
    );
    if (!result.rowCount) throw new Error('Não encontrei uma conta ativa com esse e-mail.');
    process.stdout.write('Senha redefinida. Agora entre na Ágora com o e-mail e a nova senha.\n');
  } finally {
    await pool.end();
  }
}

main().catch(error => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
