<script lang="ts">
  import type { Transaction } from '../../domain/types';
  import { suppliers } from '../../state/app.svelte';
  import { nav } from '../../state/nav.svelte';
  import FieldTypeIcon from './FieldTypeIcon.svelte';
  import {
    formatBaht,
    formatThaiDate,
    transactionAttachmentCount,
    transactionStatusTone,
  } from './format';

  let {
    rows,
    showHeader = true,
  }: {
    rows: Transaction[];
    showHeader?: boolean;
  } = $props();

  const MOBILE_QUERY = '(max-width: 47.999rem)';
  const hasMatchMedia = typeof window !== 'undefined' && typeof window.matchMedia === 'function';

  let isMobile = $state(hasMatchMedia ? window.matchMedia(MOBILE_QUERY).matches : false);

  $effect(() => {
    if (!hasMatchMedia) return;
    const query = window.matchMedia(MOBILE_QUERY);
    const update = () => {
      isMobile = query.matches;
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  });

  const supplierNames = $derived(new Map(suppliers.map((supplier) => [supplier.id, supplier.name])));

  function supplierNameOf(tx: Transaction): string {
    return supplierNames.get(tx.supplierId) ?? 'ไม่ทราบซัพพลายเออร์';
  }

  function openTransaction(tx: Transaction): void {
    nav.activeTransactionId = tx.id;
  }

  function rowBorderClass(index: number, total: number): string {
    return index === total - 1 ? '' : 'border-b border-border';
  }
</script>

{#if isMobile}
  <ul
    class="flex min-w-0 flex-col gap-2 {showHeader ? '' : 'p-2'}"
    aria-label={showHeader ? 'รายการทรานแซกชัน' : undefined}
  >
    {#each rows as tx (tx.id)}
      <li class="min-w-0">
        <button
          type="button"
          class="card lift flex w-full min-w-0 flex-col gap-1.5 rounded-lg p-3 text-left {nav
            .activeTransactionId === tx.id
            ? 'border-accent bg-accent-soft'
            : ''}"
          aria-current={nav.activeTransactionId === tx.id ? 'true' : undefined}
          onclick={() => openTransaction(tx)}
        >
          <span class="flex min-w-0 items-center gap-2">
            <span class="shrink-0 font-mono text-xs font-medium text-muted">{tx.code}</span>
            <span
              class="tnum inline-flex shrink-0 items-center gap-1 text-xs text-muted"
              aria-label={`${transactionAttachmentCount(tx)} ไฟล์แนบ`}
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
                <path
                  d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"
                />
              </svg>
              <span>{transactionAttachmentCount(tx)}</span>
            </span>
            <span
              class="ml-auto inline-flex max-w-[60%] shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium {transactionStatusTone(
                tx.status,
              )}"
            >
              <span class="truncate">{tx.status}</span>
            </span>
          </span>
          <span class="text-sm font-semibold leading-5 text-ink [overflow-wrap:anywhere]"
            >{tx.title}</span
          >
          <span class="flex min-w-0 items-center gap-2">
            <span class="min-w-0 flex-1 truncate text-xs text-muted" title={supplierNameOf(tx)}
              >{supplierNameOf(tx)}</span
            >
            <span class="tnum shrink-0 text-sm font-semibold text-ink">{formatBaht(tx.total)}</span>
          </span>
        </button>
      </li>
    {/each}
  </ul>
{:else}
  <div
    class="min-w-0 {showHeader
      ? 'overflow-clip rounded-lg border border-border bg-surface'
      : ''}"
  >
    <table class="w-full border-separate border-spacing-0 text-left text-sm">
      {#if showHeader}
        <thead>
          <tr>
            <th
              scope="col"
              class="sticky top-0 z-10 rounded-tl-lg border-b border-border/70 bg-bg/90 px-3 py-2.5 text-xs font-medium text-muted"
            >
              <span class="inline-flex items-center gap-1.5"><FieldTypeIcon kind="text" />เลขที่</span>
            </th>
            <th
              scope="col"
              class="sticky top-0 z-10 hidden border-b border-border/70 bg-bg/90 px-3 py-2.5 text-xs font-medium text-muted xl:table-cell"
            >
              <span class="inline-flex items-center gap-1.5"><FieldTypeIcon kind="date" />วันที่</span>
            </th>
            <th
              scope="col"
              class="sticky top-0 z-10 border-b border-border/70 bg-bg/90 px-3 py-2.5 text-xs font-medium text-muted"
            >
              <span class="inline-flex items-center gap-1.5"><FieldTypeIcon kind="text" />รายการ</span>
            </th>
            <th
              scope="col"
              class="sticky top-0 z-10 border-b border-border/70 bg-bg/90 px-3 py-2.5 text-xs font-medium text-muted"
            >
              <span class="inline-flex items-center gap-1.5"><FieldTypeIcon kind="select" />ซัพพลายเออร์</span>
            </th>
            <th
              scope="col"
              class="sticky top-0 z-10 border-b border-border/70 bg-bg/90 px-3 py-2.5 text-xs font-medium text-muted"
            >
              <span class="inline-flex items-center gap-1.5"><FieldTypeIcon kind="select" />สถานะ</span>
            </th>
            <th
              scope="col"
              class="sticky top-0 z-10 border-b border-border/70 bg-bg/90 px-3 py-2.5 text-right text-xs font-medium text-muted"
            >
              <span class="inline-flex w-full items-center justify-end gap-1.5"><FieldTypeIcon kind="number" />ยอดรวม</span>
            </th>
            <th
              scope="col"
              class="sticky top-0 z-10 hidden rounded-tr-lg border-b border-border/70 bg-bg/90 px-3 py-2.5 text-right text-xs font-medium text-muted xl:table-cell"
            >
              <span class="inline-flex w-full items-center justify-end gap-1.5"><FieldTypeIcon kind="attach" />ไฟล์แนบ</span>
            </th>
          </tr>
        </thead>
      {/if}
      <tbody>
        {#each rows as tx, index (tx.id)}
          <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
          <tr
            class="cursor-pointer transition-colors hover:bg-accent-soft/40 {nav.activeTransactionId ===
            tx.id
              ? 'bg-accent-soft/60'
              : ''}"
            onclick={() => openTransaction(tx)}
          >
            <td
              class="whitespace-nowrap px-3 py-2.5 align-middle {rowBorderClass(index, rows.length)}"
            >
              <button
                type="button"
                class="rounded-sm font-mono text-xs font-medium text-muted transition-colors hover:text-accent max-lg:inline-flex max-lg:min-h-11 max-lg:min-w-11 max-lg:items-center max-lg:justify-center max-lg:px-1"
                aria-label={`เปิดรายละเอียด ${tx.code} ${tx.title}`}
                onclick={(event) => {
                  event.stopPropagation();
                  openTransaction(tx);
                }}
              >
                {tx.code}
              </button>
            </td>
            <td
              class="hidden whitespace-nowrap px-3 py-2.5 align-middle text-sm text-muted xl:table-cell {rowBorderClass(
                index,
                rows.length,
              )}"
            >
              <time class="tnum" datetime={tx.date}>{formatThaiDate(tx.date)}</time>
            </td>
            <td class="px-3 py-2.5 align-middle {rowBorderClass(index, rows.length)}">
              <span class="font-medium leading-5 text-ink [overflow-wrap:anywhere]">{tx.title}</span>
            </td>
            <td class="px-3 py-2.5 align-middle {rowBorderClass(index, rows.length)}">
              <span
                class="block max-w-[180px] truncate text-sm text-muted xl:max-w-[220px]"
                title={supplierNameOf(tx)}>{supplierNameOf(tx)}</span
              >
            </td>
            <td class="px-3 py-2.5 align-middle {rowBorderClass(index, rows.length)}">
              <span
                class="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium {transactionStatusTone(
                  tx.status,
                )}"
              >
                {tx.status}
              </span>
            </td>
            <td
              class="whitespace-nowrap px-3 py-2.5 text-right align-middle {rowBorderClass(
                index,
                rows.length,
              )}"
            >
              <span class="tnum text-sm font-semibold text-ink">{formatBaht(tx.total)}</span>
            </td>
            <td
              class="hidden whitespace-nowrap px-3 py-2.5 text-right align-middle xl:table-cell {rowBorderClass(
                index,
                rows.length,
              )}"
            >
              <span
                class="tnum inline-flex items-center justify-end gap-1 text-xs {transactionAttachmentCount(
                  tx,
                ) > 0
                  ? 'text-ink'
                  : 'text-muted'}"
                aria-label={`${transactionAttachmentCount(tx)} ไฟล์แนบ`}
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
                  <path
                    d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"
                  />
                </svg>
                <span>{transactionAttachmentCount(tx)}</span>
              </span>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}
