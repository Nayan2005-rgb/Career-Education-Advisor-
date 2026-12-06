const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(val) {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

function normalizeEmail(email) {
  if (typeof email !== 'string') return '';
  return email.trim().toLowerCase();
}

function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (trimmed.length === 0 || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

function isSafeHttpUrl(value) {
  if (value === undefined || value === null || value === '') return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function parseOptionalBoundedNumber(value, { min = 0, max = Infinity } = {}) {
  if (value === undefined || value === null || value === '') {
    return { valid: true, value: value === '' ? null : value };
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) {
    return { valid: false, value: null };
  }
  return { valid: true, value: num };
}

function sanitizeStringArray(arr, { maxItems = 50, maxLength = 100 } = {}) {
  if (arr === undefined) return { valid: true, value: undefined };
  if (!Array.isArray(arr) || arr.length > maxItems) {
    return { valid: false, value: null };
  }
  const cleaned = [];
  for (const item of arr) {
    if (typeof item !== 'string') return { valid: false, value: null };
    const trimmed = item.trim();
    if (trimmed.length > maxLength) return { valid: false, value: null };
    if (trimmed) cleaned.push(trimmed);
  }
  return { valid: true, value: cleaned };
}

function sanitizeSkillScores(scores) {
  if (scores === undefined) return { valid: true, value: {} };
  if (!isPlainObject(scores)) return { valid: false, value: null };
  const cleaned = {};
  for (const [key, val] of Object.entries(scores)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const normalizedKey = String(key).trim().toLowerCase();
    if (!normalizedKey || normalizedKey.length > 100) continue;
    const num = Number(val);
    if (!Number.isFinite(num) || num < 0 || num > 100) {
      return { valid: false, value: null };
    }
    cleaned[normalizedKey] = num;
  }
  return { valid: true, value: cleaned };
}

module.exports = {
  FORBIDDEN_KEYS,
  isPlainObject,
  normalizeEmail,
  isValidEmail,
  isSafeHttpUrl,
  parseOptionalBoundedNumber,
  sanitizeStringArray,
  sanitizeSkillScores
};
