/**
 * Formats a ticket string with the event name and date.
 *
 * @param {string} eventName - The name of the event (non-empty after trimming).
 * @param {string|Date} date - A Date object or a string parseable by Date.
 * @returns {string} The formatted ticket in the form "<eventName> - <DD/MM/YYYY>".
 * @throws {Error} If eventName is not a non-empty string or date is invalid.
 */
export function formatTicket(eventName, date) {
  if (typeof eventName !== 'string' || eventName.trim() === '') {
    throw new Error('eventName must be a non-empty string');
  }

  let dateObj;
  if (date instanceof Date) {
    dateObj = date;
  } else if (typeof date === 'string') {
    // Handle ISO date strings like "2026-12-25" in local time to avoid UTC shifts
    const isoMatch = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      dateObj = new Date(isoMatch[1], isoMatch[2] - 1, isoMatch[3]);
    } else {
      dateObj = new Date(date);
    }
  } else if (typeof date === 'number') {
    dateObj = new Date(date);
  } else {
    throw new Error('date must be a Date object or a parseable string');
  }

  if (isNaN(dateObj.getTime())) {
    throw new Error('Invalid date provided');
  }

  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();

  return `${eventName.trim()} - ${day}/${month}/${year}`;
}