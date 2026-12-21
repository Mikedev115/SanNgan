import { beforeEach, describe, expect, it } from 'vitest';
import { clearFocusMessage, nav, navigate, openChatAt, resetNav } from './nav.svelte';

beforeEach(() => {
  resetNav();
});

describe('navigate', () => {
  it('defaults to the chat view and switches between views', () => {
    expect(nav.view).toBe('chat');
    expect(nav.activeRoomId).toBeNull();
    expect(nav.activeThreadId).toBeNull();
    expect(nav.activeTaskId).toBeNull();
    expect(nav.activeTransactionId).toBeNull();
    expect(nav.focusMessageId).toBeNull();
    expect(nav.taskDraft).toBeNull();

    navigate('tasks');
    expect(nav.view).toBe('tasks');
    navigate('minibase');
    expect(nav.view).toBe('minibase');
  });
});

describe('openChatAt', () => {
  it('switches to chat and sets room, thread and focus message', () => {
    navigate('tasks');
    openChatAt({ roomId: 'r-sales', threadId: 't-1', messageId: 'm-1' });
    expect(nav.view).toBe('chat');
    expect(nav.activeRoomId).toBe('r-sales');
    expect(nav.activeThreadId).toBe('t-1');
    expect(nav.focusMessageId).toBe('m-1');
  });

  it('resets thread and focus message when omitted', () => {
    openChatAt({ roomId: 'r-sales', threadId: 't-1', messageId: 'm-1' });
    openChatAt({ roomId: 'r-dm-ek' });
    expect(nav.activeRoomId).toBe('r-dm-ek');
    expect(nav.activeThreadId).toBeNull();
    expect(nav.focusMessageId).toBeNull();
  });
});

describe('clearFocusMessage', () => {
  it('clears only the focused message', () => {
    openChatAt({ roomId: 'r-sales', messageId: 'm-1' });
    clearFocusMessage();
    expect(nav.focusMessageId).toBeNull();
    expect(nav.activeRoomId).toBe('r-sales');
  });
});
