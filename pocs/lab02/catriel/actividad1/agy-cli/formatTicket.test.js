import { formatTicket } from './formatTicket.js';

describe('formatTicket', () => {
  test('should correctly format ticket with valid inputs', () => {
    const result = formatTicket('Concert', '2026-12-25');
    expect(result).toBe('Concert - 25/12/2026');
  });

  test('should throw an error when event name is empty or contains only whitespace', () => {
    expect(() => formatTicket('   ', '2026-12-25')).toThrow(
      'Event name must be a non-empty string.'
    );
  });
});
