import api from './api';

const sprintService = {
  // Create new sprint
  createSprint: async (sprintData) => {
    const response = await api.post('/sprints/create-sprint', sprintData);
    return response.data;
  },

  // Update sprint
  updateSprint: async (sprintId, sprintData) => {
    const response = await api.put(`/sprints/update-sprint/${sprintId}`, sprintData);
    return response.data;
  },

  // Get sprint by ID
  getSprintById: async (sprintId) => {
    const response = await api.get(`/sprints/get-sprint/${sprintId}`);
    return response.data;
  },

  // Change sprint status
  changeSprintStatus: async (sprintId, statusData) => {
    const response = await api.put(`/sprints/change-status/${sprintId}`, statusData);
    return response.data;
  },

  // Get all sprints by project ID
  getAllSprintsByProjectId: async (projectId) => {
    const response = await api.get(`/sprints/get-all-sprints/${projectId}`);
    return response.data;
  }
};

export default sprintService;
