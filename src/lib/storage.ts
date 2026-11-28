// Armazenamento seguro: navegação privada ou bloqueio de storage não quebram o quiz.

function read<T>(store: () => Storage, key: string): T | null {
  try {
    const raw = store().getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(store: () => Storage, key: string, value: unknown): void {
  try {
    store().setItem(key, JSON.stringify(value));
  } catch {
    /* ignora */
  }
}

function remove(store: () => Storage, key: string): void {
  try {
    store().removeItem(key);
  } catch {
    /* ignora */
  }
}

const session = () => window.sessionStorage;
const local = () => window.localStorage;

export const loadSession = <T>(key: string) => read<T>(session, key);
export const saveSession = (key: string, value: unknown) => write(session, key, value);
export const removeSession = (key: string) => remove(session, key);
export const loadLocal = <T>(key: string) => read<T>(local, key);
export const saveLocal = (key: string, value: unknown) => write(local, key, value);
