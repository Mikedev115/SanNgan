<script lang="ts">
  import { tick } from 'svelte';
  import type { Message } from '../../domain/types';
  import { CASE_TYPES } from '../../domain/types';
  import { NOW, createTaskFromMessage, me, messages, people, rooms } from '../../state/app.svelte';
  import { nav, navigate } from '../../state/nav.svelte';
  import { showToast } from '../../state/toast.svelte';
  import { bangkokDayKey, formatTime } from '../chat/format';

  interface FieldErrors {
    title?: string;
    assignee?: string;
    caseType?: string;
    dueDate?: string;
  }

  const TITLE_MAX_CHARS = 60;
  const DUE_TIME = '17:00:00+07:00';

  let dialogEl: HTMLDialogElement | undefined = $state();
  let titleInput: HTMLInputElement | undefined = $state();

  let title = $state('');
  let description = $state('');
  let assigneeId = $state('');
  let caseType = $state('');
  let dueDate = $state('');
  let errors = $state<FieldErrors>({});
  let submitError = $state<string | null>(null);
  let submitting = $state(false);
  let initializedKey: string | null = null;

  const draft = $derived(nav.taskDraft);
  const sourceMessage = $derived(
    draft ? (messages.find((message) => message.id === draft.messageId) ?? null) : null,
  );
  const open = $derived(draft !== null && sourceMessage !== null);

  const sourceRoom = $derived(
    sourceMessage ? (rooms.find((room) => room.id === sourceMessage.roomId) ?? null) : null,
  );
  const roomName = $derived(sourceRoom?.name ?? 'ไม่ทราบห้อง');

  // The demo's business clock (NOW) anchors "today" the same way chat day labels do.
  const todayKey = bangkokDayKey(NOW);
  const quickDates = [
    { key: 'today', label: 'วันนี้', value: todayKey },
    { key: 'tomorrow', label: 'พรุ่งนี้', value: shiftDayKey(todayKey, 1) },
    { key: 'three-days', label: 'อีก 3 วัน', value: shiftDayKey(todayKey, 3) },
  ];

  function shiftDayKey(dayKey: string, offsetDays: number): string {
    const [year, month, day] = dayKey.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day + offsetDays));
    const y = String(date.getUTCFullYear()).padStart(4, '0');
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function isValidDayKey(value: string): boolean {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return false;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day &&
      !Number.isNaN(Date.parse(`${value}T${DUE_TIME}`))
    );
  }

  function buildTitle(text: string): string {
    const chars = Array.from(text.replace(/\s+/g, ' ').trim());
    if (chars.length <= TITLE_MAX_CHARS) return chars.join('');
    return chars.slice(0, TITLE_MAX_CHARS).join('').trim();
  }

  function senderNameOf(message: Message): string {
    if (message.source === 'line') return message.authorName ?? 'ลูกค้า LINE';
    const person = message.authorId
      ? people.find((candidate) => candidate.id === message.authorId)
      : undefined;
    return person?.name ?? message.authorName ?? 'ไม่ทราบชื่อ';
  }

  function buildDescription(message: Message): string {
    const room = rooms.find((candidate) => candidate.id === message.roomId);
    const from = `จาก ${senderNameOf(message)} ใน ${room?.name ?? 'ไม่ทราบห้อง'} · ${formatTime(message.at)}`;
    return `${from}\n${message.text}`;
  }

  function clearError(field: keyof FieldErrors): void {
    if (errors[field]) errors = { ...errors, [field]: undefined };
  }

  function chooseQuickDate(value: string): void {
    dueDate = value;
    clearError('dueDate');
  }

  function closeDialog(): void {
    nav.taskDraft = null;
  }

  // Populate the form whenever a new draft opens; close silently if its message is gone.
  $effect(() => {
    const current = nav.taskDraft;
    if (!current) {
      initializedKey = null;
      return;
    }
    const message = messages.find((candidate) => candidate.id === current.messageId);
    if (!message) {
      initializedKey = null;
      nav.taskDraft = null;
      return;
    }
    const key = `${current.messageId}::${current.threadId ?? ''}`;
    if (key === initializedKey) return;
    initializedKey = key;
    const author = message.authorId
      ? people.find((person) => person.id === message.authorId)
      : undefined;
    title = buildTitle(message.text);
    description = buildDescription(message);
    assigneeId = author?.id ?? me.id;
    caseType = '';
    dueDate = '';
    errors = {};
    submitError = null;
    submitting = false;
  });

  // Open the native modal dialog, focus the first field, and restore focus on close.
  $effect(() => {
    const dialog = dialogEl;
    if (!open || !dialog) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    void tick().then(() => {
      if (dialog.open) titleInput?.focus();
    });
    return () => {
      previouslyFocused?.focus({ preventScroll: true });
    };
  });

  // Lock page scroll while the dialog is open.
  $effect(() => {
    if (!open) return;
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

  // Capture Esc before other window listeners (e.g. the thread panel) can react.
  $effect(() => {
    if (!open) return;
    function handleKeydown(event: KeyboardEvent): void {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      closeDialog();
    }
    window.addEventListener('keydown', handleKeydown, true);
    return () => window.removeEventListener('keydown', handleKeydown, true);
  });

  function handleCancel(event: Event): void {
    event.preventDefault();
    closeDialog();
  }

  function handleDialogClick(event: MouseEvent): void {
    if (event.target !== dialogEl) return;
    closeDialog();
  }

  async function handleSubmit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (submitting) return;
    const currentDraft = nav.taskDraft;
    if (!currentDraft || !sourceMessage) return;

    const nextErrors: FieldErrors = {};
    if (!title.trim()) nextErrors.title = 'กรุณากรอกชื่องาน';
    if (!people.some((person) => person.id === assigneeId)) {
      nextErrors.assignee = 'กรุณาเลือกผู้รับผิดชอบ';
    }
    if (!(CASE_TYPES as readonly string[]).includes(caseType)) {
      nextErrors.caseType = 'กรุณาเลือกประเภทเคส';
    }
    if (!dueDate) {
      nextErrors.dueDate = 'กรุณาเลือกเดดไลน์';
    } else if (!isValidDayKey(dueDate)) {
      nextErrors.dueDate = 'เดดไลน์ไม่ถูกต้อง กรุณาเลือกใหม่อีกครั้ง';
    }
    errors = nextErrors;
    submitError = null;
    if (Object.keys(nextErrors).length > 0) {
      await tick();
      dialogEl?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

    submitting = true;
    try {
      const task = createTaskFromMessage({
        messageId: currentDraft.messageId,
        threadId: currentDraft.threadId,
        title: title.trim(),
        assigneeId,
        caseType,
        dueAt: `${dueDate}T${DUE_TIME}`,
      });
      nav.taskDraft = null;
      showToast(`สร้างงาน ${task.code} แล้ว`, {
        actionLabel: 'ดูในบอร์ด',
        onAction: () => navigate('tasks'),
        duration: 6000,
      });
    } catch {
      submitError = 'สร้างงานไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
    } finally {
      submitting = false;
    }
  }
</script>

{#if draft && sourceMessage}
  <dialog
    bind:this={dialogEl}
    class="task-dialog"
    aria-modal="true"
    aria-labelledby="create-task-heading"
    oncancel={handleCancel}
    onclick={handleDialogClick}
  >
    <form class="task-panel" novalidate onsubmit={handleSubmit}>
      <header class="flex shrink-0 items-start gap-3 border-b border-border px-4 py-3 md:px-5">
        <div class="min-w-0 flex-1">
          <h2 id="create-task-heading" class="text-base font-semibold text-ink">
            สร้างงานจากข้อความ
          </h2>
          <p class="mt-0.5 truncate text-xs text-muted">
            {roomName}{#if draft.threadId}&nbsp;· จากเธรด{/if}
          </p>
        </div>
        <button
          type="button"
          class="-mr-1 flex size-9 max-lg:size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-bg hover:text-ink"
          aria-label="ปิดหน้าต่างสร้างงาน"
          onclick={closeDialog}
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

      <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 md:px-5">
        <div class="flex flex-col gap-4">
          <div>
            <label for="create-task-title" class="block text-sm font-medium text-ink">
              ชื่องาน<span class="text-danger" aria-hidden="true"> *</span>
            </label>
            <input
              bind:this={titleInput}
              id="create-task-title"
              type="text"
              bind:value={title}
              required
              class="mt-1 w-full max-lg:min-h-11 rounded-md border {errors.title
                ? 'border-danger'
                : 'border-border'} bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
              aria-invalid={errors.title ? 'true' : undefined}
              aria-describedby={errors.title ? 'create-task-title-error' : undefined}
              oninput={() => clearError('title')}
            />
            {#if errors.title}
              <p id="create-task-title-error" class="mt-1 text-xs text-danger" role="alert">
                {errors.title}
              </p>
            {/if}
          </div>

          <div>
            <label for="create-task-description" class="block text-sm font-medium text-ink">
              รายละเอียด
            </label>
            <textarea
              id="create-task-description"
              rows={3}
              readonly
              bind:value={description}
              class="mt-1 w-full resize-none rounded-md border border-border bg-bg px-3 py-2 text-sm leading-6 text-muted"
            ></textarea>
          </div>

          <div>
            <label for="create-task-assignee" class="block text-sm font-medium text-ink">
              ผู้รับผิดชอบ<span class="text-danger" aria-hidden="true"> *</span>
            </label>
            <select
              id="create-task-assignee"
              bind:value={assigneeId}
              required
              class="mt-1 w-full max-lg:min-h-11 rounded-md border {errors.assignee
                ? 'border-danger'
                : 'border-border'} bg-surface px-3 py-2 text-sm text-ink"
              aria-invalid={errors.assignee ? 'true' : undefined}
              aria-describedby={errors.assignee ? 'create-task-assignee-error' : undefined}
              onchange={() => clearError('assignee')}
            >
              {#each people as person (person.id)}
                <option value={person.id}>{person.name} · {person.role}</option>
              {/each}
            </select>
            {#if errors.assignee}
              <p id="create-task-assignee-error" class="mt-1 text-xs text-danger" role="alert">
                {errors.assignee}
              </p>
            {/if}
          </div>

          <div>
            <label for="create-task-case-type" class="block text-sm font-medium text-ink">
              ประเภทเคส<span class="text-danger" aria-hidden="true"> *</span>
            </label>
            <select
              id="create-task-case-type"
              bind:value={caseType}
              required
              class="mt-1 w-full max-lg:min-h-11 rounded-md border {errors.caseType
                ? 'border-danger'
                : 'border-border'} bg-surface px-3 py-2 text-sm text-ink"
              aria-invalid={errors.caseType ? 'true' : undefined}
              aria-describedby={errors.caseType ? 'create-task-case-type-error' : undefined}
              onchange={() => clearError('caseType')}
            >
              <option value="" disabled>เลือกประเภทเคส</option>
              {#each CASE_TYPES as type (type)}
                <option value={type}>{type}</option>
              {/each}
            </select>
            {#if errors.caseType}
              <p id="create-task-case-type-error" class="mt-1 text-xs text-danger" role="alert">
                {errors.caseType}
              </p>
            {/if}
          </div>

          <div>
            <label for="create-task-due" class="block text-sm font-medium text-ink">
              เดดไลน์<span class="text-danger" aria-hidden="true"> *</span>
            </label>
            <input
              id="create-task-due"
              type="date"
              bind:value={dueDate}
              required
              class="mt-1 w-full max-lg:min-h-11 rounded-md border {errors.dueDate
                ? 'border-danger'
                : 'border-border'} bg-surface px-3 py-2 text-sm text-ink"
              aria-invalid={errors.dueDate ? 'true' : undefined}
              aria-describedby={errors.dueDate ? 'create-task-due-error' : 'create-task-due-hint'}
              oninput={() => clearError('dueDate')}
            />
            <div
              class="mt-2 flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="เลือกเดดไลน์ล่วงหน้า"
            >
              {#each quickDates as quick (quick.key)}
                <button
                  type="button"
                  class="fchip inline-flex min-h-8 max-lg:min-h-11 items-center rounded-full px-3.5 py-1.5 text-xs font-medium"
                  aria-pressed={dueDate === quick.value}
                  onclick={() => chooseQuickDate(quick.value)}
                >
                  {quick.label}
                </button>
              {/each}
            </div>
            {#if errors.dueDate}
              <p id="create-task-due-error" class="mt-1 text-xs text-danger" role="alert">
                {errors.dueDate}
              </p>
            {:else}
              <p id="create-task-due-hint" class="mt-1 text-xs text-muted">กำหนดส่ง 17:00 น.</p>
            {/if}
          </div>
        </div>
      </div>

      <footer
        class="shrink-0 border-t border-border bg-surface px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] md:px-5"
      >
        {#if submitError}
          <p class="mb-2 text-xs text-danger" role="alert">{submitError}</p>
        {/if}
        <div class="flex items-center justify-end gap-2">
          <button
            type="button"
            class="btn-outline min-h-10 max-lg:min-h-11 rounded-full px-5 py-2 text-sm font-medium"
            onclick={closeDialog}
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            class="btn-primary min-h-10 max-lg:min-h-11 rounded-full px-5 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            disabled={submitting}
          >
            สร้างงาน
          </button>
        </div>
      </footer>
    </form>
  </dialog>
{/if}

<style>
  .task-dialog {
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--color-ink);
    width: min(520px, calc(100vw - 2rem));
    max-width: min(520px, calc(100vw - 2rem));
    max-height: 90dvh;
    margin: auto;
    overflow: visible;
  }

  .task-dialog::backdrop {
    background-color: color-mix(in srgb, var(--color-ink) 42%, transparent);
    -webkit-backdrop-filter: blur(3px);
    backdrop-filter: blur(3px);
    animation: task-backdrop-in 160ms ease-out;
  }

  .task-panel {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-height: 90dvh;
    overflow: hidden;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background-color: var(--color-surface);
    color: var(--color-ink);
    box-shadow: var(--shadow-pop);
    animation: task-dialog-in 220ms var(--ease-out);
  }

  .task-dialog[open] .task-panel {
    animation: task-dialog-in 220ms var(--ease-out);
  }

  @keyframes task-dialog-in {
    from {
      opacity: 0;
      transform: translateY(10px) scale(0.97);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  @keyframes task-backdrop-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @media (max-width: 47.999rem) {
    .task-dialog {
      width: 100%;
      max-width: 100%;
      margin: auto 0 0;
      top: auto;
      bottom: 0;
      left: 0;
      right: 0;
      max-height: 90dvh;
    }

    .task-panel {
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
      border-left: 0;
      border-right: 0;
      border-bottom: 0;
      animation: task-sheet-in 200ms ease-out;
    }

    .task-dialog[open] .task-panel {
      animation: task-sheet-in 200ms ease-out;
    }

    @keyframes task-sheet-in {
      from {
        transform: translateY(100%);
      }
      to {
        transform: translateY(0);
      }
    }
  }
</style>
