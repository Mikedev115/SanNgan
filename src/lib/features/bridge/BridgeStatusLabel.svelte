<script lang="ts">
  import type { BridgeStatus } from '../../domain/types';
  import { formatTime } from '../chat/format';

  let { status, at }: { status: BridgeStatus; at: string } = $props();
</script>

<span
  role="status"
  aria-live="polite"
  aria-atomic="true"
  data-bridge-status={status}
  class="inline-flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-4 text-muted"
>
  {#if status === 'sending'}
    <span
      class="size-1.5 shrink-0 rounded-full bg-muted motion-safe:animate-pulse"
      aria-hidden="true"
    ></span>
    <span class="motion-safe:animate-pulse">กำลังส่งผ่าน Bridge…</span>
  {:else}
    <svg
      class="size-3.5 shrink-0 text-accent"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
    <span class="tnum">ส่งผ่าน Bridge แล้ว · {formatTime(at)}</span>
  {/if}
</span>
