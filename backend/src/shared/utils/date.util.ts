import { format, parseISO, differenceInDays, isValid } from 'date-fns';
import { vi } from 'date-fns/locale';

/**
 * Format Date thành chuỗi dd/MM/yyyy
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? format(d, 'dd/MM/yyyy', { locale: vi }) : '';
}

/**
 * Format DateTime thành chuỗi HH:mm dd/MM/yyyy
 */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? format(d, 'HH:mm dd/MM/yyyy', { locale: vi }) : '';
}

/**
 * Tính số ngày giữa 2 mốc thời gian (bao gồm cả ngày đầu)
 */
export function countDays(start: Date, end: Date): number {
  return differenceInDays(end, start) + 1;
}

/**
 * Parse chuỗi 'YYYY-MM' thành { year, month }
 */
export function parseYearMonth(yearMonth: string): {
  year: number;
  month: number;
} {
  const [year, month] = yearMonth.split('-').map(Number);
  return { year, month };
}

/**
 * Lấy ngày đầu và cuối tháng từ chuỗi 'YYYY-MM'
 */
export function getMonthRange(yearMonth: string): {
  startDate: Date;
  endDate: Date;
} {
  const { year, month } = parseYearMonth(yearMonth);
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0); // ngày 0 = ngày cuối tháng trước
  return { startDate, endDate };
}

/**
 * Tính số giờ làm việc giữa 2 thời điểm
 */
export function calcWorkHours(checkIn: Date, checkOut: Date): number {
  const diffMs = checkOut.getTime() - checkIn.getTime();
  return Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;
}
