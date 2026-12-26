import api from './api';

export async function fetchFeaturedProductsApi({ page = 1, limit = 4 } = {}) {
  const response = await api.get('/products/featured', {
    params: { page, limit },
  });
  return response.data;
}

export async function fetchPopularProductsApi({ page = 1, limit = 4 } = {}) {
  const response = await api.get('/products/popular', {
    params: { page, limit },
  });
  return response.data;
}

export async function fetchTrendingProductsApi({
  page = 1,
  limit = 4,
  windowDays = 30,
} = {}) {
  const response = await api.get('/products/trending', {
    params: { page, limit, windowDays },
  });
  return response.data;
}

export async function fetchNewArrivalsApi({ page = 1, limit = 4 } = {}) {
  const response = await api.get('/products/new-arrivals', {
    params: { page, limit },
  });
  return response.data;
}

export async function fetchProductByIdApi(id) {
  const response = await api.get(`/products/${encodeURIComponent(id)}`);
  return response.data;
}
