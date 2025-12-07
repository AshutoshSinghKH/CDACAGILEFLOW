import api from './api';

const projectService = {
  // Create new project
  createProject: async (projectData) => {
    const response = await api.post('/project/create-project', projectData);
    return response.data;
  },

  // Update project
  updateProject: async (projectId, projectData) => {
    const response = await api.put(`/project/update-project/${projectId}`, projectData);
    return response.data;
  },

  // Get project by ID
  getProjectById: async (projectId) => {
    const response = await api.get(`/project/get-project/${projectId}`);
    return response.data;
  },

  // Get all projects
  getAllProjects: async () => {
    const response = await api.get('/project/get-all-projects');
    return response.data;
  },

  // Add developer to project
  addDeveloperToProject: async (projectId, developerData) => {
    const response = await api.put(`/project/add-dev/${projectId}`, developerData);
    return response.data;
  },

  // Delete project
  deleteProject: async (projectId) => {
    const response = await api.delete(`/project/delete-project/${projectId}`);
    return response.data;
  }
};

export default projectService;
