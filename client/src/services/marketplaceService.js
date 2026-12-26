import api from './api';

export async function fetchRecommendedProductsApi(params = {}) {
  const response = await api.get('/products/recommended', { params });
  return response.data;
}

export async function fetchProductsByCountryApi(params = {}) {
  const response = await api.get('/products/by-country', { params });
  return response.data;
}

export async function fetchExportProductsApi(params = {}) {
  const response = await api.get('/products/export', { params });
  return response.data;
}

export async function fetchImportProductsApi(params = {}) {
  const response = await api.get('/products/import', { params });
  return response.data;
}

export async function fetchCollectionProductsApi(collectionKey, params = {}) {
  const response = await api.get(
    `/products/${encodeURIComponent(collectionKey)}`,
    { params }
  );
  return response.data;
}

export async function fetchSuppliersApi(params = {}) {
  const response = await api.get('/suppliers', { params });
  return response.data;
}

export async function fetchSupplierByIdApi(id) {
  const response = await api.get(`/suppliers/${encodeURIComponent(id)}`);
  return response.data;
}

export async function fetchSupplierProductsApi(id) {
  const response = await api.get(
    `/suppliers/${encodeURIComponent(id)}/products`
  );
  return response.data;
}

export async function submitEnquiryApi(payload) {
  const response = await api.post('/enquiries', payload);
  return response.data;
}
