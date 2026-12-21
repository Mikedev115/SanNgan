<script lang="ts">
  import type { Transaction } from '../../domain/types';
  import { transactionsGroupedBySupplier } from '../../state/app.svelte';
  import TransactionTable from './TransactionTable.svelte';
  import { formatBaht } from './format';

  let { rows }: { rows: Transaction[] } = $props();

  const groups = $derived(transactionsGroupedBySupplier(rows));
</script>

{#if groups.length === 0}
  <div
    class="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-surface px-4 py-10 text-center"
  >
    <p class="text-sm font-medium text-ink">ยังไม่มีทรานแซกชัน</p>
    <p class="text-sm text-muted">รายการที่เพิ่มในฐานข้อมูลจะถูกจัดกลุ่มตามซัพพลายเออร์ที่นี่</p>
  </div>
{:else}
  <div class="flex min-w-0 flex-col gap-3">
    {#each groups as group (group.supplier.id)}
      <section
        class="min-w-0 overflow-hidden rounded-lg border border-border bg-surface"
        aria-labelledby={`supplier-group-${group.supplier.id}`}
      >
        <header
          class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border bg-bg/60 px-3 py-2.5"
        >
          <div class="min-w-0 flex-1 basis-48">
            <h2
              id={`supplier-group-${group.supplier.id}`}
              class="text-sm font-semibold leading-5 text-ink [overflow-wrap:anywhere]"
            >
              {group.supplier.name}
            </h2>
            <p class="mt-0.5 font-mono text-[11px] text-muted">{group.supplier.code}</p>
          </div>
          <div class="flex shrink-0 flex-wrap items-center gap-x-2.5 gap-y-1">
            <span
              class="tnum inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-muted"
            >
              {group.rows.length} รายการ
            </span>
            <span class="tnum shrink-0 whitespace-nowrap text-sm font-semibold text-ink">
              ยอดรวม {formatBaht(group.total)}
            </span>
          </div>
        </header>

        <TransactionTable rows={group.rows} showHeader={false} />
      </section>
    {/each}
  </div>
{/if}
