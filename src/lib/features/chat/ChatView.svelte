<script lang="ts">
  import type { FilterKey, Room } from '../../domain/types';
  import { markRoomRead, rooms, threads, visibleRooms } from '../../state/app.svelte';
  import { nav } from '../../state/nav.svelte';
  import HelpPopover from '../../ui/HelpPopover.svelte';
  import { FILTER_OPTIONS } from './filters';
  import ChatPane from './ChatPane.svelte';
  import FilterRail from './FilterRail.svelte';
  import RoomList from './RoomList.svelte';
  import ThreadPanel from './ThreadPanel.svelte';

  const CHAT_HELP_INTRO =
    'กล่องข้อความรวมของทีม — เลือกตัวกรองด้านซ้ายเพื่อกรองห้อง แล้วเลือกห้องเพื่ออ่านหรือตอบกลับ';
  const CHAT_HELP = [
    ...FILTER_OPTIONS.map((option) => ({
      term: option.label,
      text: `${option.title} — ${option.hint}`,
    })),
    { term: 'ดูเธอ', text: 'เปิดเธรดของข้อความนั้นเพื่อคุยต่อโดยไม่ตีกับแชทหลัก' },
    { term: 'สร้างงาน', text: 'แปลงข้อความเป็นการ์ดงานไปที่หน้า "งาน"' },
    { term: 'LINE Bridge', text: 'ห้องจากกลุ่ม LINE — ตอบกลับผ่าน Bridge ได้จากช่องพิมพ์' },
  ];

  const DESKTOP_QUERY = '(min-width: 75rem)';
  const MOBILE_QUERY = '(max-width: 47.999rem)';

  const hasMatchMedia =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function';

  let isDesktop = $state(hasMatchMedia ? window.matchMedia(DESKTOP_QUERY).matches : true);
  let isMobile = $state(hasMatchMedia ? window.matchMedia(MOBILE_QUERY).matches : false);

  $effect(() => {
    if (!hasMatchMedia) return;
    const desktopQuery = window.matchMedia(DESKTOP_QUERY);
    const mobileQuery = window.matchMedia(MOBILE_QUERY);
    const update = () => {
      isDesktop = desktopQuery.matches;
      isMobile = mobileQuery.matches;
    };
    update();
    desktopQuery.addEventListener('change', update);
    mobileQuery.addEventListener('change', update);
    return () => {
      desktopQuery.removeEventListener('change', update);
      mobileQuery.removeEventListener('change', update);
    };
  });

  let activeFilter = $state<FilterKey>('all');

  const counts = $derived<Record<FilterKey, number>>({
    all: visibleRooms('all').length,
    unread: visibleRooms('unread').length,
    direct: visibleRooms('direct').length,
    mentions: visibleRooms('mentions').length,
    threads: visibleRooms('threads').length,
  });
  const filteredRooms = $derived(visibleRooms(activeFilter));
  const activeRoom: Room | null = $derived(rooms.find((room) => room.id === nav.activeRoomId) ?? null);
  const activeThread = $derived(
    nav.activeThreadId
      ? (threads.find((thread) => thread.id === nav.activeThreadId) ?? null)
      : null,
  );

  $effect(() => {
    const threadId = nav.activeThreadId;
    if (!threadId) return;
    if (!threads.some((thread) => thread.id === threadId)) {
      nav.activeThreadId = null;
    }
  });

  function openRoom(roomId: string): void {
    nav.activeRoomId = roomId;
    nav.activeThreadId = null;
    markRoomRead(roomId);
  }

  function closeThread(): void {
    nav.activeThreadId = null;
  }

  function selectFilter(filter: FilterKey): void {
    activeFilter = filter;
    if (!isDesktop) return;
    const list = visibleRooms(filter);
    if (list.length === 0) return;
    if (!nav.activeRoomId || !list.some((room) => room.id === nav.activeRoomId)) {
      nav.activeRoomId = list[0].id;
    }
  }

  $effect(() => {
    if (!isDesktop || nav.activeRoomId) return;
    const list = visibleRooms(activeFilter);
    if (list.length > 0) nav.activeRoomId = list[0].id;
  });
</script>

<section class="flex h-full min-h-0 min-w-0 flex-col bg-bg" aria-label="แชท">
  <h1 class="sr-only">แชท</h1>

  {#if isMobile}
    <div
      class="thin-scroll flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-border bg-bg px-3 py-2"
      role="group"
      aria-label="ตัวกรองแชท"
    >
      {#each FILTER_OPTIONS as option (option.key)}
        <button
          type="button"
          class="fchip inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium"
          aria-pressed={activeFilter === option.key}
          onclick={() => selectFilter(option.key)}
        >
          <span class="whitespace-nowrap">{option.label}</span>
          <span class="count tnum rounded-full px-1.5 text-[10px]">{counts[option.key]}</span>
        </button>
      {/each}
    </div>
  {/if}

  <div class="flex min-h-0 min-w-0 flex-1">
    {#if !isMobile}
      <FilterRail active={activeFilter} {counts} onSelect={selectFilter} />
    {/if}

    {#if !isMobile || !nav.activeRoomId}
      <div
        class="flex min-h-0 min-w-0 flex-1 flex-col border-r border-border bg-surface md:w-60 md:flex-none xl:w-[232px] min-[1360px]:w-[248px]"
      >
        <div class="flex shrink-0 items-center justify-between gap-2 border-b border-border px-3 py-2">
          <h2 class="text-[13px] font-semibold text-ink">
            ห้องแชท <span class="tnum font-normal text-muted">· {filteredRooms.length}</span>
          </h2>
          <HelpPopover title="แชท" intro={CHAT_HELP_INTRO} items={CHAT_HELP} align="right" />
        </div>
        <RoomList
          rooms={filteredRooms}
          activeRoomId={nav.activeRoomId}
          filter={activeFilter}
          onSelect={openRoom}
        />
      </div>
    {/if}

    {#if !isMobile || nav.activeRoomId}
      <div class="relative min-h-0 min-w-0 flex-1">
        <ChatPane
          room={activeRoom}
          onBack={isMobile ? () => (nav.activeRoomId = null) : undefined}
        />
        {#if !isDesktop && !isMobile && activeThread}
          <div class="absolute inset-0 z-30 flex min-w-0 justify-end">
            <button
              type="button"
              tabindex="-1"
              class="absolute inset-0 h-full w-full cursor-default bg-ink/35"
              aria-label="ปิดเธรด"
              data-thread-backdrop
              onclick={closeThread}
            ></button>
            <div
              class="relative flex h-full w-[372px] max-w-[90%] min-w-0 flex-col border-l border-border bg-surface shadow-pop"
            >
              <ThreadPanel modal />
            </div>
          </div>
        {/if}
      </div>
    {/if}

    {#if isDesktop && activeThread}
      <div
        class="flex min-h-0 w-[344px] min-w-0 shrink-0 flex-col border-l border-border bg-surface"
      >
        <ThreadPanel />
      </div>
    {/if}
  </div>

  {#if isMobile && activeThread}
    <div
      class="fixed inset-0 z-40 flex h-dvh w-full min-w-0 flex-col overflow-hidden bg-surface"
    >
      <ThreadPanel modal />
    </div>
  {/if}
</section>

<style>
  .thin-scroll {
    scrollbar-width: thin;
    scrollbar-color: var(--color-border) transparent;
  }

  .thin-scroll::-webkit-scrollbar {
    height: 4px;
  }

  .thin-scroll::-webkit-scrollbar-thumb {
    border-radius: 9999px;
    background-color: var(--color-border);
  }
</style>
