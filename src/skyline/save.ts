import { blank, parseProgress } from './service.ts';
import type { Progress } from './service.ts';
export const key = 'skyline.quay.v1:' + location.pathname.replace(/\/$/, '');
export const temporary = 'Progress is held in this tab. Download the log before leaving.';
let session: { raw: string | null; data: Progress; notice: string } | null = null;
export function load() {
  if (session?.notice) return session;
  let raw = null;
  try {
    raw = localStorage.getItem(key);
    return { data: raw ? parseProgress(raw) : blank(), raw, notice: '' };
  } catch {
    return {
      data: blank(),
      raw,
      notice: raw ? 'This browser has an unreadable log. It is preserved. ' + temporary : temporary,
    };
  }
}

export function remember(record: NonNullable<typeof session>) {
  session = record;
}
