import api from './api';

export async function discoverProductsApi(params = {}) {
  const response = await api.get('/products/discover', { params });
  return response.data;
}