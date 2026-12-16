import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeGoogleChatEvent, googleChatResponse } from '../functions/api/google-chat/events.js';

test('Google Workspace add-on message payload is recognized as a Chat message', () => {
  const normalized = normalizeGoogleChatEvent({
    commonEventObject: { hostApp: 'CHAT' },
    chat: {
      space: { name: 'spaces/DM123', spaceType: 'DIRECT_MESSAGE' },
      messagePayload: {
        space: { name: 'spaces/DM123', spaceType: 'DIRECT_MESSAGE' },
        message: { text: 'ciao Jarvis', argumentText: 'ciao Jarvis', sender: { type: 'HUMAN' }, thread: { name: 'spaces/DM123/threads/T1' } }
      }
    }
  });
  assert.equal(normalized.format, 'addon');
  assert.equal(normalized.type, 'MESSAGE');
  assert.equal(normalized.message.text, 'ciao Jarvis');
  assert.equal(normalized.space.spaceType, 'DIRECT_MESSAGE');
  assert.equal(normalized.threadName, 'spaces/DM123/threads/T1');
});

test('Google Workspace add-on added-to-space event is recognized', () => {
  const normalized = normalizeGoogleChatEvent({
    chat: { addedToSpacePayload: { space: { name: 'spaces/ABC', spaceType: 'ROOM' } } }
  });
  assert.equal(normalized.type, 'ADDED_TO_SPACE');
  assert.equal(normalized.format, 'addon');
});

test('Google Workspace add-on responses use hostAppDataAction envelope', () => {
  assert.deepEqual(googleChatResponse('addon', { text: 'Ciao!' }), {
    hostAppDataAction: {
      chatDataAction: {
        createMessageAction: { message: { text: 'Ciao!' } }
      }
    }
  });
});

test('Legacy Chat API events and responses remain supported', () => {
  const normalized = normalizeGoogleChatEvent({
    type: 'MESSAGE',
    space: { name: 'spaces/OLD', spaceType: 'DIRECT_MESSAGE' },
    message: { text: 'ciao', thread: { name: 'spaces/OLD/threads/T2' } }
  });
  assert.equal(normalized.format, 'legacy');
  assert.equal(normalized.type, 'MESSAGE');
  assert.deepEqual(googleChatResponse('legacy', { text: 'OK' }), { text: 'OK' });
});

test('Google Chat messages are acknowledged immediately and queued for async processing', async () => {
  const { onRequestPost } = await import('../functions/api/google-chat/events.js');
  const originalFetch = globalThis.fetch;
  const endpoint = 'https://jarvis-6c5.pages.dev/api/google-chat/events';
  const now = Math.floor(Date.now() / 1000);
  let queued = null;
  let insertedSql = '';

  globalThis.fetch = async input => {
    const url = String(input);
    if (url.startsWith('https://oauth2.googleapis.com/tokeninfo')) {
      return new Response(JSON.stringify({
        iss: 'https://accounts.google.com',
        aud: endpoint,
        email: 'chat@system.gserviceaccount.com',
        email_verified: true,
        exp: now + 300
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    throw new Error(`Unexpected fetch in event test: ${url}`);
  };

  const db = {
    prepare(sql) {
      insertedSql = sql;
      return {
        bind(...args) {
          this.args = args;
          return this;
        },
        async run() { return { meta: { changes: 1 } }; }
      };
    }
  };
  const queue = { async send(body) { queued = body; } };
  const event = {
    chat: {
      messagePayload: {
        space: { name: 'spaces/DM123', spaceType: 'DIRECT_MESSAGE', singleUserBotDm: true },
        message: {
          name: 'spaces/DM123/messages/MSG123',
          text: 'Qual è il meteo a Torino?',
          sender: { type: 'HUMAN' },
          thread: { name: 'spaces/DM123/threads/THREAD123' }
        }
      }
    }
  };

  try {
    const request = new Request(endpoint, {
      method: 'POST',
      headers: { Authorization: 'Bearer test-id-token', 'Content-Type': 'application/json' },
      body: JSON.stringify(event)
    });
    const response = await onRequestPost({
      request,
      env: {
        GOOGLE_CHAT_EVENTS_URL: endpoint,
        GOOGLE_CHAT_SERVICE_ACCOUNT_EMAIL: 'chat@system.gserviceaccount.com',
        FOGLABS_OWNER_CODE: 'Fog user 2024 05',
        GOOGLE_DB: db,
        GOOGLE_CHAT_QUEUE: queue
      }
    });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.ok(queued?.jobId);
    assert.match(insertedSql, /INSERT OR IGNORE INTO google_chat_jobs/);
    assert.match(body.hostAppDataAction.chatDataAction.createMessageAction.message.text, /Richiesta ricevuta/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
