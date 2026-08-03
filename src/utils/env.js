import 'dotenv/config';

function readValue(name) {
  const value = process.env[name];
  return typeof value === 'string' ? value.trim() : '';
}

export function loadEnvironment({ requireClientId = false } = {}) {
  const TOKEN = readValue('TOKEN');
  const CLIENT_ID = readValue('CLIENT_ID');
  const DEV_GUILD_ID = readValue('DEV_GUILD_ID');

  const missing = [];

  if (!TOKEN) missing.push('TOKEN');
  if (requireClientId && !CLIENT_ID) missing.push('CLIENT_ID');

  if (missing.length > 0) {
    throw new Error(
      `Не заданы обязательные переменные окружения: ${missing.join(', ')}. ` +
      'Создайте .env на основе .env.example.'
    );
  }

  return Object.freeze({
    TOKEN,
    CLIENT_ID,
    DEV_GUILD_ID
  });
}
