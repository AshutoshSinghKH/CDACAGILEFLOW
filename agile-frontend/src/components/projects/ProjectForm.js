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
  CircularProgress
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import projectService from '../../services/projectService';
import adminService from '../../services/adminService';
import userService from '../../services/userService';

const ProjectForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  
  const [loading, setLoading] = useState(false);
  const [managers, setManagers] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    managerId: ''
  });
  
  const currentUser = userService.getCurrentUser();

  useEffect(() => {
    fetchManagers();
    if (isEdit) {
      fetchProject();
    }
  }, [id]);

  const fetchManagers = async () => {
    try {
      const response = await adminService.getAllUsers();
      if (response.success && response.data) {
        setManagers(response.data);
      }
    } catch (error) {
      toast.error('Error fetching project managers');
    }
  };


  const fetchProject = async () => {
    try {
      setLoading(true);
      const response = await projectService.getProjectById(id);
      if (response.success && response.data) {
        const project = response.data;
        setFormData({
          title: project.title || '',
          description: project.description || '',
          managerId: project.manager?.id || ''
        });
      }
    } catch (error) {
      toast.error('Error fetching project details');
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
    
    // Check if user is admin for create operation
    if (!isEdit && currentUser?.role !== 'ADMIN') {
      toast.error('Only administrators can create projects');
      return;
    }
    
    setLoading(true);

    try {
      // Format data according to backend DTOs
      const projectData = {
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        managerId: parseInt(formData.managerId),
        developerIds: [] // Empty array as backend might expect this field
      };
      
      console.log('Sending project data:', projectData);
      console.log('Form data before processing:', formData);
      
      let response;
      if (isEdit) {
        response = await projectService.updateProject(id, projectData);
      } else {
        response = await projectService.createProject(projectData);
      }

      if (response.success) {
        toast.success(`Project ${isEdit ? 'updated' : 'created'} successfully`);
        navigate('/app/projects');
      } else {
        toast.error(response.message || 'Operation failed');
      }
    } catch (error) {
      console.error('Full Error:', error);
      console.error('Error Response:', error.response);
      console.error('Error Data:', error.response?.data);
      console.error('Error Status:', error.response?.status);
      
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.response?.status === 500) {
        toast.error('Server error. Please check backend is running and try again.');
      } else {
        toast.error(`Error ${isEdit ? 'updating' : 'creating'} project`);
      }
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

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          {isEdit ? 'Edit Project' : 'Create New Project'}
        </Typography>
        
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
          <TextField
            fullWidth
            required
            label="Project Title"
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
            <InputLabel>Project Manager</InputLabel>
            <Select
              name="managerId"
              value={formData.managerId}
              onChange={handleChange}
              label="Project Manager"
            >
              {managers.map((manager) => (
                <MenuItem key={manager.id} value={manager.id}>
                  {manager.name} - {manager.email}
                </MenuItem>
              ))}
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
              onClick={() => navigate('/app/projects')}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default ProjectForm;
