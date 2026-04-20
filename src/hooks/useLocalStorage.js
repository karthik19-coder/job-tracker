import { useRef } from 'react';

/**
 * A ref-based, one-shot localStorage reader.
 * The Context handles all state + persistence directly,
 * so this is kept as a simple utility for any other usage.
 */
export function readFromLocalStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null && raw !== 'undefined') {
      return JSON.parse(raw);
    }
  } catch {
    // ignore parse errors
  }
  return fallback;
}

export function writeToLocalStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore write errors
  }
}

// Keep a module-level ref for idempotent first-run guard
export function useFirstMountRef() {
  const isMounted = useRef(false);
  return isMounted;
}
