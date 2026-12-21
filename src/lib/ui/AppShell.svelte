<script lang="ts">
  import type { Snippet } from 'svelte';
  import BrandMark from '../brand/BrandMark.svelte';
  import type { Dept, ViewKey } from '../domain/types';
  import { me } from '../state/app.svelte';
  import { nav, navigate } from '../state/nav.svelte';

  let { children }: { children: Snippet } = $props();

  interface NavItem {
    view: ViewKey;
    label: string;
  }

  const NAV_ITEMS: readonly NavItem[] = [
    { view: 'chat', label: 'แชท' },
    { view: 'tasks', label: 'งาน' },
    { view: 'minibase', label: 'ฐานข้อมูล' },
  ];

  const DEPT_LABEL: Record<Dept, string> = {
    sales: 'ฝ่ายขาย',
    purchasing: 'จัดซื้อ',
    accounting: 'บัญชี',
    'sale-support': 'Sale Support',
    exec: 'ผู้บริหาร',
  };

  const initials = $derived(
    me.name
      .trim()
      .split(/\s+/)
      .map((part) => Array.from(part)[0] ?? '')
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?',
  );
  const deptLabel = $derived(DEPT_LABEL[me.dept] ?? me.dept);
  const items = $derived(
    NAV_ITEMS.map((item) => ({ ...item, active: nav.view === item.view })),
  );
</script>

<!-- Nav icons carry their own small motion: chat dots bob while active, the task
     check redraws on hover/active, and the database rows scan with a soft pulse. -->
{#snippet navIcon(view: ViewKey)}
  {#if view === 'chat'}
    <svg
      class="nav-icon size-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
      <circle class="ni-dot ni-dot-1" cx="8.6" cy="11.6" r="1.05" fill="currentColor" stroke="none" />
      <circle class="ni-dot ni-dot-2" cx="12" cy="11.6" r="1.05" fill="currentColor" stroke="none" />
      <circle class="ni-dot ni-dot-3" cx="15.4" cy="11.6" r="1.05" fill="currentColor" stroke="none" />
    </svg>
  {:else if view === 'tasks'}
    <svg
      class="nav-icon size-5 shrink-0"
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
      <path class="ni-check" d="m9 11 3 3L22 4" />
    </svg>
  {:else}
    <svg
      class="nav-icon size-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path class="ni-row ni-row-1" d="M3 9.3h18" />
      <path class="ni-row ni-row-2" d="M3 14.7h18" />
      <path d="M9 4v16" />
    </svg>
  {/if}
{/snippet}

<div class="flex h-dvh w-full overflow-hidden bg-bg text-ink">
  <aside class="glass hidden w-60 shrink-0 flex-col border-r border-border/70 lg:flex">
    <div class="flex h-16 shrink-0 items-center px-5">
      <BrandMark size="md" />
    </div>

    <nav aria-label="เมนูหลัก" class="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-2">
      {#each items as item (item.view)}
        <button
          type="button"
          class="group relative flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-left text-sm font-medium {item.active
            ? 'nav-pill-active bg-accent-soft font-semibold text-accent'
            : 'text-muted hover:bg-bg/70 hover:text-ink'}"
          aria-current={item.active ? 'page' : undefined}
          onclick={() => navigate(item.view)}
        >
          {@render navIcon(item.view)}
          <span class="truncate">{item.label}</span>
        </button>
      {/each}
    </nav>

    <div class="flex shrink-0 items-center gap-3 border-t border-border/70 px-4 py-3.5">
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-surface"
        aria-hidden="true"
      >
        {initials}
      </span>
      <span class="min-w-0 flex-1">
        <span class="block truncate text-sm font-medium text-ink">{me.name}</span>
        <span class="block truncate text-xs text-muted">{deptLabel}</span>
      </span>
    </div>
  </aside>

  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <main class="min-h-0 min-w-0 flex-1 overflow-y-auto">
      {@render children()}
    </main>

    <nav
      aria-label="เมนูหลัก"
      class="glass shrink-0 border-t border-border/70 pb-[env(safe-area-inset-bottom,0px)] lg:hidden"
    >
      <div class="flex h-16 items-stretch px-2">
        {#each items as item (item.view)}
          <button
            type="button"
            class="flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-xs font-medium {item.active
              ? 'text-accent'
              : 'text-muted hover:text-ink'}"
            aria-current={item.active ? 'page' : undefined}
            onclick={() => navigate(item.view)}
          >
            <span
              class="flex h-8 w-14 items-center justify-center rounded-full transition-colors {item.active
                ? 'bg-accent-soft'
                : ''}"
            >
              {@render navIcon(item.view)}
            </span>
            <span class="max-w-full truncate">{item.label}</span>
          </button>
        {/each}
      </div>
    </nav>
  </div>
</div>

<style>
  .nav-pill-active {
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.55),
      0 1px 2px rgb(27 36 31 / 0.06);
  }

  main > :global(*) {
    animation: page-in 280ms var(--ease-out);
  }

  @keyframes page-in {
    from {
      opacity: 0;
      transform: translateY(10px);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  .nav-icon {
    overflow: visible;
  }

  .ni-dot {
    opacity: 0;
    transform-box: fill-box;
    transform-origin: center;
    transition: opacity 180ms ease;
  }

  .ni-check {
    stroke-dasharray: 20;
  }

  @media (prefers-reduced-motion: no-preference) {
    :global(button[aria-current='page']) .ni-dot {
      opacity: 1;
      animation: ni-bob 1.5s var(--ease-in-out) infinite;
    }

    :global(button[aria-current='page']) .ni-dot-2 {
      animation-delay: 0.16s;
    }

    :global(button[aria-current='page']) .ni-dot-3 {
      animation-delay: 0.32s;
    }

    :global(button[aria-current='page']) .ni-check,
    button:hover .ni-check {
      animation: ni-draw 520ms var(--ease-out) both;
    }

    :global(button[aria-current='page']) .ni-row-1 {
      animation: ni-row 1.7s var(--ease-in-out) infinite;
    }

    :global(button[aria-current='page']) .ni-row-2 {
      animation: ni-row 1.7s var(--ease-in-out) 0.35s infinite;
    }

    :global(button[aria-current='page']) .ni-row {
      transform-box: fill-box;
    }

    @media (hover: hover) and (pointer: fine) {
      button:hover .ni-dot {
        opacity: 1;
        animation: ni-bob 1.1s var(--ease-in-out) infinite;
      }

      button:hover .ni-dot-2 {
        animation-delay: 0.12s;
      }

      button:hover .ni-dot-3 {
        animation-delay: 0.24s;
      }

      button:hover .ni-row {
        animation: ni-row 1.2s var(--ease-in-out) infinite;
      }

      button:hover .ni-row-2 {
        animation-delay: 0.25s;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :global(button[aria-current='page']) .ni-dot {
      opacity: 1;
    }
  }

  @keyframes ni-bob {
    0%,
    55%,
    100% {
      transform: translateY(0);
      opacity: 0.6;
    }

    25% {
      transform: translateY(-2.4px);
      opacity: 1;
    }
  }

  @keyframes ni-draw {
    from {
      stroke-dashoffset: 20;
    }

    to {
      stroke-dashoffset: 0;
    }
  }

  @keyframes ni-row {
    0%,
    100% {
      opacity: 0.4;
    }

    45% {
      opacity: 1;
    }
  }
</style>
