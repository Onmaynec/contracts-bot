import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { loadEnvironment } from './utils/env.js';

const MINIMUM_NODE_MAJOR = 20;
const isDeploy = process.argv.includes('--deploy');
const currentNodeMajor = Number.parseInt(process.versions.node.split('.')[0], 10);

if (!Number.isInteger(currentNodeMajor) || currentNodeMajor < MINIMUM_NODE_MAJOR) {
  throw new Error(
    `Требуется Node.js ${MINIMUM_NODE_MAJOR}+; установлена версия ${process.versions.node}.`
  );
}

loadEnvironment({ requireClientId: isDeploy });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const requiredDirectories = ['commands', 'events', 'services', 'database', 'utils'];

for (const directory of requiredDirectories) {
  const directoryPath = path.join(__dirname, directory);

  if (!fs.existsSync(directoryPath) || !fs.statSync(directoryPath).isDirectory()) {
    throw new Error(`Не найдена обязательная директория: src/${directory}`);
  }
}

fs.accessSync(process.cwd(), fs.constants.R_OK | fs.constants.W_OK);

console.log(
  `✅ Preflight завершён: Node.js ${process.versions.node}, режим ${isDeploy ? 'deploy' : 'start'}`
);
