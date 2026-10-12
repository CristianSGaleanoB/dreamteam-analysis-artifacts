import { formatTicket } from './formatTicket.js';

describe('formatTicket', () => {
  test('formats a valid event name and date correctly', () => {
    const result = formatTicket('Concierto', '2026-12-25');
    expect(result).toBe('Concierto - 25/12/2026');
  });

  test('throws an error when eventName is empty', () => {
    expect(() => formatTicket('', '2026-12-25')).toThrow('eventName must be a non-empty string');
  });

  test('throws an error when date is invalid', () => {
    expect(() => formatTicket('Concierto', 'not-a-date')).toThrow('Invalid date provided');
  });
});