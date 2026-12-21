<script lang="ts">
  import { onDestroy, onMount, tick } from 'svelte';
  import { messages, people, sendThreadReply, threads } from '../../state/app.svelte';
  import { nav } from '../../state/nav.svelte';
  import { avatarStyle, avatarTone, formatTime, initials } from './format';
  import Composer from './Composer.svelte';

  let { modal = false }: { modal?: boolean } = $props();

  let closeButton: HTMLButtonElement | undefined = $state();
  let returnFocus: HTMLElement | null = null;
  let scrollEl: HTMLDivElement | undefined = $state();
  let lastThreadId: string | null = null;
  let lastReplyCount = 0;

  const thread = $derived(
    threads.find((candidate) => candidate.id === nav.activeThreadId) ?? null,
  );
  const root = $derived(
    thread ? (messages.find((message) => message.id === thread.messageId) ?? null) : null,
  );
  const rootPerson = $derived(
    root?.authorId ? people.find((person) => person.id === root.authorId) : undefined,
  );
  const rootIsLine = $derived(root?.source === 'line');
  const rootSenderName = $derived(
    root
      ? rootIsLine
        ? (root.authorName ?? 'ลูกค้า LINE')
        : (rootPerson?.name ?? root.authorName ?? 'ไม่ทราบชื่อ')
      : '',
  );
  const rootTone = $derived(
    root
      ? avatarStyle(avatarTone(root.authorId ?? root.authorName ?? root.id, rootPerson?.color))
      : '',
  );
  const replies = $derived.by(() => {
    if (!thread) return [];
    return thread.replies.map((reply) => {
      const person = people.find((candidate) => candidate.id === reply.authorId);
      const name = person?.name ?? 'ไม่ทราบชื่อ';
      return {
        ...reply,
        name,
        tone: avatarStyle(avatarTone(reply.authorId, person?.color)),
      };
    });
  });
  const draftSet = $derived(
    thread !== null &&
      nav.taskDraft?.messageId === thread.messageId &&
      nav.taskDraft?.threadId === thread.id,
  );

  async function scrollToNewest(): Promise<void> {
    await tick();
    if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
  }

  onMount(() => {
    returnFocus =
      document.activeElement instanceof HTMLElement && document.activeElement !== document.body
        ? document.activeElement
        : null;
    closeButton?.focus();
    void scrollToNewest();
  });

  onDestroy(() => {
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  });

  $effect(() => {
    const threadId = thread?.id ?? null;
    const count = thread?.replies.length ?? 0;
    if (!threadId || !scrollEl) return;
    const threadChanged = threadId !== lastThreadId;
    const grew = count > lastReplyCount;
    lastThreadId = threadId;
    lastReplyCount = count;
    if (!threadChanged && !grew) return;
    void scrollToNewest();
  });

  function close(): void {
    nav.activeThreadId = null;
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    close();
  }

  function draftTask(): void {
    if (!thread) return;
    nav.taskDraft = { messageId: thread.messageId, threadId: thread.id };
  }

  function submitReply(text: string): void {
    if (!thread) return;
    sendThreadReply(thread.messageId, text);
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if thread}
  <aside
    aria-label="เธรด"
    role={modal ? 'dialog' : undefined}
    aria-modal={modal ? 'true' : undefined}
    class="flex h-full min-h-0 min-w-0 flex-col bg-surface"
  >
    <header
      class="flex shrink-0 items-center gap-2 border-b border-border/70 bg-surface px-3 py-2.5"
    >
      <h2 class="min-w-0 flex-1 truncate text-base font-semibold text-ink">เธรด</h2>
      <button
        bind:this={closeButton}
        type="button"
        class="flex size-9 max-lg:size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-bg hover:text-ink"
        aria-label="ปิดเธรด"
        onclick={close}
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
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </header>

    <div class="shrink-0 border-b border-border/70 bg-surface px-3 py-2.5">
      <button
        type="button"
        class="btn-primary flex max-lg:min-h-11 w-full min-w-0 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold"
        onclick={draftTask}
      >
        <svg
          class="size-4 shrink-0"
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
        <span class="truncate">สร้างงานจากเธรด</span>
      </button>
      {#if draftSet}
        <p class="mt-1.5 text-center text-xs font-medium text-accent" role="status">
          เตรียมสร้างงานจากเธรดนี้แล้ว
        </p>
      {/if}
    </div>

    <div
      bind:this={scrollEl}
      class="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3"
    >
      {#if root}
        <section
          aria-label="ข้อความต้นเธรด"
          class="rounded-2xl border border-border/70 bg-bg px-3 py-2.5"
        >
          <div class="flex min-w-0 gap-2.5">
            <span
              class="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
              style={rootTone}
              aria-hidden="true">{initials(rootSenderName)}</span
            >
            <div class="min-w-0 flex-1">
              <div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                <span class="truncate text-sm font-semibold text-ink">{rootSenderName}</span>
                {#if rootIsLine}
                  <span
                    class="shrink-0 rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-semibold uppercase leading-none tracking-wide text-surface"
                    >LINE</span
                  >
                {/if}
                <time class="tnum ml-auto shrink-0 text-xs text-muted" datetime={root.at}
                  >{formatTime(root.at)}</time
                >
              </div>
              <p class="mt-1 whitespace-pre-wrap text-sm text-ink [overflow-wrap:anywhere]">
                {root.text}
              </p>
            </div>
          </div>
        </section>
      {:else}
        <p class="rounded-lg border border-border bg-bg px-3 py-2.5 text-sm text-muted">
          ไม่พบข้อความต้นเธรด
        </p>
      {/if}

      <div class="my-3 flex items-center gap-2.5 px-1 text-xs font-medium text-muted">
        <span class="h-px flex-1 bg-border" aria-hidden="true"></span>
        <span class="tnum">{replies.length} ตอบกลับ</span>
        <span class="h-px flex-1 bg-border" aria-hidden="true"></span>
      </div>

      {#if replies.length === 0}
        <p class="px-2 py-4 text-center text-sm text-muted">ยังไม่มีการตอบกลับในเธรดนี้</p>
      {:else}
        <ul class="flex min-w-0 flex-col gap-1.5" aria-label="การตอบกลับในเธรด">
          {#each replies as reply (reply.id)}
            <li class="flex min-w-0 gap-2.5 rounded-2xl px-1.5 py-2">
              <span
                class="flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
                style={reply.tone}
                aria-hidden="true">{initials(reply.name)}</span
              >
              <div class="min-w-0 flex-1">
                <div class="flex min-w-0 items-center gap-2">
                  <span class="truncate text-sm font-semibold text-ink">{reply.name}</span>
                  <time class="tnum ml-auto shrink-0 text-xs text-muted" datetime={reply.at}
                    >{formatTime(reply.at)}</time
                  >
                </div>
                <p class="mt-0.5 whitespace-pre-wrap text-sm text-ink [overflow-wrap:anywhere]">
                  {reply.text}
                </p>
              </div>
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    <Composer
      onSubmit={submitReply}
      onSent={scrollToNewest}
      placeholder="ตอบกลับในเธรด..."
      ariaLabel="พิมพ์ข้อความตอบกลับในเธรด"
      sendLabel="ส่งข้อความตอบกลับ"
    />
  </aside>
{/if}
