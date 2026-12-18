/** The value, or an error that names what is missing. For lookups that cannot miss unless something is broken. */
export const must = <T>(value: T | null | undefined, name = 'a value'): T => {
  if (value === null || value === undefined) {
    throw new Error(`Missing: ${name}`);
  }
  return value;
};
