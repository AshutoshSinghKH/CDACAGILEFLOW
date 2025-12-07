import api from './api';

const userService = {
  // Register user
  register: async (registerData) => {
    const response = await api.post('/user/register', registerData);
    return response.data;
  },

  // Login user
  login: async (loginData) => {
    const response = await api.post('/user/login', loginData);
    if (response.data.success && response.data.data) {
      localStorage.setItem('token', response.data.data);
      // Decode JWT to get user info
      const tokenPayload = JSON.parse(atob(response.data.data.split('.')[1]));
      localStorage.setItem('user', JSON.stringify(tokenPayload));
    }
    return response.data;
  },

  // Get all developers for PM
  getDevelopers: async () => {
    const response = await api.get('/user/get-developers');
    return response.data;
  },

  // Delete user
  deleteUser: async (id) => {
    const response = await api.delete(`/user/delete/${id}`);
    return response.data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  // Get current user
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};

export default userService;
