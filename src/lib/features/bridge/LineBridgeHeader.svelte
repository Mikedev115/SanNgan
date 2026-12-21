<script lang="ts">
  import type { Room } from '../../domain/types';
  import { avatarStyle, avatarTone, roomInitials } from '../chat/format';

  let { room, onBack }: { room: Room; onBack?: () => void } = $props();

  const cleanName = $derived(room.name.replace(/^(?:LINE\s*·\s*)+/u, ''));
  const title = $derived(`LINE · ${cleanName}`);
  const memberCount = $derived(room.lineMemberCount ?? room.memberIds.length);
  const roomTone = $derived(avatarStyle(avatarTone(room.id)));
</script>

<header
  class="glass flex min-w-0 shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border/70 px-3 py-2.5 md:px-4"
>
  {#if onBack}
    <button
      type="button"
      class="flex size-9 max-lg:size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-bg hover:text-ink"
      aria-label="กลับไปรายการแชท"
      onclick={onBack}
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
        <path d="m15 18-6-6 6-6" />
      </svg>
    </button>
  {/if}
  <span
    class="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1 ring-ink/5"
    style={roomTone}
    aria-hidden="true">{roomInitials(room.name)}</span
  >
  <div class="min-w-[9rem] flex-1">
    <h2 class="truncate text-base font-semibold text-ink">{title}</h2>
    <p class="truncate text-xs text-muted">{memberCount} สมาชิก</p>
  </div>
  <span
    class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-accent/20 bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent"
  >
    <span class="size-2 shrink-0 rounded-full bg-accent motion-safe:animate-pulse" aria-hidden="true"></span>
    <span class="whitespace-nowrap">Bridge เชื่อมต่อ</span>
  </span>
</header>
<div
  class="min-w-0 shrink-0 border-b border-border/70 bg-bg px-3 py-1.5 text-xs leading-4 text-muted md:px-4"
>
  <p class="min-w-0 [overflow-wrap:anywhere]">
    ข้อความจาก LINE ถูกดึงเข้าที่นี่ · ตอบกลับผ่าน Bridge
  </p>
</div>
