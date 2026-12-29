import { spawnSync } from 'node:child_process';
import { existsSync, renameSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const apiDirectory = resolve('src/app/api');
const disabledApiDirectory = resolve('src/app/_api-disabled');

if (!existsSync(apiDirectory)) {
  throw new Error(`No se encontró la carpeta de API: ${apiDirectory}`);
}
if (existsSync(disabledApiDirectory)) {
  throw new Error(`Ya existe la carpeta temporal: ${disabledApiDirectory}`);
}

rmSync(resolve('.next'), { recursive: true, force: true });
renameSync(apiDirectory, disabledApiDirectory);

let buildResult;
try {
  buildResult = spawnSync(process.execPath, [resolve('node_modules/next/dist/bin/next'), 'build'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      GITHUB_PAGES: 'true',
      NEXT_PUBLIC_BASE_PATH: '/quantpitch',
      NEXT_PUBLIC_STATIC_EXPORT: 'true',
    },
  });
} finally {
  renameSync(disabledApiDirectory, apiDirectory);
}

if (buildResult.error) throw buildResult.error;
process.exitCode = buildResult.status ?? 1;
