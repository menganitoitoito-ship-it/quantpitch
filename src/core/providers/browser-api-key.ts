export const API_FOOTBALL_LOCAL_KEY = 'quantpitch.apiFootballKey';
export const API_FOOTBALL_LOCAL_KEY_UPDATED = 'quantpitch-api-football-key-updated';

export function hasApiFootballError(payload: unknown) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return false;
  const errors = (payload as { errors?: unknown }).errors;
  if (Array.isArray(errors)) return errors.length > 0;
  if (errors && typeof errors === 'object') return Object.keys(errors).length > 0;
  return Boolean(errors);
}
