<script lang="ts">
  import type { FilterKey, RoomView } from '../../domain/types';
  import { messagesOf } from '../../state/app.svelte';
  import { avatarStyle, avatarTone, formatTime, roomInitials } from './format';

  let {
    rooms,
    activeRoomId,
    filter,
    onSelect,
  }: {
    rooms: RoomView[];
    activeRoomId: string | null;
    filter: FilterKey;
    onSelect: (roomId: string) => void;
  } = $props();

  const EMPTY_HINT: Record<FilterKey, string> = {
    all: 'ยังไม่มีห้องแชท',
    unread: 'ไม่มีข้อความที่ยังไม่ได้อ่าน',
    direct: 'ไม่มีแชทส่วนตัว',
    mentions: 'ไม่มีข้อความที่กล่าวถึงคุณ',
    threads: 'ยังไม่มีเธรดในห้องแชท',
  };

  let listEl: HTMLUListElement | undefined = $state();

  $effect(() => {
    if (filter && listEl) listEl.scrollTop = 0;
  });

  function lastMessageText(roomId: string): string {
    const list = messagesOf(roomId);
    const last = list[list.length - 1];
    return last ? last.text : 'ยังไม่มีข้อความ';
  }
</script>

<div class="flex h-full min-h-0 min-w-0 flex-col">
  {#if rooms.length === 0}
    <div class="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center">
      <span
        class="flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent"
        aria-hidden="true"
      >
        <svg
          class="size-6"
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
      <p class="text-sm text-muted">{EMPTY_HINT[filter]}</p>
    </div>
  {:else}
    <ul
      bind:this={listEl}
      class="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-2"
      aria-label="รายการห้องแชท"
    >
      {#each rooms as room (room.id)}
        <li class="shrink-0">
          <button
            type="button"
            class="flex w-full min-w-0 items-start gap-3 rounded-2xl px-2.5 py-2.5 text-left {activeRoomId ===
            room.id
              ? 'bg-accent-soft shadow-[inset_0_1px_0_rgb(255_255_255/0.55)]'
              : 'hover:bg-bg/70'}"
            aria-current={activeRoomId === room.id ? 'true' : undefined}
            onclick={() => onSelect(room.id)}
          >
            <span
              class="flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1 ring-ink/5"
              style={avatarStyle(avatarTone(room.id))}
              aria-hidden="true">{roomInitials(room.name)}</span
            >
            <span class="min-w-0 flex-1">
              <span class="flex min-w-0 items-center gap-1.5">
                <span
                  class="truncate text-sm font-semibold {activeRoomId === room.id
                    ? 'text-accent'
                    : 'text-ink'}">{room.name}</span
                >
                {#if room.kind === 'line'}
                  <span
                    class="shrink-0 rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-semibold uppercase leading-none tracking-wide text-surface"
                    >LINE</span
                  >
                {/if}
                <time
                  class="tnum ml-auto shrink-0 pl-1 text-[11px] text-muted"
                  datetime={room.lastMessageAt}>{formatTime(room.lastMessageAt)}</time
                >
              </span>
              <span class="mt-0.5 flex min-w-0 items-center gap-2">
                <span class="min-w-0 flex-1 truncate text-xs text-muted"
                  >{lastMessageText(room.id)}</span
                >
                {#if room.unreadCount > 0}
                  <span
                    class="tnum inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-accent px-1.5 text-[10px] font-semibold leading-5 text-surface"
                    aria-hidden="true">{room.unreadCount}</span
                  >
                  <span class="sr-only">ยังไม่ได้อ่าน {room.unreadCount} ข้อความ</span>
                {/if}
              </span>
            </span>
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>
