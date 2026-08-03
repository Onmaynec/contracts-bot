import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packageJson = JSON.parse(
  fs.readFileSync(path.join(rootDirectory, 'package.json'), 'utf8')
);
const errors = [];

for (const script of ['start', 'deploy', 'check', 'test']) {
  if (!packageJson.scripts?.[script]) {
    errors.push(`В package.json отсутствует script: ${script}`);
  }
}

for (const dependency of ['discord.js', 'dotenv', 'node-cron', 'sqlite3']) {
  if (!packageJson.dependencies?.[dependency]) {
    errors.push(`В package.json отсутствует dependency: ${dependency}`);
  }
}

function collectJavaScriptFiles(directory) {
  if (!fs.existsSync(directory)) return [];

  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) return collectJavaScriptFiles(entryPath);
    return entry.isFile() && entry.name.endsWith('.js') ? [entryPath] : [];
  });
}

const files = [
  ...collectJavaScriptFiles(path.join(rootDirectory, 'src')),
  ...collectJavaScriptFiles(path.join(rootDirectory, 'scripts'))
];

const relativeImportPattern = /(?:from\s+|import\s*)['"](\.{1,2}\/[^'"]+)['"]/g;

for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');

  for (const match of source.matchAll(relativeImportPattern)) {
    const importPath = match[1];
    const resolvedPath = path.resolve(path.dirname(file), importPath);
    const candidates = [resolvedPath, `${resolvedPath}.js`, path.join(resolvedPath, 'index.js')];

    if (!candidates.some(candidate => fs.existsSync(candidate))) {
      errors.push(
        `${path.relative(rootDirectory, file)}: не найден импорт ${importPath}`
      );
    }
  }
}

if (files.length === 0) {
  errors.push('Не найдено ни одного JavaScript-файла');
}

if (errors.length > 0) {
  console.error(`❌ Проверка проекта завершилась с ${errors.length} ошибками:`);
  console.error(errors.map((error, index) => `${index + 1}. ${error}`).join('\n'));
  process.exit(1);
}

console.log(`✅ Проверено JavaScript-файлов: ${files.length}`);
console.log('✅ Все относительные импорты существуют');
console.log('✅ package.json содержит обязательные scripts и dependencies');
