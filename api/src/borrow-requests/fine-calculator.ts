const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (!Number.isFinite(dueDate.getTime()) || !Number.isFinite(returnDate.getTime())) {
    throw new TypeError('Due date and return date must be valid dates.');
  }
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('The daily fine rate must be a non-negative number.');
  }

  const daysLate = Math.max(
    0,
    Math.ceil((returnDate.getTime() - dueDate.getTime()) / MILLISECONDS_PER_DAY),
  );
  return Math.round(daysLate * ratePerDay * 100) / 100;
}
