<script lang="ts">
  import { NOW, overdueTasks, people } from '../../state/app.svelte';
  import { nav } from '../../state/nav.svelte';
  import { showToast } from '../../state/toast.svelte';
  import { avatarStyle, avatarTone, initials } from '../chat/format';
  import { formatOverdueDuration } from '../tasks/taskUtils';
  import PhoneNotificationPreview from './PhoneNotificationPreview.svelte';
  import { CHASER_EMPTY_LINE, chaserLine, chaserSummary } from './messages';

  let { onSelect, onClose }: { onSelect?: () => void; onClose?: () => void } = $props();

  const overdue = $derived(overdueTasks());
  const rows = $derived(
    overdue.map((task) => {
      const person = people.find((candidate) => candidate.id === task.assigneeId);
      const assigneeName = person?.name ?? 'ไม่ทราบชื่อ';
      return {
        task,
        assigneeName,
        tone: avatarStyle(avatarTone(task.assigneeId, person?.color)),
        overdueLabel: formatOverdueDuration(task.dueAt, NOW),
      };
    }),
  );
  const lines = $derived(rows.map((row) => chaserLine(row.task, row.assigneeName, NOW)));
  const count = $derived(overdue.length);
  const summary = $derived(chaserSummary(overdue));
  const signature = $derived(overdue.map((task) => task.id).join('|'));

  let sentSignature = $state<string | null>(null);
  const sent = $derived(sentSignature !== null && sentSignature === signature);

  function openTask(taskId: string): void {
    nav.activeTaskId = taskId;
    onSelect?.();
  }

  function sendReminder(): void {
    if (sent || count === 0) return;
    sentSignature = signature;
    const names = [...new Set(rows.map((row) => row.assigneeName))];
    if (names.length > 0) showToast(`ส่งคำเตือนถึง ${names.join(' และ ')} แล้ว`);
  }
</script>

<section class="flex min-w-0 flex-col gap-4" aria-label="AI ตรวจงานค้าง">
  <header class="flex min-w-0 flex-col gap-1">
    <div class="flex min-w-0 items-center gap-2">
      <span
        class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent"
        aria-hidden="true"
      >
        <svg
          class="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          focusable="false"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      </span>
      <h2 class="min-w-0 flex-1 text-base font-semibold text-ink">AI ตรวจงานค้าง</h2>
      <span
        class="tnum shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold {count > 0
          ? 'bg-danger/10 text-danger'
          : 'bg-accent-soft text-accent'}"
        aria-label="{summary}"
        >{count}</span
      >
      {#if onClose}
        <button
          type="button"
          class="-mr-1 flex size-10 max-lg:size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-bg hover:text-ink"
          aria-label="ปิดแผง AI Chaser"
          onclick={onClose}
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
      {/if}
    </div>
    <p class="text-sm text-muted">AI ตรวจงานที่เลยกำหนดแล้วจิกถึงมือถือ</p>
  </header>

  <section
    class="card min-w-0 rounded-3xl p-4"
    aria-label="รายการงานค้าง"
  >
    <div class="flex min-w-0 items-center justify-between gap-2">
      <h3 class="text-sm font-semibold text-ink">งานที่เลยกำหนด</h3>
      <span class="tnum shrink-0 text-xs text-muted">{count} รายการ</span>
    </div>

    {#if rows.length === 0}
      <div
        class="mt-2.5 flex min-w-0 items-start gap-2.5 rounded-lg border border-dashed border-border bg-bg px-3 py-3"
      >
        <span
          class="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent"
          aria-hidden="true"
        >
          <svg
            class="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            focusable="false"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
        <p class="min-w-0 text-sm leading-6 text-ink">{CHASER_EMPTY_LINE}</p>
      </div>
    {:else}
      <ul class="mt-2.5 flex min-w-0 flex-col gap-1.5" aria-label="งานที่เลยกำหนด">
        {#each rows as row (row.task.id)}
          <li class="min-w-0">
            <button
              type="button"
              class="flex w-full min-w-0 flex-col gap-1 rounded-2xl border border-border/70 bg-bg px-3 py-2.5 text-left transition-colors hover:border-accent hover:bg-accent-soft/40"
              aria-current={nav.activeTaskId === row.task.id ? 'true' : undefined}
              onclick={() => openTask(row.task.id)}
            >
              <span class="flex min-w-0 items-center gap-2">
                <span
                  class="flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold"
                  style={row.tone}
                  aria-hidden="true">{initials(row.assigneeName)}</span
                >
                <span class="truncate text-xs font-medium text-ink">{row.assigneeName}</span>
                <span class="ml-auto shrink-0 font-mono text-[11px] font-medium text-muted"
                  >{row.task.code}</span
                >
              </span>
              <span class="text-sm font-medium leading-5 text-ink [overflow-wrap:anywhere]"
                >{row.task.title}</span
              >
              <span class="tnum text-xs font-medium text-danger">{row.overdueLabel}</span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </section>

  <section class="flex min-w-0 flex-col gap-2" aria-label="ตัวอย่างการแจ้งเตือน">
    <h3 class="text-sm font-semibold text-ink">ตัวอย่างการแจ้งเตือนบนมือถือ</h3>
    <PhoneNotificationPreview {overdue} {lines} />
  </section>

  <button
    type="button"
    class="btn-primary inline-flex min-h-10 max-lg:min-h-11 w-full items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
    disabled={sent || count === 0}
    onclick={sendReminder}
  >
    {sent ? 'ส่งเตือนแล้ว · เมื่อสักครู่' : 'ส่งเตือนอีกครั้ง'}
  </button>
</section>
