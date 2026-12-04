import { REST, Routes } from 'discord.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { loadEnvironment } from './utils/env.js';

const { TOKEN, CLIENT_ID, DEV_GUILD_ID } = loadEnvironment({
  requireClientId: true
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const commandsDirectory = path.join(__dirname, 'commands');
const commandFiles = fs
  .readdirSync(commandsDirectory)
  .filter(file => file.endsWith('.js'))
  .sort((first, second) => first.localeCompare(second));

const commands = [];

for (const file of commandFiles) {
  const commandModule = await import(`./commands/${file}`);
  const command = commandModule.default;

  if (!command?.data?.toJSON || typeof command.execute !== 'function') {
    throw new Error(
      `Команда src/commands/${file} должна экспортировать data и execute.`
    );
  }

  commands.push(command.data.toJSON());
}

const rest = new REST({ version: '10' }).setToken(TOKEN);
const route = DEV_GUILD_ID
  ? Routes.applicationGuildCommands(CLIENT_ID, DEV_GUILD_ID)
  : Routes.applicationCommands(CLIENT_ID);
const scope = DEV_GUILD_ID ? `сервер ${DEV_GUILD_ID}` : 'все серверы';

try {
  console.log(`🚀 Регистрация ${commands.length} команд: ${scope}...`);
  await rest.put(route, { body: commands });
  console.log(`✅ Зарегистрировано команд: ${commands.length}`);
} catch (error) {
  console.error('❌ Не удалось зарегистрировать команды:', error);
  process.exitCode = 1;
}
