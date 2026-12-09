import { RequestStatus } from '../../shared/constants/requestStatus';
import * as servicesApi from './api';
import * as types from './actionTypes';

export const CACHE_TTL_MS = 60 * 1000;

/** Fetches the catalogue unless a fresh copy is cached (e.g. preloaded by SSR) or a request is in flight. */
export const fetchServices = ({ force = false } = {}) => async (dispatch, getState) => {
  const services = getState().services;
  const status = services.get('listStatus');
  const isFresh = status === RequestStatus.SUCCEEDED && Date.now() - services.get('lastFetchedAt') < CACHE_TTL_MS;
  if (status === RequestStatus.LOADING || (!force && isFresh)) return;

  dispatch({ type: types.FETCH_SERVICES_REQUEST });
  try {
    const { data } = await servicesApi.listServices();
    dispatch({ type: types.FETCH_SERVICES_SUCCESS, payload: data, meta: { receivedAt: Date.now() } });
  } catch (error) {
    dispatch({ type: types.FETCH_SERVICES_FAILURE, error: error.message });
  }
};

export const fetchServiceById = (id) => async (dispatch, getState) => {
  const services = getState().services;
  if (services.hasIn(['byId', id])) return;
  if (services.getIn(['detailRequests', id, 'status']) === RequestStatus.LOADING) return;

  dispatch({ type: types.FETCH_SERVICE_REQUEST, meta: { id } });
  try {
    const { data } = await servicesApi.getService(id);
    dispatch({ type: types.FETCH_SERVICE_SUCCESS, payload: data });
  } catch (error) {
    dispatch({ type: types.FETCH_SERVICE_FAILURE, error: error.message, meta: { id } });
  }
};

export const setFilter = (name, value) => ({ type: types.SET_FILTER, payload: { name, value } });
