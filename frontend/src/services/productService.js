import api from './api';

export const productService = {
  getAll: async (category, search) => {
    const response = await api.get('/products', {
      params: {
        category: category || undefined,
        search: search || undefined,
      },
    });

    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  getFeatured: async () => {
    const response = await api.get('/products/featured');
    return response.data;
  },

  getTrending: async () => {
    const response = await api.get('/products/trending');
    return response.data;
  },

  getCategories: async () => {
    const response = await api.get('/products/categories');
    return response.data;
  },
};

export default productService;