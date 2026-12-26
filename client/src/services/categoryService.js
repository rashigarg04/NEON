import api from './api';

export async function fetchCategoriesApi() {
  const response = await api.get('/categories');
  return response.data;
}

export async function fetchCategoryBySlugApi(slug) {
  const response = await api.get(`/categories/${encodeURIComponent(slug)}`);
  return response.data;
}

export async function fetchSubcategoriesApi(slug) {
  const response = await api.get(
    `/categories/${encodeURIComponent(slug)}/subcategories`
  );
  return response.data;
}
