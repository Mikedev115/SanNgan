<script lang="ts">
  import { tick } from 'svelte';
  import type { Task } from '../../domain/types';
  import { overdueTasks, tasks } from '../../state/app.svelte';
  import { nav } from '../../state/nav.svelte';
  import AiChaserPanel from '../chaser/AiChaserPanel.svelte';
  import TaskBoard from './TaskBoard.svelte';
  import TaskDetail from './TaskDetail.svelte';
  import { sortTasksForBoard } from './taskUtils';

  type TaskFilter = 'all' | 'overdue';

  const heading = 'งาน';
  const lead = 'ติดตามงานที่สร้างจากข้อความในแชทและงานค้างทั้งหมดในที่เดียว';

  const filters: readonly { key: TaskFilter; label: string }[] = [
    { key: 'all', label: 'ทั้งหมด' },
    { key: 'overdue', label: 'เลยกำหนด' },
  ];

  let filter = $state<TaskFilter>('all');
  let sheetOpen = $state(false);
  let sheetEl: HTMLDialogElement | undefined = $state();
  let sheetPointerDownOnBackdrop = false;

  const overdue = $derived(overdueTasks());
  const overdueIds = $derived(new Set(overdue.map((task) => task.id)));
  const counts = $derived<Record<TaskFilter, number>>({
    all: tasks.length,
    overdue: overdue.length,
  });
  const visibleTasks = $derived<Task[]>(
    filter === 'overdue'
      ? tasks.filter((task) => overdueIds.has(task.id)).sort(sortTasksForBoard)
      : [...tasks].sort(sortTasksForBoard),
  );
  const activeTask = $derived(tasks.find((task) => task.id === nav.activeTaskId) ?? null);

  function openSheet(): void {
    sheetOpen = true;
  }

  function closeSheet(): void {
    sheetOpen = false;
  }

  function handleSheetCancel(event: Event): void {
    event.preventDefault();
    closeSheet();
  }

  function handleSheetPointerDown(event: PointerEvent): void {
    sheetPointerDownOnBackdrop = event.target === sheetEl;
  }

  function handleSheetClick(event: MouseEvent): void {
    if (event.target !== sheetEl || !sheetPointerDownOnBackdrop) return;
    sheetPointerDownOnBackdrop = false;
    closeSheet();
  }

  // Open the native modal sheet, focus its close button, and restore focus on unmount.
  $effect(() => {
    if (!sheetOpen) return;
    const dialog = sheetEl;
    if (!dialog) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    void tick().then(() => {
      if (dialog.open) {
        dialog.querySelector<HTMLButtonElement>('button[aria-label="ปิดแผง AI Chaser"]')?.focus();
      }
    });
    return () => {
      if (dialog.open) dialog.close();
      previouslyFocused?.focus({ preventScroll: true });
    };
  });

  // Lock page scroll while the sheet is open.
  $effect(() => {
    if (!sheetOpen) return;
    const root = document.documentElement;
    const body = document.body;
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    root.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previousRootOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  });

  // Esc closes the sheet from anywhere, including controls inside it.
  $effect(() => {
    if (!sheetOpen) return;
    function handleKeydown(event: KeyboardEvent): void {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      closeSheet();
    }
    window.addEventListener('keydown', handleKeydown, true);
    return () => window.removeEventListener('keydown', handleKeydown, true);
  });
</script>

<section
  class="flex w-full min-w-0 flex-col gap-5 px-4 py-6 md:px-7 xl:px-10"
  aria-labelledby="tasks-view-title"
