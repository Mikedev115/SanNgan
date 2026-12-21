<script lang="ts">
  type BrandMarkSize = 'sm' | 'md' | 'lg';

  let { size = 'md' }: { size?: BrandMarkSize } = $props();

  const markClass: Record<BrandMarkSize, string> = {
    sm: 'size-5',
    md: 'size-7',
    lg: 'size-10',
  };

  const textClass: Record<BrandMarkSize, string> = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-3xl',
  };

  const gapClass: Record<BrandMarkSize, string> = {
    sm: 'gap-1.5',
    md: 'gap-2',
    lg: 'gap-2.5',
  };
</script>

<span class="inline-flex select-none items-center {gapClass[size]}">
  <svg
    class="brand-mark {markClass[size]} shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="sangan-mark-fill" x1="0" y1="0" x2="0" y2="1">
        <stop
          offset="0"
          style="stop-color: color-mix(in srgb, var(--color-accent) 82%, #fff)"
        />
        <stop offset="1" style="stop-color: var(--color-accent-strong)" />
      </linearGradient>
    </defs>
    <rect width="24" height="24" rx="7" fill="url(#sangan-mark-fill)" />
    <rect
      x="5"
      y="12.8"
      width="14"
      height="3.2"
      rx="1.6"
      fill="var(--color-accent)"
      opacity="0.55"
    />
    <rect x="5" y="8" width="14" height="3.2" rx="1.6" fill="var(--color-surface)" />
    <rect x="8" y="5" width="3.2" height="7" rx="1.6" fill="var(--color-surface)" />
    <rect
      x="8"
      y="16.8"
      width="3.2"
      height="2.2"
      rx="1.1"
      fill="var(--color-surface)"
      opacity="0.85"
    />
    <rect
      x="12.8"
      y="5"
      width="3.2"
      height="2.2"
      rx="1.1"
      fill="var(--color-surface)"
      opacity="0.85"
    />
    <rect x="12.8" y="12" width="3.2" height="7" rx="1.6" fill="var(--color-surface)" />
  </svg>
  <span class="font-sans font-semibold leading-none tracking-tight text-ink {textClass[size]}">
    SanNgan
  </span>
</span>

<style>
  .brand-mark {
    filter: drop-shadow(0 3px 8px color-mix(in srgb, var(--color-accent) 34%, transparent));
  }
</style>
