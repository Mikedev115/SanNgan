<script lang="ts">
  import { tick, untrack } from 'svelte';
  import type { Dept, Room } from '../../domain/types';
  import { NOW, messagesOf } from '../../state/app.svelte';
  import { clearFocusMessage, nav } from '../../state/nav.svelte';
  import BridgeComposer from '../bridge/BridgeComposer.svelte';
  import LineBridgeHeader from '../bridge/LineBridgeHeader.svelte';
  import { avatarStyle, avatarTone, bangkokDayKey, formatDayLabel, roomInitials } from './format';
  import Composer from './Composer.svelte';
  import MessageItem from './MessageItem.svelte';

  let { room, onBack }: { room: Room | null; onBack?: () => void } = $props();

  const DEPT_LABEL: Record<Dept, string> = {
    sales: 'ฝ่ายขาย',
    purchasing: 'จัดซื้อ',
    accounting: 'บัญชี',
    'sale-support': 'Sale Support',
    exec: 'ผู้บริหาร',
  };

  const FOCUS_HIGHLIGHT_MS = 1600;

  let listEl: HTMLDivElement | undefined = $state();
  let highlightId: string | null = $state(null);
  let lastRoomId: string | null = null;
  let lastCount = 0;
  let lastMessageId: string | null = null;

  const list = $derived(room ? messagesOf(room.id) : []);
  const subtitle = $derived.by(() => {
    if (!room) return '';
    if (room.kind === 'line') {
      return `LINE · ${room.lineMemberCount ?? room.memberIds.length} สมาชิก`;
    }
    if (room.kind === 'dept') {
      const label = room.dept ? (DEPT_LABEL[room.dept] ?? room.dept) : room.name;
      return `${label} · ${room.memberIds.length} สมาชิก`;
    }
    if (room.kind === 'direct') return `แชทส่วนตัว · ${room.memberIds.length} สมาชิก`;
    return `${room.memberIds.length} สมาชิก`;
  });
  const roomTone = $derived(room ? avatarStyle(avatarTone(room.id)) : '');

  async function scrollToBottom(): Promise<void> {
    await tick();
    if (listEl) listEl.scrollTop = listEl.scrollHeight;
  }

  $effect(() => {
    const roomId = room?.id ?? null;
    const items = list;
    const count = items.length;
    const newestId = items[count - 1]?.id ?? null;
    if (!roomId || !listEl) {
      lastRoomId = roomId;
      lastCount = count;
      lastMessageId = newestId;
      return;
    }
    const roomChanged = roomId !== lastRoomId;
    const grew = count > lastCount || (count === lastCount && newestId !== lastMessageId);
    lastRoomId = roomId;
    lastCount = count;
    lastMessageId = newestId;
    if (!roomChanged && !grew) return;
    if (untrack(() => nav.focusMessageId)) return;
    void scrollToBottom();
  });

  $effect(() => {
    const targetId = nav.focusMessageId;
    const roomId = room?.id ?? null;
    if (!targetId || !roomId) return;
    const belongs = untrack(() =>
      messagesOf(roomId).some((message) => message.id === targetId),
    );
    if (!belongs) return;
    highlightId = targetId;
    let cancelled = false;
    void tick().then(() => {
      if (cancelled || !listEl) return;
      const target = listEl.querySelector<HTMLElement>(
        `[data-message-id="${CSS.escape(targetId)}"]`,
      );
      target?.scrollIntoView({ block: 'center' });
    });
    const timer = setTimeout(() => {
      if (highlightId === targetId) highlightId = null;
      if (nav.focusMessageId === targetId) clearFocusMessage();
    }, FOCUS_HIGHLIGHT_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (highlightId === targetId) highlightId = null;
    };
  });

  function openThread(threadId: string): void {
    nav.activeThreadId = threadId;
  }
</script>

{#if !room}
  <div
    class="flex h-full min-h-0 min-w-0 flex-col items-center justify-center gap-2 bg-bg px-6 text-center"
  >
    <span
      class="mb-1 flex size-14 items-center justify-center rounded-full bg-accent-soft text-accent shadow-card"
      aria-hidden="true"
    >
      <svg
        class="size-7"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        focusable="false"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
      </svg>
    </span>
    <p class="text-sm font-medium text-ink">เลือกห้องแชท</p>
    <p class="text-sm text-muted">เลือกห้องจากรายการเพื่อเริ่มอ่านข้อความ</p>
  </div>
{:else}
  <div class="flex h-full min-h-0 min-w-0 flex-col bg-surface">
    {#if room.kind === 'line'}
      <LineBridgeHeader {room} {onBack} />
    {:else}
    <header class="glass flex min-w-0 shrink-0 items-center gap-3 border-b border-border/70 px-3 py-2.5 md:px-4">
      {#if onBack}
        <button
          type="button"
          class="flex size-9 max-lg:size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-bg hover:text-ink"
          aria-label="กลับไปรายการแชท"
          onclick={onBack}
        >
          <svg
            class="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
      {/if}
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1 ring-ink/5"
        style={roomTone}
        aria-hidden="true">{roomInitials(room.name)}</span
      >
      <div class="min-w-0 flex-1">
        <h2 class="truncate text-base font-semibold text-ink">{room.name}</h2>
        <p class="truncate text-xs text-muted">{subtitle}</p>
      </div>
    </header>
    {/if}

    <div bind:this={listEl} class="min-h-0 min-w-0 flex-1 overflow-y-auto px-2 py-3 md:px-4">
      {#if list.length === 0}
        <div class="flex h-full flex-col items-center justify-center gap-1.5 px-6 text-center">
          <p class="text-sm font-medium text-ink">ยังไม่มีข้อความในห้องนี้</p>
          <p class="text-sm text-muted">พิมพ์ข้อความด้านล่างเพื่อเริ่มสนทนา</p>
        </div>
      {:else}
        {#each list as message, index (message.id)}
          {#if index === 0 || bangkokDayKey(message.at) !== bangkokDayKey(list[index - 1].at)}
            <div class="my-3 flex items-center gap-3 px-2 text-xs font-medium text-muted">
              <span class="h-px flex-1 bg-border/70" aria-hidden="true"></span>
              <span class="rounded-full bg-bg px-2.5 py-0.5">{formatDayLabel(message.at, NOW)}</span>
              <span class="h-px flex-1 bg-border/70" aria-hidden="true"></span>
            </div>
          {/if}
          <MessageItem
            {message}
            highlighted={highlightId === message.id}
            onOpenThread={openThread}
          />
        {/each}
      {/if}
    </div>

    {#if room.kind === 'line'}
      <BridgeComposer roomId={room.id} onSent={scrollToBottom} />
    {:else}
      <Composer roomId={room.id} onSent={scrollToBottom} />
    {/if}
  </div>
{/if}
