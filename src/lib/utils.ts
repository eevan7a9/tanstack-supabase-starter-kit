import type { ClassValue } from 'clsx';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type DevLogDetails = Record<
  string,
  string | number | boolean | undefined
>;

export const devLogger = {
  info(event: string, details?: DevLogDetails) {
    if (!import.meta.env.DEV) return;
    console.info('[dev] ' + event, details ?? {});
  },
  error(event: string, details?: DevLogDetails | unknown) {
    if (!import.meta.env.DEV) return;
    console.error('[dev] ' + event, details ?? {});
  },
};
