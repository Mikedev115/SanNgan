<script lang="ts">
  import { tick } from 'svelte';
  import type { Attachment } from '../../domain/types';
  import { formatBaht, formatNumber, formatThaiDate } from './format';

  let { attachment, onClose }: { attachment: Attachment; onClose: () => void } = $props();

  let dialogEl: HTMLDialogElement | undefined = $state();
  let closeButton: HTMLButtonElement | undefined = $state();
  let pointerDownOnBackdrop = false;

  const quotation = $derived(attachment.quotation ?? null);
  const isPhoto = $derived(attachment.kind === 'photo');
  const kindLabel = $derived(attachment.kind === 'quotation' ? 'ใบเสนอราคา' : 'รูปภาพ');

  const photoScene = $derived.by<'mower' | 'slip' | 'parts'>(() => {
    const haystack =
      `${attachment.name} ${attachment.caption ?? ''} ${attachment.photo?.alt ?? ''}`.toLowerCase();
    if (haystack.includes('สลิป') || haystack.includes('transfer')) return 'slip';
    if (haystack.includes('อะไหล่') || haystack.includes('spare')) return 'parts';
    return 'mower';
  });

  // A4-ish quotation sheet geometry (viewBox 720 × 1018).
  const Q_ROWS_TOP = 300;
  const Q_ROW_HEIGHT = 36;

  function qRowBaseline(index: number): number {
    return Q_ROWS_TOP + index * Q_ROW_HEIGHT + 24;
  }

  function qRowBottom(index: number): number {
    return Q_ROWS_TOP + (index + 1) * Q_ROW_HEIGHT;
  }

  function qTotalTop(itemCount: number): number {
    return Q_ROWS_TOP + itemCount * Q_ROW_HEIGHT + 24;
  }

  function handleCancel(event: Event): void {
    event.preventDefault();
    onClose();
  }

  function handlePointerDown(event: PointerEvent): void {
    pointerDownOnBackdrop = event.target === dialogEl;
  }

  function handleDialogClick(event: MouseEvent): void {
    if (event.target !== dialogEl || !pointerDownOnBackdrop) return;
    pointerDownOnBackdrop = false;
    onClose();
  }

  // Open the native modal dialog, focus the close button, and restore focus on close.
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
      if (previouslyFocused?.isConnected) previouslyFocused.focus({ preventScroll: true });
    };
  });

  // Lock page scroll while the viewer is open.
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

  // Esc closes the viewer before the parent transaction sheet reacts.
  $effect(() => {
    function handleKeydown(event: KeyboardEvent): void {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    }
    window.addEventListener('keydown', handleKeydown, true);
    return () => window.removeEventListener('keydown', handleKeydown, true);
  });
</script>

<!-- svelte-ignore a11y_no_redundant_roles -->
<dialog
  bind:this={dialogEl}
  class="viewer-dialog {!quotation ? 'is-photo' : ''}"
  role="dialog"
  aria-modal="true"
  aria-labelledby="attachment-viewer-heading"
  oncancel={handleCancel}
  onpointerdown={handlePointerDown}
  onclick={handleDialogClick}
