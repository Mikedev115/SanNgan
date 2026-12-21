import type { FilterKey } from '../../domain/types';

export interface FilterOption {
  key: FilterKey;
  label: string;
}

export const FILTER_OPTIONS: readonly FilterOption[] = [
  { key: 'all', label: 'All (Universe)' },
  { key: 'unread', label: 'Unread' },
  { key: 'direct', label: '1:1 Direct' },
  { key: 'mentions', label: '@Mentions' },
  { key: 'threads', label: 'Threads' },
];
