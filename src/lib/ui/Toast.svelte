<script lang="ts">
  import { dismissToast, toast } from '../state/toast.svelte';

  function handleAction(action?: () => void): void {
    dismissToast();
    action?.();
  }
</script>

<div
  class="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem_+_env(safe-area-inset-bottom,0px))] z-50 flex justify-center px-4 lg:bottom-6"
  role="status"
  aria-live="polite"
  aria-atomic="true"
>
  {#if toast.current}
    {@const current = toast.current}
    {#key current.id}
      <div
        class="toast-panel glass pointer-events-auto flex w-full max-w-[min(92vw,420px)] items-center gap-2 rounded-full border border-border/70 py-2 pl-5 pr-2 text-sm text-ink shadow-pop"
      >
        <p class="min-w-0 flex-1 break-words leading-relaxed">{current.text}</p>
        {#if current.actionLabel && current.onAction}
          <button
            type="button"
            class="shrink-0 rounded-full px-3 py-1 text-sm font-medium text-accent transition-colors hover:bg-accent-soft max-lg:min-h-11 max-lg:px-3"
            onclick={() => handleAction(current.onAction)}
          >
            {current.actionLabel}
          </button>
        {/if}
        <button
          type="button"
          class="-my-1 inline-flex size-7 max-lg:size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-ink"
          aria-label="ปิดข้อความแจ้งเตือน"
          onclick={dismissToast}
        >
          <svg
            class="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    {/key}
  {/if}
</div>

<style>
  .toast-panel {
    animation: toast-in 240ms var(--ease-out);
  }

  @keyframes toast-in {
    from {
      opacity: 0;
      transform: translateY(10px) scale(0.97);
    }

    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .toast-panel {
      animation: none;
    }
  }
</style>
