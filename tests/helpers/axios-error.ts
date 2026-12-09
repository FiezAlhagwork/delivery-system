import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';

/** An axios error as the API layer would throw it. `status` 0 means no response (network). */
export function axiosError(status: number, data: unknown = {}): AxiosError {
  const config = { headers: new AxiosHeaders() };
  if (status === 0) return new AxiosError('Network Error', 'ERR_NETWORK', config);
  const response: AxiosResponse = { status, statusText: '', data, headers: {}, config };
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, null, response);
}
