import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-01-10T12:00:00.000Z');

  it('does not charge for a book returned on time', () => {
    expect(calculateFine(dueDate, dueDate, 0.5)).toBe(0);
  });

  it('charges a daily fine for a late return', () => {
    expect(
      calculateFine(dueDate, new Date('2026-01-12T12:00:00.000Z'), 0.5),
    ).toBe(1);
  });
});
