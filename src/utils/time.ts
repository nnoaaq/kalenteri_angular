import { start } from 'node:repl';

/** MUODOSTETAAN ISO-MERKKIJONO
 * @param date:string dd.mm.yyyy
 * @param time:string hh:mm
 * @returns string: ISO-AIKALEIMA
 */
export const convertToIsoTime = (date: string, time: string) => {
  const [day, month, year] = date.split('.');
  const [hour, minute] = time.split(':');

  return `${year}-${month}-${day}T${hour}:${minute}`;
};

/** PALAUTETAAN ISO-MERKKIJONO KELLONAJAKSI
 * @param isoDate:string
 * @returns string: hh:mm
 */

export const convertIsoTimeToHour = (isoDate: string) => {
  const dateObj = new Date(isoDate);
  return dateObj.toLocaleTimeString('fi-FI', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

/** LASKETAAN KAHDEN AIKALEIMAN VÄLINEN ERO
 * @param start:string
 * @param end:string
 * @returns string: tunteina ero
 */
export const calculateTimeDifference = (start: string, end: string) => {
  const startObj = new Date(start);
  const endObj = new Date(end);

  const difference = endObj.getTime() - startObj.getTime();
  const totalMinutes = Math.floor(difference / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${String(hours).padStart(1, '0')}:${String(minutes).padStart(2, '0')}`;
};
