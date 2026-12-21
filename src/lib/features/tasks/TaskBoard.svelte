<script lang="ts">
  import type { Task, TaskStatus } from '../../domain/types';
  import { TASK_STATUSES, TASK_STATUS_LABEL } from '../../domain/types';
  import TaskCard from './TaskCard.svelte';
  import { sortTasksForBoard } from './taskUtils';

  let { tasks }: { tasks: Task[] } = $props();

  const STATUS_DOT: Record<TaskStatus, string> = {
    todo: 'bg-muted',
    doing: 'bg-accent',
    waiting: 'bg-warning',
    done: 'bg-ink/40',
  };

  const columns = $derived(
    TASK_STATUSES.map((status) => ({
      status,
      label: TASK_STATUS_LABEL[status],
      items: tasks.filter((task) => task.status === status).sort(sortTasksForBoard),
    })),
  );
</script>

<div class="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4 xl:gap-4">
  {#each columns as column (column.status)}
    <section
      class="flex min-w-0 flex-col rounded-3xl border border-border/70 bg-ink/[0.04]"
      aria-labelledby={`task-column-${column.status}`}
    >
      <header class="flex min-w-0 items-center gap-2 border-b border-border/70 px-4 py-3">
        <span
          class="size-2 shrink-0 rounded-full {STATUS_DOT[column.status]}"
          aria-hidden="true"
        ></span>
        <h2
          id={`task-column-${column.status}`}
          class="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold text-ink"
        >
          <span class="truncate">{column.label}</span>
          <span
            class="tnum shrink-0 rounded-full border border-border bg-surface px-1.5 py-px text-[11px] font-medium text-muted"
            >{column.items.length}</span
          >
        </h2>
      </header>

      <div class="flex min-w-0 flex-1 flex-col p-2.5">
        {#if column.items.length === 0}
          <p
            class="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted"
          >
            ไม่มีงานในสถานะนี้
          </p>
        {:else}
          <ul class="flex min-w-0 flex-col gap-2" aria-label={`งานในสถานะ${column.label}`}>
            {#each column.items as task (task.id)}
              <li class="min-w-0">
                <TaskCard {task} />
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </section>
  {/each}
</div>
