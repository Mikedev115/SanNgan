<script lang="ts">
  import type { Task } from '../../domain/types';
  import { chaserPreviewBody, chaserSummary } from './messages';

  let { overdue, lines }: { overdue: Task[]; lines: string[] } = $props();

  const title = $derived(chaserSummary(overdue));
  const body = $derived(chaserPreviewBody(lines));
</script>

<div
  class="flex min-w-0 flex-col gap-1.5 rounded-3xl border border-border/70 bg-surface p-4 shadow-pop"
  role="group"
  aria-label="ตัวอย่างการแจ้งเตือนบนมือถือ"
>
  <div class="flex min-w-0 items-center gap-2">
    <span
      class="flex size-6 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent"
      aria-hidden="true"
    >
      <svg
        class="size-3.5"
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
    <span class="min-w-0 flex-1 truncate text-xs font-medium text-muted"
      >SanNgan · AI Chaser</span
    >
    <span class="shrink-0 text-[11px] text-muted">เมื่อสักครู่</span>
  </div>
  <p class="text-sm font-semibold leading-5 text-ink">{title}</p>
  <p class="text-sm leading-6 text-muted [overflow-wrap:anywhere]">{body}</p>
</div>
