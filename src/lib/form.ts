/** Thrown by the readers below; server actions turn it into `{ error }`. */
export class FormError extends Error {}

type NumberRule = { min?: number; max?: number; required?: boolean; integer?: boolean };

function raw(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function readText(formData: FormData, key: string, label: string, required: true): string;
export function readText(formData: FormData, key: string, label: string, required?: boolean): string | null;
export function readText(formData: FormData, key: string, label: string, required = false) {
  const value = raw(formData, key);
  if (!value) {
    if (required) throw new FormError(`${label} is required`);
    return null;
  }
  return value;
}

export function readNumber(formData: FormData, key: string, label: string, rule: NumberRule & { required: true }): number;
export function readNumber(formData: FormData, key: string, label: string, rule?: NumberRule): number | null;
export function readNumber(formData: FormData, key: string, label: string, rule: NumberRule = {}) {
  const value = raw(formData, key);
  if (!value) {
    if (rule.required) throw new FormError(`${label} is required`);
    return null;
  }
  const n = Number(value);
  if (!Number.isFinite(n)) throw new FormError(`${label} must be a number`);
  if (rule.integer && !Number.isInteger(n)) throw new FormError(`${label} must be a whole number`);
  if (rule.min !== undefined && n < rule.min) throw new FormError(`${label} must be at least ${rule.min}`);
  if (rule.max !== undefined && n > rule.max) throw new FormError(`${label} must be at most ${rule.max}`);
  return n;
}

export function readDate(formData: FormData, key: string, label: string) {
  const value = raw(formData, key);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
    throw new FormError(`${label} is not a valid date`);
  }
  return value;
}

export function readChoice<T extends string>(formData: FormData, key: string, label: string, choices: readonly T[]) {
  const value = raw(formData, key);
  if (!choices.includes(value as T)) throw new FormError(`Choose a ${label.toLowerCase()}`);
  return value as T;
}

/** Runs an action body and maps validation and unexpected errors to `{ error }`. */
export async function handleForm<T>(fn: () => Promise<T>): Promise<T | { error: string }> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof FormError) return { error: e.message };
    console.error(e);
    return { error: "Something went wrong. Try again." };
  }
}
