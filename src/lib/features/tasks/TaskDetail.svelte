<script lang="ts">
  import { tick } from 'svelte';
  import type { Task, TaskStatus } from '../../domain/types';
  import { CASE_TYPES, TASK_STATUSES, TASK_STATUS_LABEL } from '../../domain/types';
  import { NOW, addTaskComment, people, rooms, updateTask } from '../../state/app.svelte';
  import { nav, openChatAt } from '../../state/nav.svelte';
  import { avatarStyle, avatarTone, initials } from '../chat/format';
  import {
    dueAtFromDateInput,
    dueDateInputValue,
    formatCommentTime,
    formatTaskDueLabel,
    isTaskOverdue,
  } from './taskUtils';

  let { task }: { task: Task } = $props();

  let dialogEl: HTMLDialogElement | undefined = $state();
  let closeButton: HTMLButtonElement | undefined = $state();
  let commentListEl: HTMLUListElement | undefined = $state();
  let textareaEl: HTMLTextAreaElement | undefined = $state();

  let commentText = $state('');
  let commentError = $state<string | null>(null);
  let saveMessage = $state<string | null>(null);
  let saveError = $state<string | null>(null);
  let dueError = $state<string | null>(null);
  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  let pointerDownOnBackdrop = false;

  const overdue = $derived(isTaskOverdue(task, NOW));
  const dueLabel = $derived(formatTaskDueLabel(task, NOW));
  const dueValue = $derived(dueDateInputValue(task.dueAt));
  const sourceRoomName = $derived(
    task.sourceRoomId
      ? (rooms.find((room) => room.id === task.sourceRoomId)?.name ?? 'ไม่ทราบห้อง')
      : null,
  );
  const commentViews = $derived(
    task.comments.map((comment) => {
      const person = people.find((candidate) => candidate.id === comment.authorId);
      const name = person?.name ?? 'ไม่ทราบชื่อ';
      return {
        ...comment,
        name,
        tone: avatarStyle(avatarTone(comment.authorId, person?.color)),
      };
    }),
  );

  function close(): void {
    nav.activeTaskId = null;
  }

  function announceSaved(): void {
    saveMessage = 'บันทึกแล้ว';
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveMessage = null;
    }, 2000);
  }

  function patchTask(patch: Parameters<typeof updateTask>[1]): void {
    saveError = null;
    try {
      updateTask(task.id, patch);
      announceSaved();
    } catch {
      saveError = 'บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
    }
  }

  function handleStatusChange(event: Event): void {
    const value = (event.currentTarget as HTMLSelectElement).value as TaskStatus;
    if (value === task.status || !TASK_STATUSES.includes(value)) return;
    patchTask({ status: value });
  }

  function handleAssigneeChange(event: Event): void {
    const value = (event.currentTarget as HTMLSelectElement).value;
    if (value === task.assigneeId) return;
    patchTask({ assigneeId: value });
  }

  function handleCaseTypeChange(event: Event): void {
    const value = (event.currentTarget as HTMLSelectElement).value;
    if (value === task.caseType) return;
    patchTask({ caseType: value });
  }

  function handleDueChange(event: Event): void {
    const input = event.currentTarget as HTMLInputElement;
    const nextDueAt = dueAtFromDateInput(input.value);
    if (!nextDueAt) {
      dueError = 'กรุณาเลือกเดดไลน์ให้ถูกต้อง';
      input.value = dueValue;
      return;
    }
    dueError = null;
    if (nextDueAt === task.dueAt) return;
    patchTask({ dueAt: nextDueAt });
  }

  function goToSource(): void {
    if (!task.sourceRoomId) return;
    const target = {
      roomId: task.sourceRoomId,
      threadId: task.threadId ?? null,
      messageId: task.sourceMessageId ?? null,
    };
    nav.activeTaskId = null;
    openChatAt(target);
  }

  async function submitComment(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const text = commentText.trim();
    if (!text) {
      commentError = 'พิมพ์ความเห็นก่อนส่ง';
      textareaEl?.focus();
      return;
    }
    commentError = null;
    try {
      addTaskComment(task.id, text);
      commentText = '';
      await tick();
      commentListEl?.lastElementChild?.scrollIntoView({ block: 'nearest' });
    } catch {
      commentError = 'ส่งความเห็นไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
    }
  }

  // Open the native modal sheet, focus the close button, and restore focus on unmount.
  $effect(() => {
    const dialog = dialogEl;
    if (!dialog) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    void tick().then(() => {
      if (dialog.open) closeButton?.focus();
    });
    return () => {
      if (dialog.open) dialog.close();
      previouslyFocused?.focus({ preventScroll: true });
    };
  });

  // Lock page scroll while the sheet is open.
  $effect(() => {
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

  // Esc closes the sheet from anywhere, including form controls.
  $effect(() => {
    function handleKeydown(event: KeyboardEvent): void {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    window.addEventListener('keydown', handleKeydown, true);
    return () => window.removeEventListener('keydown', handleKeydown, true);
  });

  $effect(() => {
    return () => {
      if (saveTimer) clearTimeout(saveTimer);
    };
  });

  function handlePointerDown(event: PointerEvent): void {
    pointerDownOnBackdrop = event.target === dialogEl;
  }

  function handleDialogClick(event: MouseEvent): void {
    if (event.target !== dialogEl || !pointerDownOnBackdrop) return;
    pointerDownOnBackdrop = false;
    close();
  }

  function handleCancel(event: Event): void {
    event.preventDefault();
    close();
  }
</script>

<dialog
  bind:this={dialogEl}
  class="task-sheet"
  aria-modal="true"
  aria-labelledby="task-detail-heading"
  oncancel={handleCancel}
  onpointerdown={handlePointerDown}
  onclick={handleDialogClick}
>
  <div class="task-sheet-panel">
    <header class="flex shrink-0 items-start gap-3 border-b border-border px-4 py-3 md:px-5">
      <div class="min-w-0 flex-1">
        <div class="flex min-w-0 flex-wrap items-center gap-2">
          <span class="font-mono text-xs font-medium text-muted">{task.code}</span>
          {#if overdue}
            <span
              class="tnum shrink-0 rounded-full bg-danger/10 px-2 py-0.5 text-[11px] font-medium text-danger"
              >{dueLabel}</span
            >
          {/if}
        </div>
        <h2
          id="task-detail-heading"
          class="mt-1 text-base font-semibold leading-6 text-ink [overflow-wrap:anywhere]"
        >
          {task.title}
        </h2>
      </div>
      <button
        bind:this={closeButton}
        type="button"
        class="-mr-1 flex size-10 max-lg:size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-bg hover:text-ink"
        aria-label="ปิดรายละเอียดงาน"
        onclick={close}
      >
        <svg
          class="size-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </header>

    <div
      class="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] md:px-5"
    >
      <div class="flex min-w-0 flex-col gap-5">
        <section class="min-w-0" aria-labelledby="task-desc-heading">
          <h3 id="task-desc-heading" class="text-sm font-semibold text-ink">รายละเอียด</h3>
          <p class="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-ink [overflow-wrap:anywhere]"
            >{task.description?.trim() ? task.description : 'ไม่มีรายละเอียด'}</p
          >
        </section>

        <section class="min-w-0" aria-labelledby="task-source-heading">
          <h3 id="task-source-heading" class="text-sm font-semibold text-ink">ที่มาของงาน</h3>
          {#if task.sourceRoomId}
            <div
              class="mt-2 flex min-w-0 flex-col gap-2.5 rounded-2xl border border-border/70 bg-bg px-3.5 py-3"
            >
              <p class="min-w-0 truncate text-sm text-ink">จากแชท · {sourceRoomName}</p>
              <button
                type="button"
                class="btn-soft inline-flex min-h-10 max-lg:min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium"
                onclick={goToSource}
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
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
                </svg>
                <span>ไปที่ข้อความต้นทาง</span>
              </button>
            </div>
          {:else}
            <p class="mt-1.5 text-sm text-muted">งานนี้ไม่ได้สร้างจากข้อความในแชท</p>
          {/if}
        </section>

        <section class="min-w-0" aria-labelledby="task-fields-heading">
          <div class="flex min-w-0 items-center justify-between gap-2">
            <h3 id="task-fields-heading" class="text-sm font-semibold text-ink">ข้อมูลงาน</h3>
            <span class="text-xs font-medium text-accent" role="status" aria-live="polite"
              >{saveMessage ?? ''}</span
            >
          </div>

          <div class="mt-2 flex flex-col gap-3">
            <div class="min-w-0">
              <label for="task-detail-status" class="block text-sm font-medium text-ink"
                >สถานะ</label
              >
              <select
                id="task-detail-status"
                class="mt-1 min-h-10 max-lg:min-h-11 w-full min-w-0 rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink"
                value={task.status}
                onchange={handleStatusChange}
              >
                {#each TASK_STATUSES as status (status)}
                  <option value={status}>{TASK_STATUS_LABEL[status]}</option>
                {/each}
              </select>
            </div>

            <div class="min-w-0">
              <label for="task-detail-assignee" class="block text-sm font-medium text-ink"
                >ผู้รับผิดชอบ</label
              >
              <select
                id="task-detail-assignee"
                class="mt-1 min-h-10 max-lg:min-h-11 w-full min-w-0 rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink"
                value={task.assigneeId}
                onchange={handleAssigneeChange}
              >
                {#each people as person (person.id)}
                  <option value={person.id}>{person.name} · {person.role}</option>
                {/each}
              </select>
            </div>

            <div class="min-w-0">
              <label for="task-detail-case-type" class="block text-sm font-medium text-ink"
                >ประเภทเคส</label
              >
              <select
                id="task-detail-case-type"
                class="mt-1 min-h-10 max-lg:min-h-11 w-full min-w-0 rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink"
                value={task.caseType}
                onchange={handleCaseTypeChange}
              >
                {#each CASE_TYPES as type (type)}
                  <option value={type}>{type}</option>
                {/each}
              </select>
            </div>

            <div class="min-w-0">
              <label for="task-detail-due" class="block text-sm font-medium text-ink"
                >เดดไลน์</label
              >
              <input
                id="task-detail-due"
                type="date"
                class="mt-1 min-h-10 max-lg:min-h-11 w-full min-w-0 rounded-md border {dueError
                  ? 'border-danger'
                  : 'border-border'} bg-surface px-3 py-2 text-sm text-ink"
                value={dueValue}
                aria-invalid={dueError ? 'true' : undefined}
                aria-describedby={dueError ? 'task-detail-due-error' : 'task-detail-due-hint'}
                onchange={handleDueChange}
              />
              {#if dueError}
                <p id="task-detail-due-error" class="mt-1 text-xs text-danger" role="alert">
                  {dueError}
                </p>
              {:else}
                <p id="task-detail-due-hint" class="mt-1 text-xs text-muted">
                  กำหนดส่ง 17:00 น. ·
                  <span class="tnum {overdue ? 'font-medium text-danger' : ''}">{dueLabel}</span>
                </p>
              {/if}
            </div>
          </div>

          {#if saveError}
            <p class="mt-2 text-xs text-danger" role="alert">{saveError}</p>
          {/if}
        </section>

        <section class="min-w-0" aria-labelledby="task-comments-heading">
          <h3 id="task-comments-heading" class="text-sm font-semibold text-ink">
            ความเห็น
            <span class="tnum text-xs font-medium text-muted">({commentViews.length})</span>
          </h3>

          {#if commentViews.length === 0}
            <p
              class="mt-2 rounded-2xl border border-dashed border-border bg-bg px-3.5 py-3 text-sm text-muted"
            >
              ยังไม่มีความเห็น เพิ่มความเห็นแรกได้ด้านล่างนี้
            </p>
          {:else}
            <ul
              bind:this={commentListEl}
              class="mt-2 flex min-w-0 flex-col gap-2.5"
              aria-label="ความเห็นในงาน"
            >
              {#each commentViews as comment (comment.id)}
                <li
                  class="flex min-w-0 gap-2.5 rounded-2xl border border-border/70 bg-bg px-3.5 py-3"
                >
                  <span
                    class="flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
                    style={comment.tone}
                    aria-hidden="true">{initials(comment.name)}</span
                  >
                  <div class="min-w-0 flex-1">
                    <div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span class="truncate text-sm font-semibold text-ink">{comment.name}</span>
                      <time class="tnum ml-auto shrink-0 text-xs text-muted" datetime={comment.at}
                        >{formatCommentTime(comment.at, NOW)}</time
                      >
                    </div>
                    <p
                      class="mt-0.5 whitespace-pre-wrap text-sm leading-6 text-ink [overflow-wrap:anywhere]"
                    >
                      {comment.text}
                    </p>
                  </div>
                </li>
              {/each}
            </ul>
          {/if}

          <form class="mt-3 flex min-w-0 flex-col gap-2" novalidate onsubmit={submitComment}>
            <label for="task-comment-input" class="sr-only">เพิ่มความเห็น</label>
            <textarea
              bind:this={textareaEl}
              id="task-comment-input"
              rows={2}
              bind:value={commentText}
              placeholder="พิมพ์ความเห็น..."
              class="w-full min-w-0 resize-y rounded-md border border-border bg-surface px-3 py-2 text-sm leading-6 text-ink placeholder:text-muted"
              aria-invalid={commentError ? 'true' : undefined}
              aria-describedby={commentError ? 'task-comment-error' : undefined}
              oninput={() => {
                if (commentError) commentError = null;
              }}
            ></textarea>
            {#if commentError}
              <p id="task-comment-error" class="text-xs text-danger" role="alert">{commentError}</p>
            {/if}
            <div class="flex justify-end">
              <button
                type="submit"
                class="btn-primary inline-flex min-h-10 max-lg:min-h-11 items-center justify-center rounded-full px-5 py-2 text-sm font-semibold"
              >
                ส่งความเห็น
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  </div>
</dialog>

<style>
  .task-sheet {
    position: fixed;
    inset: 0 0 0 auto;
    margin: 0;
    padding: 0;
    border: 0;
    width: min(420px, 100vw);
    max-width: 100vw;
    height: 100dvh;
    max-height: 100dvh;
    background: transparent;
    color: var(--color-ink);
    overflow: visible;
  }

  .task-sheet::backdrop {
    background-color: color-mix(in srgb, var(--color-ink) 42%, transparent);
    -webkit-backdrop-filter: blur(3px);
    backdrop-filter: blur(3px);
    animation: task-sheet-fade 160ms ease-out;
  }

  .task-sheet-panel {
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
    animation: task-sheet-in 280ms var(--ease-drawer);
  }

  @keyframes task-sheet-in {
    from {
      transform: translateX(100%);
    }
    to {
      transform: translateX(0);
    }
  }

  @keyframes task-sheet-fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @media (max-width: 47.999rem) {
    .task-sheet {
      inset: 0;
      width: 100vw;
      max-width: 100vw;
    }

    .task-sheet-panel {
      border-left: 0;
      border-radius: 0;
    }
  }
</style>
