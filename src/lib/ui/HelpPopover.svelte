<script module lang="ts">
  let helpSeq = 0;
</script>

<script lang="ts">
  interface HelpItem {
    term: string;
    text: string;
  }

  let {
    title,
    intro,
    items,
    align = 'left',
  }: {
    title: string;
    intro?: string;
    items: HelpItem[];
    align?: 'left' | 'right';
  } = $props();

  const panelId = `help-panel-${++helpSeq}`;
  let open = $state(false);
  let root: HTMLDivElement | undefined = $state();
  let buttonEl: HTMLButtonElement | undefined = $state();

  $effect(() => {
    if (!open) return;
    function handlePointer(event: PointerEvent): void {
      if (root && !root.contains(event.target as Node)) open = false;
    }
    function handleKeydown(event: KeyboardEvent): void {
      if (event.key !== 'Escape') return;
      open = false;
      buttonEl?.focus();
    }
    window.addEventListener('pointerdown', handlePointer);
    window.addEventListener('keydown', handleKeydown);
    return () => {
      window.removeEventListener('pointerdown', handlePointer);
      window.removeEventListener('keydown', handleKeydown);
    };
  });
</script>

<div bind:this={root} class="relative shrink-0">
  <button
    bind:this={buttonEl}
    type="button"
    class="btn-soft inline-flex size-6 items-center justify-center rounded-full text-[12px] font-semibold text-muted"
    aria-expanded={open}
    aria-controls={panelId}
    aria-label={`คำอธิบาย ${title}`}
    title="คำอธิบายหน้านี้"
    onclick={() => (open = !open)}
  >
    ?
  </button>

  {#if open}
    <div
      id={panelId}
      role="note"
      class="absolute top-8 z-40 w-72 max-w-[calc(100vw-5rem)] rounded-lg border border-border bg-surface p-3 text-left shadow-pop {align ===
      'right'
        ? 'right-0'
        : 'left-0'}"
    >
      <p class="text-[13px] font-semibold text-ink">{title}</p>
      {#if intro}
        <p class="mt-1 text-xs leading-5 text-muted">{intro}</p>
      {/if}
      <dl class="mt-2 flex flex-col gap-1.5">
        {#each items as item (item.term)}
          <div class="flex gap-2 text-xs leading-5">
            <dt class="w-20 shrink-0 font-medium text-ink">{item.term}</dt>
            <dd class="min-w-0 flex-1 text-muted">{item.text}</dd>
          </div>
        {/each}
      </dl>
    </div>
  {/if}
</div>
