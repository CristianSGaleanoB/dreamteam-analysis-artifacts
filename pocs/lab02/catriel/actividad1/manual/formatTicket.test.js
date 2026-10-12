import formatTicket, { formatTicket as namedFormatTicket } from './formatTicket.js';

describe('formatTicket', () => {
  test('formats a valid event name and date correctly', () => {
    expect(formatTicket('Concierto', '2026-12-25')).toBe('Concierto - 25/12/2026');
  });

  test('trims surrounding whitespace from the event name', () => {
    expect(formatTicket('  Concierto  ', '2026-12-25')).toBe('Concierto - 25/12/2026');
  });

  test('accepts a Date object', () => {
    expect(formatTicket('Concierto', new Date(2026, 11, 25))).toBe('Concierto - 25/12/2026');
  });

  test('throws when event name is empty', () => {
    expect(() => formatTicket('', '2026-12-25')).toThrow('Event name must be a non-empty string.');
  });

  test('throws when event name is whitespace only', () => {
    expect(() => formatTicket('   ', '2026-12-25')).toThrow('Event name must be a non-empty string.');
  });

  test('throws when event name is not a string', () => {
    expect(() => formatTicket(42, '2026-12-25')).toThrow('Event name must be a non-empty string.');
  });

  test('throws when date is not a string or Date', () => {
    expect(() => formatTicket('Concierto', 42)).toThrow('Date must be a valid Date object or a parseable string.');
  });

  test('throws when date string is empty', () => {
    expect(() => formatTicket('Concierto', '   ')).toThrow('Date must be a valid Date object or a parseable string.');
  });

  test('throws on an invalid date string', () => {
    expect(() => formatTicket('Concierto', 'not-a-date')).toThrow('Provided date string could not be parsed.');
  });

  test('throws on an invalid Date object', () => {
    expect(() => formatTicket('Concierto', new Date('not-a-date'))).toThrow('Invalid Date object provided.');
  });

  test('rejects an impossible calendar date such as 2026-02-31', () => {
    expect(() => formatTicket('Concierto', '2026-02-31')).toThrow('Invalid day or month values provided in date.');
  });

  test('default export equals the named export', () => {
    expect(namedFormatTicket).toBe(formatTicket);
  });
});