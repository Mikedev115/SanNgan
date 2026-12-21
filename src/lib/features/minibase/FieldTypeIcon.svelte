<script lang="ts">
  let { kind }: { kind: 'text' | 'number' | 'date' | 'select' | 'attach' } = $props();
</script>

{#if kind === 'text'}
  <span class="font-mono text-[10px] leading-none text-muted" aria-hidden="true">Aa</span>
{:else if kind === 'number'}
  <span class="font-mono text-[9px] leading-none text-muted" aria-hidden="true">123</span>
{:else if kind === 'date'}
  <svg class="size-3 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 10h18" />
  </svg>
{:else if kind === 'select'}
  <svg class="size-3 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <rect x="3" y="6" width="18" height="12" rx="3" />
    <path d="m9 11 3 3 3-3" />
  </svg>
{:else}
  <svg class="size-3 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.48-8.48" />
  </svg>
{/if}
