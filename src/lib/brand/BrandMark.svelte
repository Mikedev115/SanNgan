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
    class="{markClass[size]} shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <rect width="24" height="24" rx="6" fill="var(--color-accent)" />
    <rect x="5" y="12.8" width="14" height="3.2" rx="1.6" fill="var(--color-accent-soft)" />
    <rect x="5" y="8" width="14" height="3.2" rx="1.6" fill="var(--color-surface)" />
    <rect x="8" y="5" width="3.2" height="7" rx="1.6" fill="var(--color-surface)" />
    <rect x="8" y="16.8" width="3.2" height="2.2" rx="1.1" fill="var(--color-surface)" />
    <rect x="12.8" y="5" width="3.2" height="2.2" rx="1.1" fill="var(--color-surface)" />
    <rect x="12.8" y="12" width="3.2" height="7" rx="1.6" fill="var(--color-surface)" />
  </svg>
  <span class="font-sans font-semibold leading-none tracking-tight text-ink {textClass[size]}">
    SanNgan
  </span>
</span>
