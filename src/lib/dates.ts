interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    return isLeapYear ? 29 : 28;
  }

  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

function parseDate(date: string): CalendarDate {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

  if (!match) {
    throw new RangeError(`Invalid date "${date}". Expected the YYYY-MM-DD format.`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    throw new RangeError(`Invalid calendar date "${date}".`);
  }

  return { year, month, day };
}

function daysFromCivil({ year, month, day }: CalendarDate): number {
  const adjustedYear = year - (month <= 2 ? 1 : 0);
  const era = Math.floor(adjustedYear / 400);
  const yearOfEra = adjustedYear - era * 400;
  const monthOfYear = month + (month > 2 ? -3 : 9);
  const dayOfYear = Math.floor((153 * monthOfYear + 2) / 5) + day - 1;
  const dayOfEra =
    yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear;

  return era * 146097 + dayOfEra - 719468;
}

function civilFromDays(days: number): CalendarDate {
  const shiftedDays = days + 719468;
  const era = Math.floor(shiftedDays / 146097);
  const dayOfEra = shiftedDays - era * 146097;
  const yearOfEra = Math.floor(
    (dayOfEra -
      Math.floor(dayOfEra / 1460) +
      Math.floor(dayOfEra / 36524) -
      Math.floor(dayOfEra / 146096)) /
      365,
  );
  let year = yearOfEra + era * 400;
  const dayOfYear =
    dayOfEra - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
  const monthOfYear = Math.floor((5 * dayOfYear + 2) / 153);
  const day = dayOfYear - Math.floor((153 * monthOfYear + 2) / 5) + 1;
  const month = monthOfYear + (monthOfYear < 10 ? 3 : -9);

  year += month <= 2 ? 1 : 0;

  return { year, month, day };
}

function toIsoDate({ year, month, day }: CalendarDate): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Soma dias de calendário sem converter a data por UTC nem depender do fuso local. */
export function addDays(date: string, amount: number): string {
  const calendarDate = parseDate(date);

  if (!Number.isSafeInteger(amount)) {
    throw new RangeError("The number of days to add must be a safe integer.");
  }

  const result = civilFromDays(daysFromCivil(calendarDate) + amount);

  if (result.year < 1 || result.year > 9999) {
    throw new RangeError("The resulting date must be between years 0001 and 9999.");
  }

  return toIsoDate(result);
}

/** Formata `YYYY-MM-DD` como `DD/MM/YYYY` sem conversão de fuso horário. */
export function formatDate(date: string): string {
  const { year, month, day } = parseDate(date);

  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${String(year).padStart(4, "0")}`;
}

/** Compara duas datas ISO e retorna -1, 0 ou 1. */
export function compareDates(first: string, second: string): -1 | 0 | 1 {
  parseDate(first);
  parseDate(second);

  if (first < second) return -1;
  if (first > second) return 1;
  return 0;
}