>
  <div class="viewer-panel">
    <header class="flex shrink-0 items-start gap-3 border-b border-border/70 px-4 py-3 md:px-5">
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-bg text-accent"
        aria-hidden="true"
      >
        {#if attachment.kind === 'quotation'}
          <svg
            class="size-5"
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
            class="size-5"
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
      <div class="min-w-0 flex-1">
        <h2
          id="attachment-viewer-heading"
          class="truncate text-sm font-semibold text-ink md:text-base"
        >
          {attachment.name}
        </h2>
        <p class="mt-0.5 truncate text-xs text-muted">
          {kindLabel}{attachment.sizeLabel ? ` · ${attachment.sizeLabel}` : ''}{attachment.caption
            ? ` · ${attachment.caption}`
            : ''}
        </p>
      </div>
      <button
        bind:this={closeButton}
        type="button"
        class="-mr-1 flex size-10 max-lg:size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-bg hover:text-ink"
        aria-label="ปิดตัวดูไฟล์แนบ"
        onclick={onClose}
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

    <div class="viewer-body min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain bg-bg p-3 md:p-5">
      {#if quotation}
        <svg
          class="mx-auto block h-auto w-full min-w-[560px] max-w-[720px] rounded-lg shadow-pop"
          viewBox="0 0 720 1018"
          role="img"
          aria-label={`ใบเสนอราคา ${quotation.docNumber} จาก ${quotation.seller} ถึง ${quotation.customer} ยอดรวม ${formatBaht(quotation.total)}`}
        >
          <rect x="0" y="0" width="720" height="1018" rx="3" class="fill-surface" />
          <rect
            x="0.5"
            y="0.5"
            width="719"
            height="1017"
            rx="3"
            fill="none"
            class="stroke-border"
            stroke-width="1"
          />
          <rect x="0" y="0" width="720" height="10" class="fill-accent" />

          <text x="52" y="66" font-size="17" font-weight="600" class="fill-ink"
            >{quotation.seller}</text
          >
          <text x="52" y="88" font-size="11" class="fill-muted">เอกสารเสนอราคาสินค้า</text>
          <text x="668" y="68" text-anchor="end" font-size="32" font-weight="700" class="fill-ink"
            >ใบเสนอราคา</text
          >
          <text
            x="668"
            y="90"
            text-anchor="end"
            font-size="10"
            letter-spacing="2.4"
            class="fill-muted">QUOTATION</text
          >

          <text x="52" y="122" font-size="11" class="fill-muted">เลขที่เอกสาร</text>
          <text x="52" y="144" font-size="16" font-weight="600" class="fill-ink font-mono"
            >{quotation.docNumber}</text
          >
          <text x="668" y="122" text-anchor="end" font-size="11" class="fill-muted">วันที่</text>
          <text x="668" y="144" text-anchor="end" font-size="14" class="fill-ink"
            >{formatThaiDate(quotation.date)}</text
          >
          <line x1="52" y1="164" x2="668" y2="164" class="stroke-border" stroke-width="1" />

          <rect
            x="44"
            y="182"
            width="304"
            height="64"
            rx="8"
            class="fill-bg stroke-border"
            stroke-width="1"
          />
          <text x="60" y="204" font-size="11" class="fill-muted">ผู้ขาย</text>
          <text x="60" y="228" font-size="15" font-weight="600" class="fill-ink"
            >{quotation.seller}</text
          >
          <rect
            x="372"
            y="182"
            width="304"
            height="64"
            rx="8"
            class="fill-bg stroke-border"
            stroke-width="1"
          />
          <text x="388" y="204" font-size="11" class="fill-muted">ลูกค้า</text>
          <text x="388" y="228" font-size="15" font-weight="600" class="fill-ink"
            >{quotation.customer}</text
          >

          <rect x="44" y="266" width="632" height="34" rx="4" class="fill-accent-soft" />
          <text x="64" y="288" text-anchor="middle" font-size="12" font-weight="600" class="fill-ink"
            >ลำดับ</text
          >
          <text x="96" y="288" font-size="12" font-weight="600" class="fill-ink">รายการ</text>
          <text x="462" y="288" text-anchor="end" font-size="12" font-weight="600" class="fill-ink"
            >จำนวน</text
          >
          <text x="566" y="288" text-anchor="end" font-size="12" font-weight="600" class="fill-ink"
            >ราคาต่อหน่วย</text
          >
          <text x="664" y="288" text-anchor="end" font-size="12" font-weight="600" class="fill-ink"
            >จำนวนเงิน</text
          >

          {#each quotation.items as item, index (index)}
            <text
              x="64"
              y={qRowBaseline(index)}
              text-anchor="middle"
              font-size="13"
              class="tnum fill-muted">{index + 1}</text
            >
            <text x="96" y={qRowBaseline(index)} font-size="14.5" class="fill-ink"
              >{item.name}</text
            >
            <text
              x="462"
              y={qRowBaseline(index)}
              text-anchor="end"
              font-size="14"
              class="tnum fill-ink">{formatNumber(item.qty)}</text
            >
            <text
              x="566"
              y={qRowBaseline(index)}
              text-anchor="end"
              font-size="14"
              class="tnum fill-ink">{formatNumber(item.unitPrice)}</text
            >
            <text
              x="664"
              y={qRowBaseline(index)}
              text-anchor="end"
              font-size="14.5"
              font-weight="600"
              class="tnum fill-ink">{formatNumber(item.amount)}</text
            >
            {#if index < quotation.items.length - 1}
              <line
                x1="52"
                y1={qRowBottom(index)}
                x2="668"
                y2={qRowBottom(index)}
                class="stroke-border"
                stroke-width="1"
              />
            {/if}
          {/each}
          {#if quotation.items.length > 0}
            <line
              x1="52"
              y1={qRowBottom(quotation.items.length - 1)}
              x2="668"
              y2={qRowBottom(quotation.items.length - 1)}
              class="stroke-border"
              stroke-width="1"
            />
          {/if}

          <rect
            x="404"
            y={qTotalTop(quotation.items.length)}
            width="272"
            height="52"
            rx="8"
            class="fill-accent-soft"
          />
          <text
            x="424"
            y={qTotalTop(quotation.items.length) + 31}
            font-size="13"
            font-weight="500"
            class="fill-accent">รวมทั้งสิ้น</text
          >
          <text
            x="656"
            y={qTotalTop(quotation.items.length) + 33}
            text-anchor="end"
            font-size="20"
            font-weight="700"
            class="tnum fill-accent">{formatBaht(quotation.total)}</text
          >

          <line x1="64" y1="896" x2="260" y2="896" class="stroke-border" stroke-width="1.5" />
          <text x="162" y="920" text-anchor="middle" font-size="12" class="fill-muted"
            >ผู้เสนอราคา</text
          >
          <text x="162" y="942" text-anchor="middle" font-size="11" class="fill-muted"
            >{quotation.seller}</text
          >
          <line x1="460" y1="896" x2="656" y2="896" class="stroke-border" stroke-width="1.5" />
          <text x="558" y="920" text-anchor="middle" font-size="12" class="fill-muted"
            >ผู้อนุมัติ / ผู้สั่งซื้อ</text
          >
          <text x="558" y="942" text-anchor="middle" font-size="11" class="fill-muted"
            >{quotation.customer}</text
          >

          <text x="52" y="994" font-size="10" class="fill-muted">{quotation.docNumber}</text>
          <text x="668" y="994" text-anchor="end" font-size="10" class="fill-muted">หน้า 1 / 1</text>
        </svg>
      {:else if isPhoto}
        <figure class="mx-auto flex w-full max-w-[640px] min-w-0 flex-col">
          <div class="overflow-hidden rounded-2xl border border-border/70 bg-bg shadow-card">
            <svg
              viewBox="0 0 640 420"
              class="block h-auto w-full"
              role="img"
              aria-label={attachment.photo?.alt ?? attachment.caption ?? attachment.name}
            >
              <rect width="640" height="420" class="fill-bg" />
              <rect x="0" y="300" width="640" height="120" class="fill-ink" fill-opacity="0.06" />

              {#if photoScene === 'slip'}
                <rect
                  x="178"
                  y="28"
                  width="284"
                  height="364"
                  rx="16"
                  class="fill-surface stroke-border"
                  stroke-width="2"
                />
                <path d="M178 44a16 16 0 0 1 16-16h252a16 16 0 0 1 16 16v46H178Z" class="fill-accent" />
                <rect x="206" y="50" width="112" height="12" rx="6" class="fill-surface" fill-opacity="0.9" />
                <rect x="206" y="70" width="74" height="8" rx="4" class="fill-surface" fill-opacity="0.55" />
                <circle cx="428" cy="64" r="16" class="fill-surface" fill-opacity="0.9" />
                <circle cx="428" cy="64" r="8" class="fill-accent" />
                {#each [124, 160, 196] as y}
                  <rect x="206" y={y} width="58" height="9" rx="4.5" class="fill-border" />
                  <rect
                    x="296"
                    y={y - 1}
                    width="138"
                    height="11"
                    rx="5.5"
                    class="fill-ink"
                    fill-opacity="0.18"
                  />
                {/each}
                <rect x="206" y="238" width="228" height="58" rx="10" class="fill-accent-soft" />
                <rect x="224" y="256" width="88" height="9" rx="4.5" class="fill-accent" fill-opacity="0.55" />
                <rect x="324" y="254" width="92" height="22" rx="7" class="fill-ink" fill-opacity="0.78" />
                <rect x="206" y="326" width="126" height="9" rx="4.5" class="fill-ink" fill-opacity="0.2" />
                <circle
                  cx="398"
                  cy="326"
                  r="32"
                  fill="none"
                  class="stroke-accent"
                  stroke-width="4"
                  stroke-opacity="0.65"
                />
                <path
                  d="m382 326 11 11 22-24"
                  fill="none"
                  class="stroke-accent"
                  stroke-width="5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              {:else if photoScene === 'parts'}
                <rect
                  x="84"
                  y="70"
                  width="132"
                  height="86"
                  rx="8"
                  class="fill-accent-soft stroke-border"
                  stroke-width="2"
                />
                <line x1="84" y1="113" x2="216" y2="113" class="stroke-border" stroke-width="2" />
                <rect
                  x="428"
                  y="86"
                  width="128"
                  height="72"
                  rx="8"
                  class="fill-surface stroke-border"
                  stroke-width="2"
                />
                <rect x="96" y="172" width="448" height="196" rx="16" class="fill-accent-soft" />
                <rect
                  x="116"
                  y="192"
                  width="408"
                  height="156"
                  rx="10"
                  class="fill-surface stroke-border"
                  stroke-width="2"
                />
                <line x1="252" y1="192" x2="252" y2="348" class="stroke-border" stroke-width="2" />
                <line x1="388" y1="192" x2="388" y2="348" class="stroke-border" stroke-width="2" />
                <g transform="rotate(-16 190 270)">
                  <rect x="140" y="258" width="168" height="18" rx="9" class="fill-muted" />
                  <circle cx="148" cy="267" r="15" class="fill-ink" />
                  <circle cx="148" cy="267" r="6" class="fill-surface" />
                </g>
                <circle
                  cx="320"
                  cy="270"
                  r="42"
                  fill="none"
                  class="stroke-accent"
                  stroke-width="10"
                  stroke-dasharray="12 9"
                />
                <circle cx="320" cy="270" r="28" class="fill-accent" />
                <circle cx="320" cy="270" r="11" class="fill-surface" />
                <circle cx="458" cy="244" r="22" class="fill-ink" fill-opacity="0.8" />
                <circle cx="458" cy="244" r="8" class="fill-surface" />
                <rect x="424" y="292" width="68" height="16" rx="8" class="fill-muted" />
                <circle cx="440" cy="300" r="10" class="fill-ink" fill-opacity="0.55" />
                <circle cx="478" cy="300" r="10" class="fill-ink" fill-opacity="0.55" />
              {:else}
                {#each [80, 160, 240, 400, 480, 560] as x}
                  <line
                    x1={x}
                    y1="0"
                    x2={x}
                    y2="300"
                    class="stroke-border"
                    stroke-width="2"
                    stroke-opacity="0.45"
                  />
                {/each}
                <rect
                  x="44"
                  y="206"
                  width="112"
                  height="104"
                  rx="8"
                  class="fill-surface stroke-border"
                  stroke-width="2"
                />
                <line x1="44" y1="258" x2="156" y2="258" class="stroke-border" stroke-width="2" />
                <line
                  x1="100"
                  y1="206"
                  x2="100"
                  y2="310"
                  class="stroke-border"
                  stroke-width="2"
                  stroke-opacity="0.6"
                />
                <rect
                  x="486"
                  y="238"
                  width="110"
                  height="72"
                  rx="8"
                  class="fill-accent-soft stroke-border"
                  stroke-width="2"
                />
                <line x1="486" y1="274" x2="596" y2="274" class="stroke-border" stroke-width="2" />
                <rect
                  x="506"
                  y="184"
                  width="76"
                  height="54"
                  rx="8"
                  class="fill-surface stroke-border"
                  stroke-width="2"
                />
                <rect x="168" y="348" width="304" height="14" rx="4" class="fill-muted" />
                <rect x="184" y="362" width="26" height="24" rx="3" class="fill-muted" />
                <rect x="307" y="362" width="26" height="24" rx="3" class="fill-muted" />
                <rect x="430" y="362" width="26" height="24" rx="3" class="fill-muted" />
                <path
                  d="M292 212 232 138"
                  fill="none"
                  class="stroke-ink"
                  stroke-width="10"
                  stroke-linecap="round"
                />
                <path
                  d="M212 132 256 142"
                  fill="none"
                  class="stroke-ink"
                  stroke-width="12"
                  stroke-linecap="round"
                />
                <rect x="328" y="190" width="22" height="16" rx="4" class="fill-muted" />
                <rect x="272" y="202" width="136" height="68" rx="20" class="fill-ink" />
                <rect x="290" y="214" width="62" height="10" rx="5" class="fill-surface" fill-opacity="0.38" />
                <rect x="230" y="270" width="200" height="40" rx="20" class="fill-accent" />
                <circle cx="266" cy="318" r="26" class="fill-ink" />
                <circle cx="266" cy="318" r="10" class="fill-surface" />
                <circle cx="334" cy="322" r="18" class="fill-ink" />
                <circle cx="334" cy="322" r="7" class="fill-surface" />
                <circle cx="398" cy="318" r="26" class="fill-ink" />
                <circle cx="398" cy="318" r="10" class="fill-surface" />
              {/if}
            </svg>
          </div>
          <figcaption class="mt-3 flex min-w-0 flex-col gap-1">
            <p class="text-sm font-medium leading-5 text-ink [overflow-wrap:anywhere]">
              {attachment.caption ?? attachment.name}
            </p>
            {#if attachment.photo?.alt}
              <p class="text-xs leading-5 text-muted [overflow-wrap:anywhere]">
                คำอธิบายภาพ: {attachment.photo.alt}
              </p>
            {/if}
            <p class="text-xs text-muted [overflow-wrap:anywhere]">
              {attachment.name}{attachment.sizeLabel ? ` · ${attachment.sizeLabel}` : ''}
            </p>
          </figcaption>
        </figure>
      {:else}
        <div
          class="mx-auto flex max-w-md flex-col items-center gap-1.5 rounded-lg border border-dashed border-border bg-surface px-4 py-10 text-center"
        >
          <p class="text-sm font-medium text-ink [overflow-wrap:anywhere]">{attachment.name}</p>
          <p class="text-sm text-muted">ไม่มีข้อมูลตัวอย่างสำหรับแสดงไฟล์แนบนี้</p>
        </div>
      {/if}
    </div>
  </div>
</dialog>

<style>
  .viewer-dialog {
    margin: auto;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--color-ink);
    width: min(860px, calc(100vw - 2rem));
    max-width: min(860px, calc(100vw - 2rem));
    height: min(90dvh, 980px);
    max-height: 90dvh;
    overflow: visible;
  }

  .viewer-dialog.is-photo {
    width: min(680px, calc(100vw - 2rem));
    max-width: min(680px, calc(100vw - 2rem));
    height: auto;
    max-height: 90dvh;
  }

  .viewer-dialog::backdrop {
    background-color: color-mix(in srgb, var(--color-ink) 55%, transparent);
    -webkit-backdrop-filter: blur(4px);
    backdrop-filter: blur(4px);
    animation: viewer-fade 160ms ease-out;
  }

  .viewer-panel {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    max-height: 90dvh;
    overflow: hidden;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-xl);
    background-color: var(--color-surface);
    color: var(--color-ink);
    box-shadow: var(--shadow-pop);
    animation: viewer-in 240ms var(--ease-out);
  }

  @keyframes viewer-in {
    from {
      opacity: 0;
      transform: translateY(10px) scale(0.97);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  @keyframes viewer-fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @media (min-width: 48rem) {
    .viewer-dialog.is-photo .viewer-panel {
      height: auto;
    }
  }

  @media (max-width: 47.999rem) {
    .viewer-dialog,
    .viewer-dialog.is-photo {
      margin: 0;
      width: 100vw;
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
    }

    .viewer-panel {
      height: 100dvh;
      max-height: 100dvh;
      border: 0;
      border-radius: 0;
    }

    .viewer-body {
      padding-bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px));
    }
  }
</style>
