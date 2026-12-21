<script lang="ts">
  import type { Message } from '../../domain/types';
  import { me, people, threads } from '../../state/app.svelte';
  import { nav } from '../../state/nav.svelte';
  import BridgeStatusLabel from '../bridge/BridgeStatusLabel.svelte';
  import { avatarStyle, avatarTone, formatTime, initials } from './format';

  let {
    message,
    highlighted = false,
    onOpenThread,
  }: {
    message: Message;
    highlighted?: boolean;
    onOpenThread: (threadId: string) => void;
  } = $props();

  const person = $derived(
    message.authorId ? people.find((candidate) => candidate.id === message.authorId) : undefined,
  );
  const isLine = $derived(message.source === 'line');
  const senderName = $derived(
    isLine
      ? (message.authorName ?? 'ลูกค้า LINE')
      : (person?.name ?? message.authorName ?? 'ไม่ทราบชื่อ'),
  );
  const mentionsMe = $derived(message.mentions?.includes(me.id) ?? false);
  const thread = $derived(
    message.threadId ? threads.find((candidate) => candidate.id === message.threadId) : undefined,
  );
  const tone = $derived(
    avatarStyle(avatarTone(message.authorId ?? message.authorName ?? message.id, person?.color)),
  );

  function createTask(): void {
    nav.taskDraft = thread
      ? { messageId: message.id, threadId: thread.id }
      : { messageId: message.id };
  }
</script>

<article
  data-message-id={message.id}
  class="flex min-w-0 gap-2.5 rounded-md px-2 py-2 transition-colors {mentionsMe
    ? 'bg-accent-soft'
    : 'hover:bg-ink/[0.03]'} {highlighted ? 'ring-1 ring-accent' : ''}"
>
  <span
    class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
    style={tone}
    aria-hidden="true">{initials(senderName)}</span
  >
  <div class="min-w-0 flex-1">
    <div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
      <span class="truncate text-[13px] font-semibold text-ink">{senderName}</span>
      {#if isLine}
        <span
          class="shrink-0 rounded-sm border border-border px-1 py-px text-[9px] font-medium uppercase leading-none text-muted"
          >LINE</span
        >
      {/if}
      {#if mentionsMe}
        <span class="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-accent">
          <span class="size-1.5 rounded-full bg-accent" aria-hidden="true"></span>กล่าวถึงคุณ
        </span>
      {/if}
      <time class="tnum ml-auto shrink-0 text-xs text-muted" datetime={message.at}
        >{formatTime(message.at)}</time
      >
    </div>
    <p class="mt-1 whitespace-pre-wrap text-sm text-ink [overflow-wrap:anywhere]">
      {message.text}
    </p>
    {#if message.bridgeStatus}
      <div class="mt-1">
        <BridgeStatusLabel status={message.bridgeStatus} at={message.at} />
      </div>
    {/if}
    <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
      {#if thread}
        <button
          type="button"
          class="inline-flex min-h-7 max-lg:min-h-11 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted hover:bg-ink/5 hover:text-accent"
          onclick={() => onOpenThread(thread.id)}
        >
          <svg
            class="size-3.5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
          </svg>
          <span>{thread.replies.length} ตอบกลับ · ดูเธรด</span>
        </button>
      {/if}
      <button
        type="button"
        class="inline-flex min-h-7 max-lg:min-h-11 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted hover:bg-ink/5 hover:text-ink focus-visible:text-ink"
        onclick={createTask}
      >
        <svg
          class="size-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          <path d="m9 11 3 3L22 4" />
        </svg>
        <span>สร้างงาน</span>
      </button>
    </div>
  </div>
</article>
