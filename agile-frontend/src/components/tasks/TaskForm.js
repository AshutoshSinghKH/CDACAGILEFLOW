import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import taskService from '../../services/taskService';
import projectService from '../../services/projectService';
import userService from '../../services/userService';

const TaskForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const currentUser = userService.getCurrentUser();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'TODO',
    assignedToId: '',
    projectId: ''
  });

  useEffect(() => {
    fetchProjects();
    fetchDevelopers();
    if (isEdit) {
      fetchTask();
    }
  }, [id]);

  const fetchProjects = async () => {
    try {
      const response = await projectService.getAllProjects();
      if (response.success && response.data) {
        setProjects(response.data);
      }
    } catch (error) {
      toast.error('Error fetching projects');
    }
  };

  const fetchDevelopers = async () => {
    try {
      const response = await userService.getDevelopers();
      if (response.success && response.data) {
        setDevelopers(response.data);
      }
    } catch (error) {
      toast.error('Error fetching developers');
    }
  };

  const fetchTask = async () => {
    try {
      setLoading(true);
      // Since we don't have a getTaskById in the backend, we'll get all tasks and filter
      const response = await taskService.getAllTasks();
      if (response.success && response.data) {
        const task = response.data.find(t => t.id === parseInt(id));
        if (task) {
          setFormData({
            title: task.title || '',
            description: task.description || '',
            status: task.status || 'TODO',
            assignedToId: task.assignedTo?.id || '',
            projectId: task.project?.id || ''
          });
        }
      }
    } catch (error) {
      toast.error('Error fetching task details');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Format data according to TaskRequestDTO
      const taskData = {
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        status: formData.status,
        assignedToId: parseInt(formData.assignedToId),
        projectId: parseInt(formData.projectId)
      };
      
      let response;
      if (isEdit) {
        response = await taskService.updateTask(id, taskData);
      } else {
        response = await taskService.createTask(taskData);
      }

      if (response.success) {
        toast.success(`Task ${isEdit ? 'updated' : 'created'} successfully`);
        navigate('/tasks');
      } else {
        toast.error(response.message || 'Operation failed');
      }
    } catch (error) {
      toast.error(`Error ${isEdit ? 'updating' : 'creating'} task`);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  // Check if user has permission to create/edit tasks
  const canManageTasks = currentUser?.role === 'PROJECT_MANAGER';
  
  if (!canManageTasks) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">
          Only Project Managers can {isEdit ? 'edit' : 'create'} tasks. Your current role is: {currentUser?.role || 'Unknown'}
        </Alert>
        <Button onClick={() => navigate('/tasks')} sx={{ mt: 2 }}>
          Go Back to Tasks
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          {isEdit ? 'Edit Task' : 'Create New Task'}
        </Typography>
        
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
          <TextField
            fullWidth
            required
            label="Task Title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            margin="normal"
          />
          
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            margin="normal"
          />
          
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Project</InputLabel>
            <Select
              name="projectId"
              value={formData.projectId}
              onChange={handleChange}
              label="Project"
            >
              {projects.map((project) => (
                <MenuItem key={project.id} value={project.id}>
                  {project.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Assign To</InputLabel>
            <Select
              name="assignedToId"
              value={formData.assignedToId}
              onChange={handleChange}
              label="Assign To"
            >
              {developers.map((dev) => (
                <MenuItem key={dev.id} value={dev.id}>
                  {dev.name} - {dev.email}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Status</InputLabel>
            <Select
              name="status"
              value={formData.status}
              onChange={handleChange}
              label="Status"
            >
              <MenuItem value="TODO">To Do</MenuItem>
              <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
              <MenuItem value="DONE">Done</MenuItem>
            </Select>
          </FormControl>
          
          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : (isEdit ? 'Update' : 'Create')}
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/tasks')}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default TaskForm;
