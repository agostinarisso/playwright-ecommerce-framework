import { existsSync } from 'node:fs';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

function readUrl(name: string, fallback: string): string {
  const value = process.env[name] || fallback;
  if (!URL.canParse(value)) {
    throw new Error(`Environment variable ${name} is not a valid URL: "${value}"`);
  }
  return value;
}

export const env = {
  baseUrl: readUrl('BASE_URL', 'https://automationexercise.com'),
  isCI: Boolean(process.env.CI),
  blobName: process.env.BLOB_NAME || 'local',
};
