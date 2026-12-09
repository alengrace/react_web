import { createSelector } from 'reselect';
import { RequestStatus } from '../../shared/constants/requestStatus';

export const selectServicesById = (state) => state.services.get('byId');
export const selectFilters = (state) => state.services.get('filters');
export const selectListStatus = (state) => state.services.get('listStatus');
export const selectListError = (state) => state.services.get('listError');

export const selectServiceDetailStatus = (state, id) =>
  state.services.getIn(['detailRequests', id, 'status'], RequestStatus.IDLE);
export const selectServiceDetailError = (state, id) => state.services.getIn(['detailRequests', id, 'error'], null);

/**
 * Immutable -> plain JS conversion happens once per `byId` change. Because
 * Immutable updates are structural, `byId` keeps its reference until the data
 * really changes, so components receive stable objects and React.memo works.
 */
export const selectAllServices = createSelector([selectServicesById], (byId) =>
  byId.valueSeq().map((service) => service.toJS()).toArray(),
);

export const selectCategories = createSelector([selectAllServices], (services) => [
  'all',
  ...Array.from(new Set(services.map((service) => service.category))).sort(),
]);

export const selectVisibleServices = createSelector([selectAllServices, selectFilters], (services, filters) => {
  const category = filters.get('category');
  const query = filters.get('query').trim().toLowerCase();

  return services.filter(
    (service) =>
      (category === 'all' || service.category === category) &&
      (!query || service.name.toLowerCase().includes(query) || service.description.toLowerCase().includes(query)),
  );
});

/** Factory: one memoized selector per component instance (each has its own id). */
export const makeSelectServiceById = () =>
  createSelector([selectServicesById, (state, id) => id], (byId, id) => {
    const service = byId.get(id);
    return service ? service.toJS() : null;
  });
