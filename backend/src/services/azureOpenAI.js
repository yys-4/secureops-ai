const logger = require('../config/logger');
const { getCredential } = require('../config/azure');

let openAIClient = null;

/**
 * Lazily initialize the Azure OpenAI client.
 * We do this at call-time so missing env vars don't crash startup.
 */
const getClient = async () => {
  if (openAIClient) return openAIClient;

  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION || '2024-02-01';

  if (!endpoint || !deployment) {
    logger.warn('Azure OpenAI not configured — AZURE_OPENAI_ENDPOINT or AZURE_OPENAI_DEPLOYMENT_NAME missing');
    return null;
  }

  // Dynamic import to avoid crash if package not installed yet
  const { AzureOpenAI } = require('@azure/openai');
  openAIClient = new AzureOpenAI({
    endpoint,
    credential: getCredential(),
    apiVersion,
    deployment,
  });

  logger.info('Azure OpenAI client initialized');
  return openAIClient;
};

/**
 * Analyze a security event using Azure OpenAI.
 * @param {object} event - The security event object
 * @returns {Promise<string>} AI analysis text
 */
const analyzeSecurityEvent = async (event) => {
  const client = await getClient();
  if (!client) return 'Azure OpenAI not configured — analysis unavailable.';

  const prompt = `You are a cybersecurity analyst for industrial OT/ICS environments.
Analyze the following security event and provide:
1. Threat assessment (severity rationale)
2. Potential attack vector
3. Recommended immediate actions
4. Relevant regulatory implications (IEC-62443, NIST CSF)

Event:
${JSON.stringify(event, null, 2)}`;

  try {
    const response = await client.chat.completions.create({
      messages: [
        { role: 'system', content: 'You are an expert OT/ICS cybersecurity analyst.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 800,
      temperature: 0.3,
    });

    return response.choices[0]?.message?.content || 'No analysis returned.';
  } catch (err) {
    logger.error(`Azure OpenAI analysis failed: ${err.message}`);
    return `Analysis failed: ${err.message}`;
  }
};

/**
 * Run a compliance assessment for a given framework using AI.
 * @param {string} framework - e.g. 'IEC-62443'
 * @param {object[]} events - Recent security events
 * @returns {Promise<object>} Compliance result with score and findings
 */
const assessCompliance = async (framework, events = []) => {
  const client = await getClient();
  if (!client) return { score: null, findings: [], error: 'Azure OpenAI not configured' };

  const prompt = `You are a compliance auditor for ${framework} in industrial OT environments.
Based on the following recent security events, provide a compliance assessment:
- Overall compliance score (0-100)
- Top 3 findings/gaps
- Priority remediation steps

Events (last 50):
${JSON.stringify(events.slice(0, 50), null, 2)}

Respond in JSON format: { "score": number, "findings": [{ "id": string, "description": string, "severity": string }], "remediation": string[] }`;

  try {
    const response = await client.chat.completions.create({
      messages: [
        { role: 'system', content: `You are a ${framework} compliance expert.` },
        { role: 'user', content: prompt },
      ],
      max_tokens: 1000,
      temperature: 0.2,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content || '{}';
    return JSON.parse(content);
  } catch (err) {
    logger.error(`Azure OpenAI compliance assessment failed: ${err.message}`);
    return { score: null, findings: [], error: err.message };
  }
};

module.exports = { analyzeSecurityEvent, assessCompliance };
