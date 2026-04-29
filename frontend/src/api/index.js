const BASE_URL = '/api';

async function request(url, options = {}) {
  const token = localStorage.getItem('token');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(BASE_URL + url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || '请求失败');
    }

    return data;
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
}

export const userApi = {
  login: (username, password) => request('/users/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  }),
  
  register: (userData) => request('/users/register', {
    method: 'POST',
    body: JSON.stringify(userData)
  }),
  
  getCurrentUser: () => request('/users/me'),
  
  updateUser: (userData) => request('/users/me', {
    method: 'PUT',
    body: JSON.stringify(userData)
  }),
  
  updatePassword: (oldPassword, newPassword) => request('/users/password', {
    method: 'PUT',
    body: JSON.stringify({ oldPassword, newPassword })
  })
};

export const articleApi = {
  getList: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key]) searchParams.append(key, params[key]);
    });
    const queryString = searchParams.toString();
    return request('/articles' + (queryString ? `?${queryString}` : ''));
  },
  
  getById: (id) => request(`/articles/${id}`),
  
  create: (data) => request('/articles', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  update: (id, data) => request(`/articles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  
  delete: (id) => request(`/articles/${id}`, {
    method: 'DELETE'
  }),
  
  getArchives: () => request('/articles/archives')
};

export const categoryApi = {
  getList: () => request('/categories'),
  
  getById: (id) => request(`/categories/${id}`),
  
  create: (data) => request('/categories', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  update: (id, data) => request(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  
  delete: (id) => request(`/categories/${id}`, {
    method: 'DELETE'
  })
};

export const tagApi = {
  getList: () => request('/tags'),
  
  getById: (id) => request(`/tags/${id}`),
  
  create: (data) => request('/tags', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  delete: (id) => request(`/tags/${id}`, {
    method: 'DELETE'
  })
};

export const commentApi = {
  getList: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key]) searchParams.append(key, params[key]);
    });
    const queryString = searchParams.toString();
    return request('/comments' + (queryString ? `?${queryString}` : ''));
  },
  
  create: (data) => request('/comments', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  updateStatus: (id, status) => request(`/comments/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status })
  }),
  
  delete: (id) => request(`/comments/${id}`, {
    method: 'DELETE'
  })
};
