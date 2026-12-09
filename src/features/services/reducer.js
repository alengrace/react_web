import { Map, OrderedMap, fromJS } from 'immutable';
import { RequestStatus } from '../../shared/constants/requestStatus';
import * as types from './actionTypes';

export const initialState = Map({
  byId: OrderedMap(), // normalized: id -> Immutable service, in API order
  listStatus: RequestStatus.IDLE,
  listError: null,
  lastFetchedAt: null,
  detailRequests: Map(), // id -> Map({ status, error }) for single-service fetches
  filters: Map({ category: 'all', query: '' }),
});

export default function servicesReducer(state = initialState, action) {
  switch (action.type) {
    case types.FETCH_SERVICES_REQUEST:
      return state.set('listStatus', RequestStatus.LOADING).set('listError', null);

    case types.FETCH_SERVICES_SUCCESS:
      return state.withMutations((s) =>
        s
          .set('byId', OrderedMap(action.payload.map((service) => [service.id, fromJS(service)])))
          .set('listStatus', RequestStatus.SUCCEEDED)
          .set('lastFetchedAt', action.meta.receivedAt),
      );

    case types.FETCH_SERVICES_FAILURE:
      return state.set('listStatus', RequestStatus.FAILED).set('listError', action.error);

    case types.FETCH_SERVICE_REQUEST:
      return state.setIn(['detailRequests', action.meta.id], Map({ status: RequestStatus.LOADING, error: null }));

    case types.FETCH_SERVICE_SUCCESS:
      return state
        .setIn(['byId', action.payload.id], fromJS(action.payload))
        .setIn(['detailRequests', action.payload.id], Map({ status: RequestStatus.SUCCEEDED, error: null }));

    case types.FETCH_SERVICE_FAILURE:
      return state.setIn(
        ['detailRequests', action.meta.id],
        Map({ status: RequestStatus.FAILED, error: action.error }),
      );

    case types.SET_FILTER:
      return state.setIn(['filters', action.payload.name], action.payload.value);

    default:
      return state;
  }
}
