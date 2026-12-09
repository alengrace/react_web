/* eslint-disable no-console */
/**
 * Micro-benchmarks behind two design decisions in this codebase:
 *   1. Immutable.js structural sharing vs. deep-copying plain objects for reducer updates.
 *   2. Memoized (reselect) selectors vs. recomputing derived data on every render.
 *
 * Run: npm run bench
 */
require('@babel/register')({ extensions: ['.js', '.jsx'], ignore: [/node_modules/] });

const { performance } = require('perf_hooks');
const { Map } = require('immutable');
const servicesReducer = require('../src/features/services/reducer').default;
const types = require('../src/features/services/actionTypes');
const { selectVisibleServices } = require('../src/features/services/selectors');

const COLLECTION_SIZE = 5000;
const ITERATIONS = 2000;

function bench(name, fn, iterations = ITERATIONS) {
  for (let i = 0; i < 50; i += 1) fn(i); // warm-up for the JIT
  const start = performance.now();
  for (let i = 0; i < iterations; i += 1) fn(i);
  const totalMs = performance.now() - start;
  return { name, 'total (ms)': +totalMs.toFixed(2), 'per op (µs)': +((totalMs * 1000) / iterations).toFixed(2) };
}

const records = Array.from({ length: COLLECTION_SIZE }, (_, i) => ({
  id: `svc_${i}`,
  name: `Service ${i}`,
  category: ['Cleaning', 'Home Repair', 'Wellness', 'Pets'][i % 4],
  description: `Description for service number ${i}`,
  hourlyRate: 20 + (i % 80),
  tags: ['fast', 'insured'],
}));

// ---- 1. Updating one record in a large collection -------------------------------
const plainState = { byId: Object.fromEntries(records.map((r) => [r.id, r])) };
let immutableState = servicesReducer(undefined, {
  type: types.FETCH_SERVICES_SUCCESS,
  payload: records,
  meta: { receivedAt: Date.now() },
});

const updateResults = [
  bench('Plain JS: structuredClone + update', (i) => {
    const next = structuredClone(plainState);
    next.byId[`svc_${i % COLLECTION_SIZE}`].hourlyRate += 1;
    return next;
  }, 50),
  bench('Plain JS: spread (shallow, correct but manual)', (i) => {
    const id = `svc_${i % COLLECTION_SIZE}`;
    return { ...plainState, byId: { ...plainState.byId, [id]: { ...plainState.byId[id], hourlyRate: 1 } } };
  }, 200),
  bench('Immutable.js: setIn (structural sharing)', (i) => {
    immutableState = immutableState.setIn(['byId', `svc_${i % COLLECTION_SIZE}`, 'hourlyRate'], i);
    return immutableState;
  }),
];

// ---- 2. Deriving the visible list on each render -----------------------------------
const rootState = { services: immutableState.set('filters', Map({ category: 'Cleaning', query: 'service 1' })) };

const selectorResults = [
  bench('Recompute every render (no memoization)', () => selectVisibleServices.resultFunc(
    rootState.services.get('byId').valueSeq().map((s) => s.toJS()).toArray(),
    rootState.services.get('filters'),
  ), 200),
  bench('reselect memoized selector (cache hit)', () => selectVisibleServices(rootState)),
];

console.log(`\nUpdating 1 of ${COLLECTION_SIZE} records`);
console.table(updateResults);
console.log(`\nDeriving filtered list from ${COLLECTION_SIZE} records`);
console.table(selectorResults);
console.log('\nTakeaway: Immutable.js avoids deep copies and gives cheap reference-equality checks;');
console.log('memoized selectors make repeated renders with unchanged inputs effectively free.\n');
