import type { ViewKey } from '../domain/types';

export interface TaskDraft {
  messageId: string;
  threadId?: string;
}

export interface NavState {
  view: ViewKey;
  activeRoomId: string | null;
  activeThreadId: string | null;
  activeTaskId: string | null;
  activeTransactionId: string | null;
  focusMessageId: string | null;
  taskDraft: TaskDraft | null;
}

export interface OpenChatTarget {
  roomId: string;
  threadId?: string | null;
  messageId?: string | null;
}

function initialState(): NavState {
  return {
    view: 'chat',
    activeRoomId: null,
    activeThreadId: null,
    activeTaskId: null,
    activeTransactionId: null,
    focusMessageId: null,
    taskDraft: null,
  };
}

export const nav: NavState = $state<NavState>(initialState());

export function navigate(view: ViewKey): void {
  nav.view = view;
}

export function openChatAt({ roomId, threadId, messageId }: OpenChatTarget): void {
  nav.view = 'chat';
  nav.activeRoomId = roomId;
  nav.activeThreadId = threadId ?? null;
  nav.focusMessageId = messageId ?? null;
}

export function clearFocusMessage(): void {
  nav.focusMessageId = null;
}

/** Restore the default navigation state (used by tests). */
export function resetNav(): void {
  Object.assign(nav, initialState());
}
