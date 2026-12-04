import { spawn } from 'node:child_process';
import process from 'node:process';

const windows = process.platform === 'win32';
const commands = [
  { name: 'API', command: windows ? 'npm.cmd' : 'npm', args: ['--prefix', 'api', 'run', 'start:dev'] },
  { name: 'WEB', command: windows ? 'pnpm.cmd' : 'pnpm', args: ['--dir', 'web', 'dev'] },
];

const children = [];
let stopping = false;

function stop(exitCode) {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM');
  }
}

process.on('SIGINT', () => stop(130));
process.on('SIGTERM', () => stop(143));

for (const { name, command, args } of commands) {
  const child = spawn(command, args, { stdio: 'inherit', shell: windows });
  children.push(child);
  child.on('error', (error) => {
    console.error(`[${name}] Não foi possível iniciar: ${error.message}`);
    stop(1);
  });
  child.on('exit', (code, signal) => {
    if (stopping) return;
    console.error(`[${name}] encerrou (código: ${code ?? 'indisponível'}, sinal: ${signal ?? 'nenhum'}). Encerrando os demais processos.`);
    stop(code ?? 1);
  });
}
