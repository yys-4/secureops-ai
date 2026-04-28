const { DefaultAzureCredential } = require('@azure/identity');
const { SecretClient } = require('@azure/keyvault-secrets');
const { AzureOpenAI } = require('@azure/openai');
const { LogsIngestionClient } = require('@azure/monitor-ingestion');
const logger = require('./logger');

// Lazy-initialized clients
let secretClientInstance = null;
let openAIClientInstance = null;
let logsClientInstance = null;
let credentialInstance = null;

const getCredential = () => {
  if (!credentialInstance) {
    credentialInstance = new DefaultAzureCredential();
  }
  return credentialInstance;
};

const getSecretClient = () => {
  if (!secretClientInstance) {
    const keyVaultUrl = process.env.AZURE_KEYVAULT_URL;
    if (!keyVaultUrl) {
      logger.warn('AZURE_KEYVAULT_URL is not defined in environment variables.');
    } else {
      secretClientInstance = new SecretClient(keyVaultUrl, getCredential());
    }
  }
  return secretClientInstance;
};

const getOpenAIClient = () => {
  if (!openAIClientInstance) {
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    if (!endpoint) {
      logger.warn('AZURE_OPENAI_ENDPOINT is not defined in environment variables.');
    } else {
      openAIClientInstance = new AzureOpenAI({ 
        endpoint, 
        credential: getCredential() 
      });
    }
  }
  return openAIClientInstance;
};

const getLogsIngestionClient = () => {
  if (!logsClientInstance) {
    const endpoint = process.env.AZURE_DCE_URI;
    if (!endpoint) {
      logger.warn('AZURE_DCE_URI is not defined in environment variables.');
    } else {
      logsClientInstance = new LogsIngestionClient(endpoint, getCredential());
    }
  }
  return logsClientInstance;
};

const testConnections = async () => {
  const status = {
    keyVault: 'unconfigured',
    openAI: 'unconfigured',
    logAnalytics: 'unconfigured',
    overall: 'degraded'
  };

  try {
    const secretClient = getSecretClient();
    if (secretClient) {
      // Just check if the client can list properties of secrets (even if 0 secrets)
      // Taking 1 just to verify connection
      for await (const secretProperties of secretClient.listPropertiesOfSecrets()) {
        break; 
      }
      status.keyVault = 'connected';
      logger.info('✅ Azure KeyVault connection successful');
    }
  } catch (err) {
    status.keyVault = 'failed';
    logger.error('❌ Azure KeyVault connection failed:', err.message);
  }

  try {
    const openAIClient = getOpenAIClient();
    if (openAIClient) {
      // For OpenAI, it's a bit harder to do a pure ping without usage. 
      // Just ensuring the client exists is a soft check. Real check would make a request.
      status.openAI = 'connected (soft check)';
      logger.info('✅ Azure OpenAI client configured');
    }
  } catch (err) {
    status.openAI = 'failed';
    logger.error('❌ Azure OpenAI connection failed:', err.message);
  }

  try {
    const logsClient = getLogsIngestionClient();
    if (logsClient) {
      status.logAnalytics = 'connected (soft check)';
      logger.info('✅ Azure Logs Ingestion client configured');
    }
  } catch (err) {
    status.logAnalytics = 'failed';
    logger.error('❌ Azure Logs Ingestion connection failed:', err.message);
  }

  const allConnected = 
    status.keyVault.startsWith('connected') && 
    status.openAI.startsWith('connected') && 
    status.logAnalytics.startsWith('connected');

  if (allConnected) {
    status.overall = 'connected';
  } else if (
    status.keyVault === 'unconfigured' && 
    status.openAI === 'unconfigured' && 
    status.logAnalytics === 'unconfigured'
  ) {
    status.overall = 'unconfigured';
  }

  return status;
};

module.exports = {
  getSecretClient,
  getOpenAIClient,
  getLogsIngestionClient,
  testConnections,
};
