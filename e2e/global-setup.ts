// Runs once before the E2E suite: brings the test database up to date and reseeds it,
// so every run starts from the same demo data.
import { execSync } from 'node:child_process';
import path from 'node:path';

export default function globalSetup() {
  const serverDir = path.join(__dirname, '..', 'server');
  const run = (command: string) => execSync(command, { cwd: serverDir, stdio: 'inherit' });

  run('npx dotenv -e .env.test -- prisma migrate deploy');
  run('npx dotenv -e .env.test -- prisma db seed');
}
