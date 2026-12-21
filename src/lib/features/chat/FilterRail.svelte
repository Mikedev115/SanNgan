<script lang="ts">
  import type { FilterKey } from '../../domain/types';
  import { FILTER_OPTIONS } from './filters';

  let {
    active,
    counts,
    onSelect,
  }: {
    active: FilterKey;
    counts: Record<FilterKey, number>;
    onSelect: (filter: FilterKey) => void;
  } = $props();
</script>

<!-- Each filter icon answers its own meaning on hover: the globe turns, the inbox
     lifts, the person leans in, @ tilts and the thread bubble nudges sideways. -->
{#snippet filterIcon(key: FilterKey)}
  <svg
    class="fi-{key} size-4 shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {#if key === 'all'}
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    {:else if key === 'unread'}
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path
        d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z"
      />
    {:else if key === 'direct'}
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    {:else if key === 'mentions'}
      <circle cx="12" cy="12" r="4" />
      <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
    {:else}
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
      <path d="M8 9h8M8 13h5" />
    {/if}
  </svg>
{/snippet}

<nav
  aria-label="ตัวกรองแชท"
  class="flex h-full w-16 shrink-0 flex-col gap-1 overflow-y-auto border-r border-border bg-bg px-1.5 py-2 xl:w-[76px]"
>
  {#each FILTER_OPTIONS as option (option.key)}
    <button
      type="button"
      class="filter-btn flex w-full flex-col items-center justify-center gap-1 rounded-md px-1 py-2 text-[10px] font-medium leading-tight max-lg:min-h-11 {active ===
      option.key
        ? 'bg-accent-soft text-accent'
        : 'text-muted hover:bg-ink/5 hover:text-ink'}"
      aria-pressed={active === option.key}
      aria-label={`${option.label} (${counts[option.key]})`}
      title={`${option.title} — ${option.hint}`}
      onclick={() => onSelect(option.key)}
    >
      <span class="relative inline-flex">
        {@render filterIcon(option.key)}
        <span
          class="tnum absolute -right-2.5 -top-1.5 min-w-4 rounded-full px-1 text-center text-[9px] font-semibold leading-4 {active ===
          option.key
            ? 'bg-accent text-surface'
            : 'bg-accent-soft text-accent'}">{counts[option.key]}</span
        >
      </span>
      <span class="max-w-full text-center text-[10px] leading-tight break-words">{option.label}</span>
    </button>
  {/each}
</nav>

<style>
  @media (prefers-reduced-motion: no-preference) {
    .filter-btn :global(.fi-all) {
      transition: transform 600ms var(--ease-out);
    }

    .filter-btn:hover :global(.fi-all) {
      transform: rotate(270deg);
    }

    .filter-btn:hover :global(.fi-unread) {
      transform: translateY(-2px);
    }

    .filter-btn:hover :global(.fi-direct) {
      transform: scale(1.18);
    }

    .filter-btn:hover :global(.fi-mentions) {
      transform: rotate(-14deg);
    }

    .filter-btn:hover :global(.fi-threads) {
      transform: translateX(2px);
    }
  }
</style>
