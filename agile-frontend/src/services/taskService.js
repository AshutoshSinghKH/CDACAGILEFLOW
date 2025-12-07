import api from './api';

const taskService = {
  // Create new task
  createTask: async (taskData) => {
    const response = await api.post('/tasks/create-task', taskData);
    return response.data;
  },

  // Change task status
  changeTaskStatus: async (taskId, taskData) => {
    const response = await api.put(`/tasks/change-status/${taskId}`, taskData);
    return response.data;
  },

  // Get all tasks
  getAllTasks: async () => {
    const response = await api.get('/tasks/getAll-tasks');
    return response.data;
  },

  // Update task
  updateTask: async (taskId, taskData) => {
    const response = await api.put(`/tasks/update-task/${taskId}`, taskData);
    return response.data;
  }
};

export default taskService;
