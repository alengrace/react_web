import * as types from './actionTypes';
import servicesReducer from './reducer';
import { selectCategories, selectVisibleServices } from './selectors';

const services = [
  { id: 'a', name: 'Plumbing', category: 'Home Repair', description: 'Fix leaks' },
  { id: 'b', name: 'Deep Clean', category: 'Cleaning', description: 'Spotless kitchens' },
  { id: 'c', name: 'Window Clean', category: 'Cleaning', description: 'Streak free' },
];

const buildState = (...actions) => ({
  services: [
    { type: types.FETCH_SERVICES_SUCCESS, payload: services, meta: { receivedAt: 0 } },
    ...actions,
  ].reduce(servicesReducer, undefined),
});

describe('services selectors', () => {
  it('lists unique sorted categories with "all" first', () => {
    expect(selectCategories(buildState())).toEqual(['all', 'Cleaning', 'Home Repair']);
  });

  it('filters by category and search query', () => {
    const state = buildState(
      { type: types.SET_FILTER, payload: { name: 'category', value: 'Cleaning' } },
      { type: types.SET_FILTER, payload: { name: 'query', value: 'kitchen' } },
    );
    expect(selectVisibleServices(state).map((s) => s.id)).toEqual(['b']);
  });

  it('is memoized: unrelated state changes return the same array reference', () => {
    const state = buildState();
    const first = selectVisibleServices(state);
    const second = selectVisibleServices({ ...state, auth: 'changed' });
    expect(second).toBe(first);
  });

  it('keeps service object identity across filter changes (lets React.memo skip renders)', () => {
    const base = buildState();
    const filtered = {
      services: servicesReducer(base.services, {
        type: types.SET_FILTER,
        payload: { name: 'category', value: 'Cleaning' },
      }),
    };
    const all = selectVisibleServices(base);
    const cleaning = selectVisibleServices(filtered);

    expect(cleaning.map((s) => s.id)).toEqual(['b', 'c']);
    expect(cleaning[0]).toBe(all.find((s) => s.id === 'b'));
  });
});
