<script lang="ts">
  import { suppliers, transactions } from '../../state/app.svelte';
  import { nav } from '../../state/nav.svelte';
  import HelpPopover from '../../ui/HelpPopover.svelte';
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

  const MINIBASE_HELP = [
    { term: 'ทรานแซกชัน', text: 'ตารางรายการสั่งซื้อ/ขาย พร้อมยอดรวมและสถานะ' },
    { term: 'Master', text: 'ตารางซัพพลายเออร์ที่คอลัมน์ "ซัพพลายเออร์" อ้างอิงอยู่' },
    { term: 'ตาราง / จัดกลุ่ม', text: 'สลับระหว่างตารางปกติกับมุมมองจัดกลุ่มตามซัพพลายเออร์' },
    { term: 'ค้นหา', text: 'กรองด้วยเลขที่ รายการ ซัพพลายเออร์ หรือสถานะ' },
    { term: 'คลิกแถว', text: 'เปิดรายละเอียด เปลี่ยนซัพพลายเออร์ และดูไฟล์แนบ' },
  ];

  let tab = $state<TabKey>('transactions');
  let viewMode = $state<ViewMode>('table');
  let query = $state('');

  const supplierNames = $derived(new Map(suppliers.map((s) => [s.id, s.name])));
  const filteredTransactions = $derived.by(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return transactions;
    return transactions.filter((tx) => {
      const supplierName = supplierNames.get(tx.supplierId) ?? '';
      return (
        tx.code.toLowerCase().includes(needle) ||
        tx.title.toLowerCase().includes(needle) ||
        tx.status.toLowerCase().includes(needle) ||
        supplierName.toLowerCase().includes(needle)
      );
    });
  });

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
  class="flex w-full min-w-0 flex-col gap-4 px-4 py-4 md:px-6"
  aria-labelledby="minibase-view-title"
>
  <header class="min-w-0">
    <div class="flex min-w-0 items-center gap-2">
      <h1 id="minibase-view-title" class="text-xl font-semibold tracking-tight text-ink">
        {heading}
      </h1>
      <HelpPopover
        title="ฐานข้อมูล"
        intro="ตารางทรานแซกชันและ Master ซัพพลายเออร์ พร้อมเอกสารแนบในแต่ละขั้นตอน"
        items={MINIBASE_HELP}
      />
    </div>
    <p class="mt-1 text-[13px] text-muted">{lead}</p>
  </header>

  <div
    class="flex min-w-0 items-center gap-1 border-b border-border"
    role="tablist"
    aria-label="มุมมองฐานข้อมูล"
  >
    {#each TABS as item, index (item.key)}
      <button
        id={`minibase-tab-${item.key}`}
        type="button"
        role="tab"
        class="-mb-px min-h-9 max-lg:min-h-11 border-b-2 px-3 py-1.5 text-[13px] font-medium whitespace-nowrap {tab ===
        item.key
          ? 'border-accent text-ink'
          : 'border-transparent text-muted hover:text-ink'}"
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
              class="inline-flex min-h-8 max-lg:min-h-11 min-w-0 items-center px-2.5 py-1 text-xs"
              aria-pressed={viewMode === mode.key}
              onclick={() => (viewMode = mode.key)}
            >
              <span class="truncate">{mode.label}</span>
            </button>
          {/each}
        </div>

        <input
          type="search"
          bind:value={query}
          placeholder="ค้นหาเลขที่ / รายการ / ซัพพลายเออร์"
          aria-label="ค้นหาทรานแซกชัน"
          class="h-8 min-w-0 flex-1 basis-44 rounded-md border border-border bg-surface px-2.5 text-xs text-ink placeholder:text-muted max-lg:h-11"
        />

        <span class="tnum shrink-0 text-xs text-muted">
          {filteredTransactions.length} รายการ
        </span>
      </div>

      {#if filteredTransactions.length === 0}
        <p
          class="rounded-lg border border-dashed border-border bg-surface px-4 py-8 text-center text-[13px] text-muted"
        >
          ไม่พบรายการที่ค้นหา
        </p>
      {:else if viewMode === 'table'}
        <TransactionTable rows={filteredTransactions} />
      {:else}
        <GroupedTransactions rows={filteredTransactions} />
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
