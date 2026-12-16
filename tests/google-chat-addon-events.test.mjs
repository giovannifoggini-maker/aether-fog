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
