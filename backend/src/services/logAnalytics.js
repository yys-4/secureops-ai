const logger = require('../config/logger');
const { getCredential } = require('../config/azure');

let ingestionClient = null;

/**
 * Lazily initialize the Azure Monitor ingestion client.
 */
const getClient = async () => {
  if (ingestionClient) return ingestionClient;

  const endpoint = process.env.AZURE_LOG_ANALYTICS_DCE_ENDPOINT;
  if (!endpoint) {
    logger.warn('Azure Log Analytics not configured — DCE endpoint missing');
    return null;
  }

  const { LogsIngestionClient } = require('@azure/monitor-ingestion');
  ingestionClient = new LogsIngestionClient(endpoint, getCredential());
  logger.info('Azure Log Analytics ingestion client initialized');
  return ingestionClient;
};

/**
 * Ingest a batch of security events into Azure Log Analytics.
 * @param {object[]} events
 */
const ingestSecurityEvents = async (events) => {
  const client = await getClient();
  if (!client) return;

  const dcrImmutableId = process.env.AZURE_LOG_ANALYTICS_DCR_IMMUTABLE_ID;
  const streamName = process.env.AZURE_LOG_ANALYTICS_STREAM_NAME;

  if (!dcrImmutableId || !streamName) {
    logger.warn('Azure Log Analytics DCR or stream name not configured');
    return;
  }

  try {
    await client.upload(dcrImmutableId, streamName, events);
    logger.debug(`Ingested ${events.length} events to Log Analytics`);
  } catch (err) {
    logger.error(`Log Analytics ingestion failed: ${err.message}`);
  }
};

/**
 * Query Log Analytics workspace (read path via REST, for future use).
 * Placeholder — full implementation in Stage 4.
 */
const queryWorkspace = async (kqlQuery) => {
  logger.debug('Log Analytics query (stub):', kqlQuery);
  return [];
};

module.exports = { ingestSecurityEvents, queryWorkspace };
