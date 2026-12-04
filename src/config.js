import { loadEnvironment } from './utils/env.js';

const environment = loadEnvironment();

export const TOKEN = environment.TOKEN;
export const CLIENT_ID = environment.CLIENT_ID;
export const DEV_GUILD_ID = environment.DEV_GUILD_ID;
