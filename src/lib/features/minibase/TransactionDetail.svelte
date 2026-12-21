<script lang="ts">
  import { tick } from 'svelte';
  import type { Attachment, Transaction } from '../../domain/types';
  import { suppliers, updateTransactionSupplier } from '../../state/app.svelte';
  import { nav } from '../../state/nav.svelte';
  import AttachmentViewer from './AttachmentViewer.svelte';
  import {
    formatBaht,
    formatThaiDate,
    transactionAttachmentCount,
    transactionStatusTone,
  } from './format';

  let { transaction }: { transaction: Transaction } = $props();

  let dialogEl: HTMLDialogElement | undefined = $state();
  let closeButton: HTMLButtonElement | undefined = $state();
  let viewerAttachment = $state<Attachment | null>(null);
  let supplierError = $state<string | null>(null);
  let pointerDownOnBackdrop = false;

  const supplier = $derived(
    suppliers.find((candidate) => candidate.id === transaction.supplierId) ?? null,
  );
  const attachmentTotal = $derived(transactionAttachmentCount(transaction));

  function close(): void {
    nav.activeTransactionId = null;
  }

  function openAttachment(attachment: Attachment): void {
    viewerAttachment = attachment;
  }

  function closeViewer(): void {
    viewerAttachment = null;
  }

  function handleSupplierChange(event: Event): void {
    const select = event.currentTarget as HTMLSelectElement;
    const nextSupplierId = select.value;
    if (nextSupplierId === transaction.supplierId) return;
    supplierError = null;
    try {
      updateTransactionSupplier(transaction.id, nextSupplierId);
    } catch {
      select.value = transaction.supplierId;
      supplierError = 'เปลี่ยนซัพพลายเออร์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
    }
  }

  function handleCancel(event: Event): void {
    event.preventDefault();
    close();
  }

  function handlePointerDown(event: PointerEvent): void {
    pointerDownOnBackdrop = event.target === dialogEl;
  }

  function handleDialogClick(event: MouseEvent): void {
    if (event.target !== dialogEl || !pointerDownOnBackdrop) return;
    pointerDownOnBackdrop = false;
    close();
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

  // Esc closes the sheet, unless the attachment viewer on top is handling it.
  $effect(() => {
    function handleKeydown(event: KeyboardEvent): void {
      if (event.key !== 'Escape') return;
      if (viewerAttachment) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    window.addEventListener('keydown', handleKeydown, true);
    return () => window.removeEventListener('keydown', handleKeydown, true);
  });
</script>

<!-- svelte-ignore a11y_no_redundant_roles -->
<dialog
  bind:this={dialogEl}
  class="tx-sheet"
  role="dialog"
  aria-modal="true"
  aria-labelledby="transaction-detail-heading"
  oncancel={handleCancel}
  onpointerdown={handlePointerDown}
  onclick={handleDialogClick}
>
  <div class="tx-sheet-panel">
    <header class="flex shrink-0 items-start gap-3 border-b border-border px-4 py-3 md:px-5">
      <div class="min-w-0 flex-1">
        <h2
          id="transaction-detail-heading"
          class="text-base font-semibold leading-6 text-ink [overflow-wrap:anywhere]"
        >
          {transaction.code} · {transaction.title}
        </h2>
        <div class="mt-2 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span
            class="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium {transactionStatusTone(
              transaction.status,
            )}"
          >
            {transaction.status}
          </span>
          <span class="tnum inline-flex shrink-0 items-center text-sm font-semibold text-ink">
            {formatBaht(transaction.total)}
          </span>
          <span class="inline-flex shrink-0 items-center gap-1 text-xs text-muted">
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
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
            </svg>
            <time class="tnum" datetime={transaction.date}>{formatThaiDate(transaction.date)}</time>
          </span>
        </div>
      </div>
      <button
        bind:this={closeButton}
        type="button"
        class="-mr-1 flex size-10 max-lg:size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-bg hover:text-ink"
        aria-label="ปิดรายละเอียดทรานแซกชัน"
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
        <section class="min-w-0" aria-labelledby="tx-supplier-heading">
          <h3 id="tx-supplier-heading" class="text-sm font-semibold text-ink">
            ข้อมูลทรานแซกชัน
          </h3>
          <div class="mt-2 min-w-0">
            <label for="tx-supplier-select" class="block text-sm font-medium text-ink"
              >ซัพพลายเออร์</label
            >
            <select
              id="tx-supplier-select"
              class="mt-1 min-h-10 max-lg:min-h-11 w-full min-w-0 rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink"
              value={transaction.supplierId}
              aria-describedby="tx-supplier-hint"
              onchange={handleSupplierChange}
            >
              {#each suppliers as option (option.id)}
                <option value={option.id}>{option.name}</option>
              {/each}
            </select>
            <p id="tx-supplier-hint" class="mt-1 text-xs text-muted">
              Selection field ดึงรายชื่อจาก Master · ซัพพลายเออร์{supplier
                ? ` (${supplier.code})`
                : ''}
            </p>
            {#if supplierError}
              <p class="mt-1 text-xs text-danger" role="alert">{supplierError}</p>
            {/if}
          </div>
        </section>

        <section class="min-w-0" aria-labelledby="tx-steps-heading">
          <div class="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <h3 id="tx-steps-heading" class="text-sm font-semibold text-ink">
              ขั้นตอน <span class="tnum text-xs font-medium text-muted"
                >({transaction.steps.length})</span
              >
            </h3>
            <span class="tnum text-xs text-muted">เอกสารแนบ {attachmentTotal} ไฟล์</span>
          </div>

          {#if transaction.steps.length === 0}
            <p
              class="mt-2 rounded-2xl border border-dashed border-border bg-bg px-3.5 py-3 text-sm text-muted"
            >
              ยังไม่มีขั้นตอนในทรานแซกชันนี้
            </p>
          {:else}
            <ol class="mt-3 flex min-w-0 flex-col gap-4">
              {#each transaction.steps as step, index (index)}
                <li class="relative min-w-0 pl-8">
                  <span
                    class="tnum absolute left-0 top-0 flex size-6 items-center justify-center rounded-full border border-border bg-bg text-[11px] font-medium text-muted"
                    aria-hidden="true">{index + 1}</span
                  >
                  {#if index < transaction.steps.length - 1}
                    <span
                      class="absolute bottom-[-1rem] left-[11px] top-7 w-px bg-border"
                      aria-hidden="true"
                    ></span>
                  {/if}
                  <div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span class="text-sm font-medium text-ink">{step.label}</span>
                    {#if step.date}
                      <time class="tnum text-xs text-muted" datetime={step.date}
                        >{formatThaiDate(step.date)}</time
                      >
                    {/if}
                  </div>

                  {#if step.attachments.length > 0}
                    <ul class="mt-2 flex min-w-0 flex-col gap-2">
                      {#each step.attachments as attachment (attachment.id)}
                        <li class="min-w-0">
                          <button
                            type="button"
                            class="flex min-h-12 w-full min-w-0 items-center gap-2.5 rounded-2xl border border-border/70 bg-bg px-3 py-2 text-left transition-colors hover:border-accent hover:bg-accent-soft/50"
                            aria-label={`เปิดดู ${attachment.name}`}
                            onclick={() => openAttachment(attachment)}
                          >
                            <span
                              class="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-accent"
                              aria-hidden="true"
                            >
                              {#if attachment.kind === 'quotation'}
                                <svg
                                  class="size-4"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  stroke-width="1.75"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  focusable="false"
                                >
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                                  <path d="M14 2v6h6M9 13h6M9 17h6" />
                                </svg>
                              {:else}
                                <svg
                                  class="size-4"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  stroke-width="1.75"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  focusable="false"
                                >
                                  <rect x="3" y="3" width="18" height="18" rx="2" />
                                  <circle cx="8.5" cy="8.5" r="1.5" />
                                  <path d="m21 15-5-5L5 21" />
                                </svg>
                              {/if}
                            </span>
                            <span class="min-w-0 flex-1">
                              <span class="block truncate text-sm font-medium text-ink"
                                >{attachment.name}</span
                              >
                              <span class="block truncate text-xs text-muted">
                                {attachment.kind === 'quotation' ? 'ใบเสนอราคา' : 'รูปภาพ'}{attachment.sizeLabel
                                  ? ` · ${attachment.sizeLabel}`
                                  : ''}{attachment.caption ? ` · ${attachment.caption}` : ''}
                              </span>
                            </span>
                            <svg
                              class="size-4 shrink-0 text-muted"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.75"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                              focusable="false"
                            >
                              <path d="m9 18 6-6-6-6" />
                            </svg>
                          </button>
                        </li>
                      {/each}
                    </ul>
                  {/if}
                </li>
              {/each}
            </ol>
          {/if}
        </section>
      </div>
    </div>
  </div>
</dialog>

{#if viewerAttachment}
  {#key viewerAttachment.id}
    <AttachmentViewer attachment={viewerAttachment} onClose={closeViewer} />
  {/key}
{/if}

<style>
  .tx-sheet {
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

  .tx-sheet::backdrop {
    background-color: color-mix(in srgb, var(--color-ink) 42%, transparent);
    -webkit-backdrop-filter: blur(3px);
    backdrop-filter: blur(3px);
    animation: tx-sheet-fade 160ms ease-out;
  }

  .tx-sheet-panel {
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
    animation: tx-sheet-in 280ms var(--ease-drawer);
  }

  @keyframes tx-sheet-in {
    from {
      transform: translateX(100%);
    }
    to {
      transform: translateX(0);
    }
  }

  @keyframes tx-sheet-fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @media (max-width: 47.999rem) {
    .tx-sheet {
      inset: 0;
      width: 100vw;
      max-width: 100vw;
    }

    .tx-sheet-panel {
      border-left: 0;
      border-radius: 0;
    }
  }
</style>
