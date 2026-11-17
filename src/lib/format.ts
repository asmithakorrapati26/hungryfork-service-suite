import { format } from "date-fns";

export const formatDateTime = (iso: string) => format(new Date(iso), "dd MMM yyyy, hh:mm a");
export const formatTime = (iso: string) => format(new Date(iso), "hh:mm a");
export const formatDate = (iso: string) => format(new Date(iso), "dd MMM yyyy");

export function minutesSince(iso: string, now: number) {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
}
