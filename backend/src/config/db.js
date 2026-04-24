import knex from 'knex';
import knexConfig from '../../knexfile.js';
import { env } from './env.js';

const activeConfig = knexConfig[env.nodeEnv] || knexConfig.development;

export const db = knex(activeConfig);
