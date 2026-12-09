import { fromJS, isKeyed } from 'immutable';

/*
 * The server sends the store to the browser as JSON, which loses Immutable
 * collection types. The reviver restores the right type per key.
 */
const ORDERED_MAP_KEYS = new Set(['byId']);
const SET_KEYS = new Set(['pendingIds']);

function reviver(key, sequence) {
  if (isKeyed(sequence)) return ORDERED_MAP_KEYS.has(key) ? sequence.toOrderedMap() : sequence.toMap();
  return SET_KEYS.has(key) ? sequence.toSet() : sequence.toList();
}

export function serializeState(state) {
  return Object.fromEntries(
    Object.entries(state).map(([slice, value]) => [slice, value && typeof value.toJS === 'function' ? value.toJS() : value]),
  );
}

export function deserializeState(plain) {
  if (!plain) return undefined;
  return Object.fromEntries(Object.entries(plain).map(([slice, value]) => [slice, fromJS(value, reviver)]));
}
