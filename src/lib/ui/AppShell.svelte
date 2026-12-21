<script lang="ts">
  import type { Snippet } from 'svelte';
  import BrandMark from '../brand/BrandMark.svelte';
  import type { Dept, ViewKey } from '../domain/types';
  import { me, rooms } from '../state/app.svelte';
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
  const unreadTotal = $derived(rooms.reduce((sum, room) => sum + room.unreadCount, 0));
  const items = $derived(
    NAV_ITEMS.map((item) => ({
      ...item,
      active: nav.view === item.view,
      badge: item.view === 'chat' ? unreadTotal : 0,
    })),
  );
</script>

<!-- Nav icons answer on hover only: the chat dots bob once, the task check redraws,
     and the database rows pulse once. Active state stays still. -->
{#snippet navIcon(view: ViewKey)}
  {#if view === 'chat'}
    <svg
      class="nav-icon size-[18px] shrink-0"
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
      class="nav-icon size-[18px] shrink-0"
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
      class="nav-icon size-[18px] shrink-0"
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
  <aside class="hidden w-52 shrink-0 flex-col border-r border-border bg-bg lg:flex">
    <div class="flex h-14 shrink-0 items-center px-4">
      <BrandMark size="md" />
    </div>

    <nav aria-label="เมนูหลัก" class="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-2">
      {#each items as item (item.view)}
        <button
          type="button"
          class="group relative flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] font-medium {item.active
            ? 'bg-accent-soft font-semibold text-accent'
            : 'text-muted hover:bg-ink/5 hover:text-ink'}"
          aria-current={item.active ? 'page' : undefined}
          onclick={() => navigate(item.view)}
        >
          {@render navIcon(item.view)}
          <span class="truncate">{item.label}</span>
          {#if item.badge > 0}
            <span class="tnum ml-auto rounded-full bg-accent px-1.5 text-[10px] font-semibold leading-4 text-surface" aria-hidden="true">{item.badge}</span>
          {/if}
        </button>
      {/each}
    </nav>

    <div class="flex shrink-0 items-center gap-2.5 border-t border-border px-3 py-3">
      <span
        class="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-surface"
        aria-hidden="true"
      >
        {initials}
      </span>
      <span class="min-w-0 flex-1">
        <span class="block truncate text-[13px] font-medium text-ink">{me.name}</span>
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
      class="shrink-0 border-t border-border bg-surface pb-[env(safe-area-inset-bottom,0px)] lg:hidden"
    >
      <div class="flex h-14 items-stretch px-2">
        {#each items as item (item.view)}
          <button
            type="button"
            class="flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium {item.active
              ? 'text-accent'
              : 'text-muted hover:text-ink'}"
            aria-current={item.active ? 'page' : undefined}
            onclick={() => navigate(item.view)}
          >
            <span
              class="flex h-7 w-12 items-center justify-center rounded-md transition-colors {item.active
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
  main > :global(*) {
    animation: page-in 160ms ease-out;
  }

  @keyframes page-in {
    from {
      opacity: 0;
      transform: translateY(4px);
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
    transition: opacity 150ms ease;
  }

  .ni-check {
    stroke-dasharray: 20;
  }

  @media (prefers-reduced-motion: no-preference) {
    :global(button[aria-current='page']) .ni-dot {
      opacity: 1;
    }

    :global(button[aria-current='page']) .ni-check,
    button:hover .ni-check {
      animation: ni-draw 420ms var(--ease-out) both;
    }

    @media (hover: hover) and (pointer: fine) {
      button:hover .ni-dot {
        opacity: 1;
        animation: ni-bob 700ms var(--ease-out) 1;
      }

      button:hover .ni-dot-2 {
        animation-delay: 70ms;
      }

      button:hover .ni-dot-3 {
        animation-delay: 140ms;
      }

      button:hover .ni-row {
        animation: ni-row 800ms var(--ease-out) 1;
      }

      button:hover .ni-row-2 {
        animation-delay: 120ms;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :global(button[aria-current='page']) .ni-dot {
      opacity: 1;
    }
  }

  @keyframes ni-bob {
    0% {
      transform: translateY(0);
      opacity: 0.55;
    }

    45% {
      transform: translateY(-2px);
      opacity: 1;
    }

    100% {
      transform: translateY(0);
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
    0% {
      opacity: 0.35;
    }

    55%,
    100% {
      opacity: 1;
    }
  }
</style>
