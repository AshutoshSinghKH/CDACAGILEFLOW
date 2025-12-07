import api from './api';

const adminService = {
  // Get all project managers
  getAllUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },

  // Get user by ID
  getUserById: async (userId) => {
    const response = await api.get(`/admin/getUser/${userId}`);
    return response.data;
  },

  // Delete user (project manager)
  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  }
};

export default adminService;
