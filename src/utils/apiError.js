/** Extract a readable Arabic-friendly message from API / Redux errors */
export function getErrorMessage(error, fallback = 'حدث خطأ، حاول مرة أخرى') {
  if (!error) return fallback;
  if (typeof error === 'string') return error;

  const data = error?.message ?? error;
  if (typeof data === 'string') return data;

  if (data?.message && typeof data.message === 'string') return data.message;

  if (typeof data === 'object' && data !== null) {
    const values = Object.values(data).filter((v) => typeof v === 'string');
    if (values.length) return values[0];
  }

  return fallback;
}