>
  <header class="flex min-w-0 flex-col gap-3.5">
    <div class="flex min-w-0 flex-wrap items-start justify-between gap-3">
      <div class="min-w-0 flex-1 basis-56">
        <h1
          id="tasks-view-title"
          class="text-3xl font-semibold tracking-tight text-ink md:text-4xl md:leading-tight"
        >
          {heading}
        </h1>
        <p class="mt-1.5 text-sm text-muted">{lead}</p>
      </div>

      <button
        type="button"
        class="btn-soft inline-flex min-h-10 max-lg:min-h-11 shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium xl:hidden"
        aria-haspopup="dialog"
        aria-expanded={sheetOpen}
        onclick={openSheet}
      >
        <svg
          class="size-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <span class="whitespace-nowrap">AI Chaser ({overdue.length})</span>
      </button>
    </div>

    <div class="flex min-w-0 flex-wrap items-center gap-2" role="group" aria-label="ตัวกรองงาน">
      {#each filters as item (item.key)}
        <button
          type="button"
          class="fchip inline-flex min-h-9 max-lg:min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium"
          aria-pressed={filter === item.key}
          onclick={() => (filter = item.key)}
        >
          <span class="whitespace-nowrap">{item.label}</span>
          <span class="count tnum rounded-full px-1.5 text-[11px]">{counts[item.key]}</span>
        </button>
      {/each}
    </div>
  </header>

  <div class="flex min-w-0 flex-1 items-start gap-4 xl:gap-5">
    <div class="min-w-0 flex-1">
      {#if visibleTasks.length === 0}
        <div
          class="flex flex-col items-center justify-center gap-1.5 rounded-3xl border border-dashed border-border bg-surface px-4 py-12 text-center"
        >
          <p class="text-sm font-medium text-ink">ไม่มีงานที่เลยกำหนดในขณะนี้</p>
          <p class="text-sm text-muted">งานที่ยังไม่เสร็จและพ้นกำหนดส่งจะแสดงที่นี่</p>
          <button
            type="button"
            class="btn-soft mt-2 inline-flex min-h-9 max-lg:min-h-11 items-center rounded-full px-4 py-1.5 text-sm font-medium"
            onclick={() => (filter = 'all')}
          >
            แสดงงานทั้งหมด
          </button>
        </div>
      {:else}
        <TaskBoard tasks={visibleTasks} />
      {/if}
    </div>

    <aside class="hidden w-80 shrink-0 xl:block" aria-label="แผง AI Chaser">
      <div
        class="sticky top-5 -mx-1 max-h-[calc(100dvh-2.5rem)] overflow-y-auto px-1 pb-2"
      >
        <AiChaserPanel />
      </div>
    </aside>
  </div>
</section>

{#if sheetOpen}
  <!-- svelte-ignore a11y_no_redundant_roles -->
  <dialog
    bind:this={sheetEl}
    class="chaser-sheet"
    role="dialog"
    aria-modal="true"
    aria-label="AI Chaser"
    oncancel={handleSheetCancel}
    onpointerdown={handleSheetPointerDown}
    onclick={handleSheetClick}
  >
    <div class="chaser-sheet-panel">
      <div
        class="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]"
      >
        <AiChaserPanel onSelect={closeSheet} onClose={closeSheet} />
      </div>
    </div>
  </dialog>
{/if}

{#if activeTask}
  {#key activeTask.id}
    <TaskDetail task={activeTask} />
  {/key}
{/if}

<style>
  .chaser-sheet {
    position: fixed;
    inset: 0 0 0 auto;
    margin: 0;
    padding: 0;
    border: 0;
    width: min(390px, 100vw);
    max-width: 100vw;
    height: 100dvh;
    max-height: 100dvh;
    background: transparent;
    color: var(--color-ink);
    overflow: visible;
  }

  .chaser-sheet::backdrop {
    background-color: color-mix(in srgb, var(--color-ink) 42%, transparent);
    -webkit-backdrop-filter: blur(3px);
    backdrop-filter: blur(3px);
    animation: chaser-sheet-fade 160ms ease-out;
  }

  .chaser-sheet-panel {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100dvh;
    max-height: 100dvh;
    overflow: hidden;
    border-left: 1px solid var(--color-border);
    border-radius: var(--radius-xl) 0 0 var(--radius-xl);
    background-color: var(--color-surface);
    color: var(--color-ink);
    box-shadow: var(--shadow-pop);
    animation: chaser-sheet-in 280ms var(--ease-drawer);
  }

  @keyframes chaser-sheet-in {
    from {
      transform: translateX(100%);
    }
    to {
      transform: translateX(0);
    }
  }

  @keyframes chaser-sheet-fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @media (max-width: 47.999rem) {
    .chaser-sheet {
      inset: 0;
      width: 100vw;
      max-width: 100vw;
    }

    .chaser-sheet-panel {
      border-left: 0;
      border-radius: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .chaser-sheet::backdrop,
    .chaser-sheet-panel {
      animation: none;
    }
  }
</style>
