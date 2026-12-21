<script lang="ts">
  import { suppliers, transactions } from '../../state/app.svelte';
  import FieldTypeIcon from './FieldTypeIcon.svelte';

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

  const rows = $derived(
    suppliers.map((supplier) => ({
      supplier,
      count: transactions.filter((tx) => tx.supplierId === supplier.id).length,
    })),
  );
</script>

{#if isMobile}
  <ul class="flex min-w-0 flex-col gap-2" aria-label="รายชื่อซัพพลายเออร์">
    {#each rows as row (row.supplier.id)}
      <li class="card min-w-0 rounded-lg p-3">
        <div class="flex min-w-0 items-center justify-between gap-2">
          <span class="font-mono text-xs font-medium text-muted">{row.supplier.code}</span>
          <span
            class="tnum shrink-0 whitespace-nowrap rounded-full border border-border bg-bg px-2 py-0.5 text-[11px] font-medium text-muted"
          >
            {row.count} รายการ
          </span>
        </div>
        <p class="mt-1 text-sm font-semibold leading-5 text-ink [overflow-wrap:anywhere]">
          {row.supplier.name}
        </p>
        {#if row.supplier.category}
          <p class="mt-0.5 text-xs text-muted">{row.supplier.category}</p>
        {/if}
        <dl class="mt-2.5 flex min-w-0 flex-col gap-1.5 text-sm">
          <div class="flex min-w-0 gap-2">
            <dt class="w-20 shrink-0 text-xs leading-5 text-muted">ผู้ติดต่อ</dt>
            <dd class="min-w-0 flex-1 text-sm leading-5 text-ink [overflow-wrap:anywhere]">
              {row.supplier.contactName}
            </dd>
          </div>
          <div class="flex min-w-0 gap-2">
            <dt class="w-20 shrink-0 text-xs leading-5 text-muted">เบอร์</dt>
            <dd class="tnum min-w-0 flex-1 text-sm leading-5 text-ink">{row.supplier.phone}</dd>
          </div>
        </dl>
      </li>
    {/each}
  </ul>
{:else}
  <div class="min-w-0 overflow-clip rounded-lg border border-border bg-surface">
    <table class="w-full border-separate border-spacing-0 text-left text-sm">
      <thead>
        <tr>
          <th
            scope="col"
            class="sticky top-0 z-10 rounded-tl-lg border-b border-border/70 bg-bg/90 px-3 py-2.5 text-xs font-medium text-muted"
          >
            <span class="inline-flex items-center gap-1.5"><FieldTypeIcon kind="text" />รหัส</span>
          </th>
          <th
            scope="col"
            class="sticky top-0 z-10 border-b border-border/70 bg-bg/90 px-3 py-2.5 text-xs font-medium text-muted"
          >
            <span class="inline-flex items-center gap-1.5"><FieldTypeIcon kind="text" />ชื่อ</span>
          </th>
          <th
            scope="col"
            class="sticky top-0 z-10 border-b border-border/70 bg-bg/90 px-3 py-2.5 text-xs font-medium text-muted"
          >
            <span class="inline-flex items-center gap-1.5"><FieldTypeIcon kind="text" />ผู้ติดต่อ</span>
          </th>
          <th
            scope="col"
            class="sticky top-0 z-10 border-b border-border/70 bg-bg/90 px-3 py-2.5 text-xs font-medium text-muted"
          >
            <span class="inline-flex items-center gap-1.5"><FieldTypeIcon kind="text" />เบอร์</span>
          </th>
          <th
            scope="col"
            class="sticky top-0 z-10 rounded-tr-lg border-b border-border/70 bg-bg/90 px-3 py-2.5 text-right text-xs font-medium text-muted"
          >
            <span class="inline-flex w-full items-center justify-end gap-1.5"><FieldTypeIcon kind="number" />จำนวนรายการ</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {#each rows as row, index (row.supplier.id)}
          <tr class="align-middle">
            <td
              class="whitespace-nowrap px-3 py-2.5 align-middle {index === rows.length - 1
                ? ''
                : 'border-b border-border'}"
            >
              <span class="font-mono text-xs font-medium text-muted">{row.supplier.code}</span>
            </td>
            <td
              class="px-3 py-2.5 align-middle {index === rows.length - 1
                ? ''
                : 'border-b border-border'}"
            >
              <span class="block font-medium leading-5 text-ink [overflow-wrap:anywhere]"
                >{row.supplier.name}</span
              >
              {#if row.supplier.category}
                <span class="mt-0.5 block text-xs leading-4 text-muted">{row.supplier.category}</span>
              {/if}
            </td>
            <td
              class="px-3 py-2.5 align-middle {index === rows.length - 1
                ? ''
                : 'border-b border-border'}"
            >
              <span class="block text-sm text-ink [overflow-wrap:anywhere]"
                >{row.supplier.contactName}</span
              >
            </td>
            <td
              class="whitespace-nowrap px-3 py-2.5 align-middle {index === rows.length - 1
                ? ''
                : 'border-b border-border'}"
            >
              <span class="tnum text-sm text-ink">{row.supplier.phone}</span>
            </td>
            <td
              class="whitespace-nowrap px-3 py-2.5 text-right align-middle {index === rows.length - 1
                ? ''
                : 'border-b border-border'}"
            >
              <span class="tnum text-sm font-semibold text-ink">{row.count}</span>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}
