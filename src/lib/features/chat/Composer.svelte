<script lang="ts">
  import { sendMessage } from '../../state/app.svelte';

  let {
    roomId,
    onSubmit,
    placeholder = 'พิมพ์ข้อความ...',
    ariaLabel = 'พิมพ์ข้อความ',
    sendLabel = 'ส่งข้อความ',
    showSendLabel = false,
    onSent,
  }: {
    roomId?: string;
    onSubmit?: (text: string) => void;
    placeholder?: string;
    ariaLabel?: string;
    sendLabel?: string;
    showSendLabel?: boolean;
    onSent?: () => void;
  } = $props();

  let text = $state('');
  let textarea: HTMLTextAreaElement | undefined = $state();

  const canSend = $derived(text.trim().length > 0);

  function autosize(): void {
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 144)}px`;
  }

  function submit(): void {
    if (!canSend) return;
    const body = text;
    if (roomId) sendMessage(roomId, body);
    else onSubmit?.(body);
    text = '';
    if (textarea) {
      textarea.style.height = '';
      textarea.focus();
    }
    onSent?.();
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.shiftKey) return;
    if (event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    submit();
  }
</script>

<div class="glass shrink-0 border-t border-border/70 px-3 py-3">
  <form
    class="flex min-w-0 items-end gap-2"
    onsubmit={(event) => {
      event.preventDefault();
      submit();
    }}
  >
    <textarea
      bind:this={textarea}
      bind:value={text}
      rows={1}
      aria-label={ariaLabel}
      placeholder={placeholder}
      class="max-h-36 min-h-10 max-lg:min-h-11 min-w-0 flex-1 resize-none rounded-2xl border border-border bg-surface px-4 py-2 text-sm leading-6 text-ink shadow-[inset_0_1px_2px_rgb(27_36_31/0.04)] transition-[border-color,box-shadow] duration-200 placeholder:text-muted focus:border-accent focus:shadow-[0_0_0_4px_var(--color-accent-soft)] focus:outline-none"
      oninput={autosize}
      onkeydown={handleKeydown}
    ></textarea>
    <button
      type="submit"
      class="btn-primary flex h-10 max-lg:h-11 shrink-0 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-40 {showSendLabel
        ? 'min-w-10 max-lg:min-w-11 gap-1.5 px-2.5 md:px-4'
        : 'w-10 max-lg:w-11'}"
      aria-label={sendLabel}
      disabled={!canSend}
    >
      <svg
        class="size-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </svg>
      {#if showSendLabel}
        <span class="hidden text-sm font-medium whitespace-nowrap md:inline">{sendLabel}</span>
      {/if}
    </button>
  </form>
</div>
