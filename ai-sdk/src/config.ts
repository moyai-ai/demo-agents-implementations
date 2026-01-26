// Configuration management
// Bun has built-in .env support - no dotenv needed

export interface Config {
  anthropicApiKey: string;
  otelCollectorUrl: string;
  otelAuthToken: string;
  serviceName: string;
  serviceVersion: string;
}

function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getOptionalEnv(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}

export function loadConfig(): Config {
  return {
    anthropicApiKey: getRequiredEnv('ANTHROPIC_API_KEY'),
    otelCollectorUrl: getOptionalEnv('OTEL_COLLECTOR_URL', 'https://eu-west-1.bridge.moyai.ai:4318'),
    otelAuthToken: getRequiredEnv('OTEL_AUTH_TOKEN'),
    serviceName: getOptionalEnv('SERVICE_NAME', 'ai-sdk-demo-agent'),
    serviceVersion: getOptionalEnv('SERVICE_VERSION', '1.0.0'),
  };
}

// Singleton config instance
let configInstance: Config | null = null;

export function getConfig(): Config {
  if (!configInstance) {
    configInstance = loadConfig();
  }
  return configInstance;
}
