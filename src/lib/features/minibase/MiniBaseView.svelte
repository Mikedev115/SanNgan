<script lang="ts">
  import { transactions } from '../../state/app.svelte';
  import { nav } from '../../state/nav.svelte';
  import GroupedTransactions from './GroupedTransactions.svelte';
  import SupplierMasterTable from './SupplierMasterTable.svelte';
  import TransactionDetail from './TransactionDetail.svelte';
  import TransactionTable from './TransactionTable.svelte';

  const heading = 'ฐานข้อมูล';
  const lead = 'ตารางทรานแซกชันและ Master ซัพพลายเออร์ พร้อมเอกสารแนบในแต่ละขั้นตอน';

  const TABS = [
    { key: 'transactions', label: 'ทรานแซกชัน' },
    { key: 'suppliers', label: 'Master · ซัพพลายเออร์' },
  ] as const;

  type TabKey = (typeof TABS)[number]['key'];

  const VIEW_MODES = [
    { key: 'table', label: 'ตาราง' },
    { key: 'grouped', label: 'จัดกลุ่มตามซัพพลายเออร์' },
  ] as const;

  type ViewMode = (typeof VIEW_MODES)[number]['key'];

  let tab = $state<TabKey>('transactions');
  let viewMode = $state<ViewMode>('table');

  const activeTransaction = $derived(
    transactions.find((tx) => tx.id === nav.activeTransactionId) ?? null,
  );

  function handleTabKeydown(event: KeyboardEvent, index: number): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const offset = event.key === 'ArrowRight' ? 1 : TABS.length - 1;
    const next = TABS[(index + offset) % TABS.length];
    tab = next.key;
    document.getElementById(`minibase-tab-${next.key}`)?.focus();
  }
</script>

<section
  class="flex w-full min-w-0 flex-col gap-5 px-4 py-6 md:px-7 xl:px-10"
  aria-labelledby="minibase-view-title"
>
  <header class="min-w-0">
    <h1
      id="minibase-view-title"
      class="text-3xl font-semibold tracking-tight text-ink md:text-4xl md:leading-tight"
    >
      {heading}
    </h1>
    <p class="mt-1.5 text-sm text-muted">{lead}</p>
  </header>

  <div
    class="segmented max-w-full self-start overflow-x-auto"
    role="tablist"
    aria-label="มุมมองฐานข้อมูล"
  >
    {#each TABS as item, index (item.key)}
      <button
        id={`minibase-tab-${item.key}`}
        type="button"
        role="tab"
        class="min-h-9 max-lg:min-h-11 px-4 py-1.5 text-sm"
        aria-selected={tab === item.key}
        aria-controls={`minibase-panel-${item.key}`}
        tabindex={tab === item.key ? 0 : -1}
        onclick={() => (tab = item.key)}
        onkeydown={(event) => handleTabKeydown(event, index)}
      >
        {item.label}
      </button>
    {/each}
  </div>

  {#if tab === 'transactions'}
    <div
      id="minibase-panel-transactions"
      class="flex min-w-0 flex-col gap-3"
      role="tabpanel"
      aria-labelledby="minibase-tab-transactions"
    >
      <div class="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div
          class="segmented min-w-0"
          role="group"
          aria-label="รูปแบบมุมมองทรานแซกชัน"
        >
          {#each VIEW_MODES as mode (mode.key)}
            <button
              type="button"
              class="inline-flex min-h-8 max-lg:min-h-11 min-w-0 items-center px-4 py-1.5 text-xs sm:text-sm"
              aria-pressed={viewMode === mode.key}
              onclick={() => (viewMode = mode.key)}
            >
              <span class="truncate">{mode.label}</span>
            </button>
          {/each}
        </div>

        <span
          class="tnum inline-flex shrink-0 items-center rounded-full border border-border/70 bg-surface px-3 py-1 text-xs font-medium text-muted"
        >
          {transactions.length} รายการ
        </span>
      </div>

      {#if viewMode === 'table'}
        <TransactionTable rows={transactions} />
      {:else}
        <GroupedTransactions />
      {/if}
    </div>
  {:else}
    <div
      id="minibase-panel-suppliers"
      class="min-w-0"
      role="tabpanel"
      aria-labelledby="minibase-tab-suppliers"
    >
      <SupplierMasterTable />
    </div>
  {/if}
</section>

{#if activeTransaction}
  {#key activeTransaction.id}
    <TransactionDetail transaction={activeTransaction} />
  {/key}
{/if}
