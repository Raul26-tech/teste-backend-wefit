export const normalizeTrim = (value: unknown): unknown =>
  typeof value === "string" ? value.trim() : value;

export const normalizeDigits = (value: unknown): unknown =>
  typeof value === "string" ? value.replace(/\D/g, "") : value;

export const normalizeOptionalText = (value: unknown): unknown => {
  if (typeof value !== "string") {
    return value;
  }

  const parsed = value.trim();
  return parsed === "" ? undefined : parsed;
};

export const normalizeOptionalDigits = (value: unknown): unknown => {
  const parsed = normalizeDigits(value);

  if (typeof parsed !== "string") {
    return parsed;
  }

  return parsed === "" ? undefined : parsed;
};

export const normalizeEmail = (value: unknown): unknown => {
  if (typeof value !== "string") {
    return value;
  }

  return value.trim().toLowerCase();
};

export const normalizeState = (value: unknown): unknown => {
  if (typeof value !== "string") {
    return value;
  }

  return value.trim().toUpperCase();
};

export const parseBooleanLike = (value: unknown): unknown => {
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
};

const isRepeatedDigits = (value: string): boolean =>
  /^(\d)\1+$/.test(value);

const calculateCpfDigit = (base: string, weightStart: number): number => {
  let sum = 0;

  for (let index = 0; index < base.length; index += 1) {
    sum += Number(base[index]) * (weightStart - index);
  }

  const digit = (sum * 10) % 11;
  return digit === 10 ? 0 : digit;
};

const validateCpf = (value: string): boolean => {
  if (!/^\d{11}$/.test(value) || isRepeatedDigits(value)) {
    return false;
  }

  const firstDigit = calculateCpfDigit(value.slice(0, 9), 10);
  const secondDigit = calculateCpfDigit(value.slice(0, 10), 11);

  return value.endsWith(`${firstDigit}${secondDigit}`);
};

const calculateCnpjDigit = (base: string): number => {
  let factor = 2;
  let sum = 0;

  for (let index = base.length - 1; index >= 0; index -= 1) {
    sum += Number(base[index]) * factor;
    factor = factor === 9 ? 2 : factor + 1;
  }

  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
};

const validateCnpj = (value: string): boolean => {
  if (!/^\d{14}$/.test(value) || isRepeatedDigits(value)) {
    return false;
  }

  const base = value.slice(0, 12);
  const firstDigit = calculateCnpjDigit(base);
  const secondDigit = calculateCnpjDigit(`${base}${firstDigit}`);

  return value.endsWith(`${firstDigit}${secondDigit}`);
};

export const validateCpfCnpj = (value: string): boolean => {
  const digits = value.replace(/\D/g, "");

  if (digits.length === 11) return validateCpf(digits);
  if (digits.length === 14) return validateCnpj(digits);

  return false;
};

export const isPhoneDigits = (value: string): boolean =>
  /^\d{10,11}$/.test(value);
