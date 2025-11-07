import 'server-only';
import { WorkflowNode, WorkflowState } from '../types';
import { substituteVariables } from '../variable-substitution';

/**
 * Execute Devin AI Node
 * Supports three actions: create_session, send_message, get_session_details
 */
export async function executeDevinNode(
  node: WorkflowNode,
  state: WorkflowState,
  apiKeys?: { devin?: string }
): Promise<any> {
  const { data } = node;

  try {
    // Get API key from apiKeys parameter or node data
    const apiKey = apiKeys?.devin || data.devinApiKey;
    if (!apiKey) {
      throw new Error('Devin API key not configured. Please add your API key in the node settings.');
    }

    // Get action type
    const action = data.devinAction || 'create_session';

    // Execute based on action
    switch (action) {
      case 'create_session':
        return await createSession(data, state, apiKey);

      case 'send_message':
        return await sendMessage(data, state, apiKey);

      case 'get_session_details':
        return await getSessionDetails(data, state, apiKey);

      default:
        throw new Error(`Unknown Devin action: ${action}`);
    }
  } catch (error) {
    console.error('Devin execution error:', error);
    throw error;
  }
}

/**
 * Create a new Devin session
 */
async function createSession(
  data: any,
  state: WorkflowState,
  apiKey: string
): Promise<any> {
  // Substitute variables in inputs
  const prompt = substituteVariables(data.devinPrompt || '', state);
  const snapshotId = data.devinSnapshotId ? substituteVariables(data.devinSnapshotId, state) : undefined;
  const playbookId = data.devinPlaybookId ? substituteVariables(data.devinPlaybookId, state) : undefined;
  const unlisted = data.devinUnlisted || false;
  const idempotent = data.devinIdempotent || false;

  if (!prompt) {
    throw new Error('Prompt is required to create a Devin session');
  }

  // Build request body (convert camelCase to snake_case for API)
  const requestBody: any = {
    prompt,
  };

  if (snapshotId) {
    requestBody.snapshot_id = snapshotId;
  }

  if (playbookId) {
    requestBody.playbook_id = playbookId;
  }

  if (unlisted !== undefined) {
    requestBody.unlisted = unlisted;
  }

  if (idempotent !== undefined) {
    requestBody.idempotent = idempotent;
  }

  console.log('Creating Devin session:', { prompt, snapshotId, playbookId, unlisted, idempotent });

  // Make API call
  const response = await fetch('https://api.devin.ai/v1/sessions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Devin API error (${response.status}): ${errorText}`);
  }

  const result = await response.json();

  return {
    sessionId: result.id || result.session_id,
    sessionUrl: result.url,
    status: result.status,
    createdAt: result.created_at,
    data: result,
    __variableUpdates: {
      lastOutput: result,
      devinSessionId: result.id || result.session_id,
    },
  };
}

/**
 * Send a message to an existing Devin session
 */
async function sendMessage(
  data: any,
  state: WorkflowState,
  apiKey: string
): Promise<any> {
  // Substitute variables in inputs
  const sessionId = substituteVariables(data.devinSessionId || '', state);
  const message = substituteVariables(data.devinMessage || '', state);

  if (!sessionId) {
    throw new Error('Session ID is required to send a message');
  }

  if (!message) {
    throw new Error('Message is required');
  }

  console.log('Sending message to Devin session:', { sessionId, message: message.substring(0, 100) });

  // Make API call
  const response = await fetch(`https://api.devin.ai/v1/session/${sessionId}/messages`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Devin API error (${response.status}): ${errorText}`);
  }

  const result = await response.json();

  return {
    messageId: result.id || result.message_id,
    sessionId: result.session_id || sessionId,
    status: result.status,
    createdAt: result.created_at,
    data: result,
    __variableUpdates: {
      lastOutput: result,
    },
  };
}

/**
 * Get details of a specific Devin session
 */
async function getSessionDetails(
  data: any,
  state: WorkflowState,
  apiKey: string
): Promise<any> {
  // Substitute variables in inputs
  const sessionId = substituteVariables(data.devinSessionId || '', state);

  if (!sessionId) {
    throw new Error('Session ID is required to get session details');
  }

  console.log('Getting Devin session details:', { sessionId });

  // Make API call
  const response = await fetch(`https://api.devin.ai/v1/session/${sessionId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Devin API error (${response.status}): ${errorText}`);
  }

  const result = await response.json();

  return {
    sessionId: result.id || result.session_id,
    sessionUrl: result.url,
    status: result.status,
    prompt: result.prompt,
    createdAt: result.created_at,
    updatedAt: result.updated_at,
    messages: result.messages,
    data: result,
    __variableUpdates: {
      lastOutput: result,
    },
  };
}
