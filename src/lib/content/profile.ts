/** Who Stefan is, as far as it is the same in every language. */

/** Birth date, used to derive the age shown on the site. */
export const BIRTH_DATE = new Date(Date.UTC(2003, 1, 9));

/**
 * Age in whole years at the given moment. Computed at render time so the site
 * never ships a stale number.
 */
export function ageAt(now: Date = new Date()): number {
  let age = now.getUTCFullYear() - BIRTH_DATE.getUTCFullYear();
  const beforeBirthday =
    now.getUTCMonth() < BIRTH_DATE.getUTCMonth() ||
    (now.getUTCMonth() === BIRTH_DATE.getUTCMonth() &&
      now.getUTCDate() < BIRTH_DATE.getUTCDate());
  if (beforeBirthday) age -= 1;
  return age;
}

/** Years since the first line of PHP was written, same idea as `ageAt`. */
export const CODING_SINCE = 2017;

export function yearsCoding(now: Date = new Date()): number {
  return now.getUTCFullYear() - CODING_SINCE;
}

export const PROFILE = {
  name: "Stefan Narcis Cucoranu",
  firstName: "Stefan Narcis",
  lastName: "Cucoranu",
  handle: "elpideus",
  email: "elpideus@gmail.com",
} as const;
