export interface ToastOptions {
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}

export interface ToastState {
  id: number;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const DEFAULT_TOAST_DURATION = 4000;

let nextId = 1;
let timer: ReturnType<typeof setTimeout> | null = null;

export const toast: { current: ToastState | null } = $state<{ current: ToastState | null }>({
  current: null,
});

function clearTimer(): void {
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
}

export function showToast(text: string, opts: ToastOptions = {}): void {
  if (!text.trim()) return;
  clearTimer();
  const duration = opts.duration ?? DEFAULT_TOAST_DURATION;
  toast.current = {
    id: nextId++,
    text,
    actionLabel: opts.actionLabel,
    onAction: opts.onAction,
  };
  if (duration > 0) {
    timer = setTimeout(() => {
      timer = null;
      toast.current = null;
    }, duration);
  }
}

export function dismissToast(): void {
  clearTimer();
  toast.current = null;
}
