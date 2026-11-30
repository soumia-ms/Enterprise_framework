import { Temporal } from '@js-temporal/polyfill';

export class DateHelper {
  static getCurrentDate(timeZone = 'Asia/Kolkata') {
    return Temporal.Now.zonedDateTimeISO(timeZone).toPlainDate().toString();
  }

  static getFutureDate(days, timeZone = 'Asia/Kolkata') {
    const today = Temporal.Now.zonedDateTimeISO(timeZone).toPlainDate();
    return today.add({ days }).toString();
  }

  static getPastDate(days, timeZone = 'Asia/Kolkata') {
    const today = Temporal.Now.zonedDateTimeISO(timeZone).toPlainDate();
    return today.subtract({ days }).toString();
  }

  static parseDateParts(isoDateString) {
    const date = Temporal.PlainDate.from(isoDateString);
    return {
      year: date.year,
      month: String(date.month).padStart(2, '0'),
      day: String(date.day).padStart(2, '0'),
    };
  }

  static compareDates(date1String, date2String) {
    const d1 = Temporal.PlainDate.from(date1String);
    const d2 = Temporal.PlainDate.from(date2String);
    return Temporal.PlainDate.compare(d1, d2);
  }

  static convertUtcToIst(utcInstantString) {
    const instant = Temporal.Instant.from(utcInstantString);
    return instant.toZonedDateTimeISO('Asia/Kolkata').toString();
  }
}
