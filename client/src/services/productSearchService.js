import api from './api';

export async function searchProductsApi({ q = '', category = '', location = '' } = {}) {
  const response = await api.get('/products/search', {
    params: { q, category, location },
  });
  return response.data;
}

export async function fetchSuggestionsApi({ q = '', category = '' } = {}) {
  const response = await api.get('/products/suggestions', {
    params: { q, category },
  });
  return response.data;
}

export async function aiSearchApi(query) {
  const response = await api.post('/products/ai-search', { query });
  return response.data;
}

export async function imageSearchApi(file, onUploadProgress) {
  const formData = new FormData();
  formData.append('image', file);
  const response = await api.post('/products/image-search', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
  return response.data;
}

export async function documentSearchApi(file, onUploadProgress) {
  const formData = new FormData();
  formData.append('document', file);
  const response = await api.post('/products/document-search', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
  return response.data;
}
