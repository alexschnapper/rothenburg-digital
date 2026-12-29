/**
 * Kalendertag in deutscher Zeit, z. B. `2026-11-04`. „sv-SE" liefert das
 * ISO-Format, die Zeitzone ist unabhängig von der des Servers.
 */
export const berlinDay = (date: Date | number): string =>
  new Date(date).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
