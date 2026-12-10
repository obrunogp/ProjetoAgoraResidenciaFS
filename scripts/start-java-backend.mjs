import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const buildOnly = process.argv.includes('--build-only');
const windows = process.platform === 'win32';

function javaVersion(home) {
  const result = spawnSync(path.join(home, 'bin', windows ? 'java.exe' : 'java'), ['-version'], { encoding: 'utf8' });
  const output = `${result.stdout || ''}\n${result.stderr || ''}`;
  const match = output.match(/version\s+"(?:1\.)?(\d+)/i);
  return result.status === 0 && match ? Number(match[1]) : 0;
}

function javaHome() {
  const candidates = [];
  if (process.env.JAVA_HOME && existsSync(path.join(process.env.JAVA_HOME, 'bin', windows ? 'java.exe' : 'java'))) candidates.push(process.env.JAVA_HOME);
  const roots = [process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Java'), '/usr/lib/jvm', '/Library/Java/JavaVirtualMachines'].filter(Boolean);
  for (const root of roots) {
    if (!existsSync(root)) continue;
    const entries = readdirSync(root, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => path.join(root, entry.name));
    candidates.push(...entries);
  }
  return candidates.filter((candidate, index) => candidates.indexOf(candidate) === index)
    .map(home => ({ home, version: javaVersion(home) }))
    .filter(candidate => candidate.version >= 21)
    .sort((a, b) => b.version - a.version)[0]?.home || null;
}

function mavenCommand() {
  for (const root of [process.env.MAVEN_HOME, process.env.M2_HOME, ...(windows ? ['C:\\maven\\apache-maven-3.10.0'] : [])].filter(Boolean)) {
    const command = path.join(root, 'bin', windows ? 'mvn.cmd' : 'mvn');
    if (existsSync(command)) return command;
  }
  return windows ? 'mvn.cmd' : 'mvn';
}

const home = javaHome();
if (!home) {
  console.error('Não encontrei um JDK Java instalado. Instale o Java 21 ou superior e tente novamente.');
  process.exit(1);
}

const environment = { NODE_ENV: 'development', ...process.env, JAVA_HOME: home, PATH: `${path.join(home, 'bin')}${path.delimiter}${process.env.PATH || ''}` };
const args = buildOnly ? ['-DskipTests', 'package'] : 'spring-boot:run'.split(' ');
const child = spawn(mavenCommand(), args, { stdio: 'inherit', env: environment, shell: windows });
child.on('error', error => {
  console.error(`Não foi possível iniciar o Maven: ${error.message}. Instale o Maven 3.6.3 ou superior ou configure MAVEN_HOME.`);
  process.exitCode = 1;
});
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exitCode = code ?? 1;
});
