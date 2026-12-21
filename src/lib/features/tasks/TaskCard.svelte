<script lang="ts">
  import type { Task } from '../../domain/types';
  import { NOW, people, rooms, updateTask } from '../../state/app.svelte';
  import { nav } from '../../state/nav.svelte';
  import { avatarStyle, avatarTone, initials } from '../chat/format';
  import { formatTaskDueLabel, isTaskOverdue } from './taskUtils';

  let { task }: { task: Task } = $props();

  const assignee = $derived(people.find((person) => person.id === task.assigneeId));
  const assigneeName = $derived(assignee?.name ?? 'ไม่ทราบชื่อ');
  const assigneeTone = $derived(avatarStyle(avatarTone(task.assigneeId, assignee?.color)));
  const sourceRoomName = $derived(
    task.sourceRoomId
      ? (rooms.find((room) => room.id === task.sourceRoomId)?.name ?? 'ไม่ทราบห้อง')
      : null,
  );
  const overdue = $derived(isTaskOverdue(task, NOW));
  const dueLabel = $derived(formatTaskDueLabel(task, NOW));
  const active = $derived(nav.activeTaskId === task.id);
  const done = $derived(task.status === 'done');

  function openTask(): void {
    nav.activeTaskId = task.id;
  }

  function toggleDone(): void {
    updateTask(task.id, { status: done ? 'todo' : 'done' });
  }
</script>

<div
  class="card lift flex w-full min-w-0 gap-2.5 rounded-lg p-3 {active
    ? 'border-accent bg-accent-soft'
    : ''}"
>
  <button
    type="button"
    class="mt-px flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors {done
      ? 'border-accent bg-accent text-surface'
      : 'border-border-strong bg-surface text-transparent hover:border-accent hover:text-accent'}"
    aria-pressed={done}
    aria-label={done
      ? `เปิดงาน ${task.code} อีกครั้ง`
      : `ทำเครื่องหมายว่างาน ${task.code} เสร็จแล้ว`}
    onclick={toggleDone}
  >
    <svg
      class="size-3.5"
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
  </button>

  <button
    type="button"
    class="flex min-w-0 flex-1 flex-col gap-1.5 text-left"
    aria-current={active ? 'true' : undefined}
    onclick={openTask}
  >
    <span class="flex min-w-0 items-center gap-2">
      <span class="shrink-0 font-mono text-[11px] font-medium tracking-tight text-muted"
        >{task.code}</span
      >
      {#if sourceRoomName}
        <span
          class="inline-flex min-w-0 items-center gap-1 rounded-sm bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium text-accent"
        >
          <svg
            class="size-3 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
          </svg>
          <span class="truncate">จากแชท · {sourceRoomName}</span>
        </span>
      {/if}
    </span>

    <span
      class="text-sm font-semibold leading-5 [overflow-wrap:anywhere] {done
        ? 'text-muted line-through'
        : 'text-ink'}">{task.title}</span
    >

    <span class="flex min-w-0 flex-wrap items-center gap-1.5">
      <span
        class="inline-flex max-w-full items-center rounded-full border border-border bg-bg px-2 py-0.5 text-[11px] font-medium text-muted"
      >
        <span class="truncate">{task.caseType}</span>
      </span>
    </span>

    <span class="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
      <span class="flex min-w-0 flex-1 items-center gap-1.5">
        <span
          class="flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold"
          style={assigneeTone}
          aria-hidden="true">{initials(assigneeName)}</span
        >
        <span class="truncate text-xs text-muted">{assigneeName}</span>
      </span>
      <span
        class="tnum flex shrink-0 items-center gap-1 text-xs {overdue
          ? 'font-medium text-danger'
          : 'text-muted'}"
      >
        <svg
          class="size-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          {#if overdue}
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
          {:else}
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          {/if}
        </svg>
        <span>{dueLabel}</span>
      </span>
    </span>
  </button>
</div>
