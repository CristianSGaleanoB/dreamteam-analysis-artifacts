/**
 * Formats ticket details with the event name and date.
 *
 * @param {string} eventName - Name of the event (non-empty string, ignoring surrounding whitespace).
 * @param {Date|string} date - Valid Date object or parseable date string.
 * @returns {string} Formatted string in "<eventName> - <DD/MM/YYYY>" format.
 * @throws {Error} If any input is invalid.
 */
export function formatTicket(eventName, date) {
  if (typeof eventName !== 'string' || eventName.trim().length === 0) {
    throw new Error('Event name must be a non-empty string.');
  }

  let parsedDate;

  if (date instanceof Date) {
    if (Number.isNaN(date.getTime())) {
      throw new Error('Invalid Date object provided.');
    }
    parsedDate = date;
  } else if (typeof date === 'string' && date.trim().length > 0) {
    const trimmedDate = date.trim();
    // Handle ISO YYYY-MM-DD format to avoid UTC timezone day shifts
    const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmedDate);
    if (isoDateMatch) {
      const [, y, m, d] = isoDateMatch;
      const year = Number(y);
      const month = Number(m) - 1;
      const day = Number(d);
      parsedDate = new Date(year, month, day);

      // Validate day and month consistency (e.g., prevent Feb 31 overflowing to March)
      if (
        parsedDate.getFullYear() !== year ||
        parsedDate.getMonth() !== month ||
        parsedDate.getDate() !== day
      ) {
        throw new Error('Invalid day or month values provided in date.');
      }
    } else {
      parsedDate = new Date(trimmedDate);
    }

    if (Number.isNaN(parsedDate.getTime())) {
      throw new Error('Provided date string could not be parsed.');
    }
  } else {
    throw new Error('Date must be a valid Date object or a parseable string.');
  }

  const day = String(parsedDate.getDate()).padStart(2, '0');
  const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
  const year = String(parsedDate.getFullYear());

  return `${eventName.trim()} - ${day}/${month}/${year}`;
}

export default formatTicket;
