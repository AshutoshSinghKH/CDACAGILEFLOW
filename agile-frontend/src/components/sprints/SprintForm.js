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
import sprintService from '../../services/sprintService';
import projectService from '../../services/projectService';
import userService from '../../services/userService';

const SprintForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const currentUser = userService.getCurrentUser();
  const [formData, setFormData] = useState({
    title: '',
    startDate: '',
    endDate: '',
    status: 'PLANNED',
    projectId: ''
  });

  useEffect(() => {
    fetchProjects();
    if (isEdit) {
      fetchSprint();
    }
  }, [id]);

  const fetchProjects = async () => {
    try {
      const response = await projectService.getAllProjects();
      if (response.success && response.data) {
        console.log('Current user:', currentUser);
        console.log('All projects:', response.data);
        
        // Filter projects based on user role
        let filteredProjects = response.data;
        
        // If user is not admin, only show projects they manage
        if (currentUser?.role !== 'ADMIN') {
          console.log('Filtering projects for PROJECT_MANAGER');
          console.log('Current user ID:', currentUser?.id);
          console.log('Current user sub:', currentUser?.sub);
          
          filteredProjects = response.data.filter(project => {
            console.log(`Project ${project.title}:`, {
              managerId: project.manager?.id,
              managerEmail: project.manager?.email,
              managerName: project.manager?.name
            });
            
            return project.manager?.id === currentUser?.id ||
                   project.manager?.email === currentUser?.sub ||
                   project.manager?.name === currentUser?.sub;
          });
          
          console.log('Filtered projects:', filteredProjects);
        }
        
        setProjects(filteredProjects);
      }
    } catch (error) {
      toast.error('Error fetching projects');
    }
  };

  const fetchSprint = async () => {
    try {
      setLoading(true);
      const response = await sprintService.getSprintById(id);
      if (response.success && response.data) {
        const sprint = response.data;
        setFormData({
          title: sprint.title || '',
          startDate: sprint.startDate || '',
          endDate: sprint.endDate || '',
          status: sprint.status || 'PLANNED',
          projectId: sprint.projectId || ''
        });
      }
    } catch (error) {
      toast.error('Error fetching sprint details');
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
    
    // Validate required fields
    if (!formData.title.trim()) {
      toast.error('Sprint title is required');
      return;
    }
    
    if (!formData.projectId) {
      toast.error('Project selection is required');
      return;
    }
    
    if (!formData.startDate || !formData.endDate) {
      toast.error('Start date and end date are required');
      return;
    }
    
    // Validate dates
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      toast.error('End date must be after start date');
      return;
    }
    
    setLoading(true);

    try {
      // Format data according to SprintRequestDTO
      const sprintData = {
        title: formData.title.trim(),
        startDate: formData.startDate, // Already in YYYY-MM-DD format from input[type="date"]
        endDate: formData.endDate,     // Already in YYYY-MM-DD format from input[type="date"]
        status: formData.status,
        projectId: parseInt(formData.projectId)
      };
      
      console.log('Submitting sprint data:', sprintData);
      
      let response;
      if (isEdit) {
        response = await sprintService.updateSprint(id, sprintData);
      } else {
        response = await sprintService.createSprint(sprintData);
      }

      if (response.success) {
        toast.success(`Sprint ${isEdit ? 'updated' : 'created'} successfully`);
        navigate('/app/sprints');
      } else {
        toast.error(response.message || 'Operation failed');
      }
    } catch (error) {
      console.error('Sprint submission error:', error);
      if (error.response && error.response.data && error.response.data.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error(`Error ${isEdit ? 'updating' : 'creating'} sprint`);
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

  // Check if user has permission to create sprints
  const canCreateSprints = currentUser?.role === 'PROJECT_MANAGER' || currentUser?.role === 'ADMIN';
  
  if (!isEdit && !canCreateSprints) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">
          Only Project Managers can create sprints. Your current role is: {currentUser?.role || 'Unknown'}
        </Alert>
        <Button onClick={() => navigate('/app/sprints')} sx={{ mt: 2 }}>
          Go Back to Sprints
        </Button>
      </Container>
    );
  }
  
  if (projects.length === 0 && !loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="warning">
          No projects available to create sprints for. {currentUser?.role === 'ADMIN' ? 'Create a project first.' : 'You need to be assigned as a project manager to create sprints.'}
        </Alert>
        <Button onClick={() => navigate('/app/projects')} sx={{ mt: 2 }}>
          Go to Projects
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          {isEdit ? 'Edit Sprint' : 'Create New Sprint'}
        </Typography>
        
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
          <TextField
            fullWidth
            required
            label="Sprint Title"
            name="title"
            value={formData.title}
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
          
          <TextField
            fullWidth
            required
            label="Start Date"
            name="startDate"
            type="date"
            value={formData.startDate}
            onChange={handleChange}
            margin="normal"
            InputLabelProps={{
              shrink: true,
            }}
          />
          
          <TextField
            fullWidth
            required
            label="End Date"
            name="endDate"
            type="date"
            value={formData.endDate}
            onChange={handleChange}
            margin="normal"
            InputLabelProps={{
              shrink: true,
            }}
          />
          
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Status</InputLabel>
            <Select
              name="status"
              value={formData.status}
              onChange={handleChange}
              label="Status"
            >
              <MenuItem value="PLANNED">Planned</MenuItem>
              <MenuItem value="ACTIVE">Active</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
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
              onClick={() => navigate('/app/sprints')}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default SprintForm;
