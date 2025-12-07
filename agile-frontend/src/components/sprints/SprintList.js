import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  DateRange as DateRangeIcon,
  Add as AddIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import sprintService from '../../services/sprintService';
import projectService from '../../services/projectService';
// Removed moment.js dependency

const SprintList = () => {
  const navigate = useNavigate();
  const [sprints, setSprints] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      fetchSprints(selectedProject);
    }
  }, [selectedProject]);

  const fetchProjects = async () => {
    try {
      const response = await projectService.getAllProjects();
      if (response.success && response.data) {
        setProjects(response.data);
        if (response.data.length > 0) {
          setSelectedProject(response.data[0].id);
        }
      }
    } catch (error) {
      toast.error('Error fetching projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchSprints = async (projectId) => {
    try {
      setLoading(true);
      const response = await sprintService.getAllSprintsByProjectId(projectId);
      if (response.success && response.data) {
        setSprints(response.data);
      }
    } catch (error) {
      console.error('Error fetching sprints:', error);
      
      // Handle 404 as no sprints found, not an error
      if (error.response?.status === 404) {
        setSprints([]);
        console.log('No sprints found for project ID:', projectId);
      } else {
        toast.error('Error fetching sprints');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (sprintId, newStatus) => {
    try {
      const sprint = sprints.find(s => s.id === sprintId);
      const updatedSprint = { ...sprint, status: newStatus };
      
      const response = await sprintService.changeSprintStatus(sprintId, updatedSprint);
      if (response.success) {
        toast.success('Sprint status updated');
        fetchSprints(selectedProject);
      }
    } catch (error) {
      toast.error('Error updating sprint status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PLANNED':
        return 'default';
      case 'ACTIVE':
        return 'primary';
      case 'COMPLETED':
        return 'success';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Sprints</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/app/sprints/create')}
        >
          Create Sprint
        </Button>
      </Box>

      <FormControl fullWidth sx={{ mb: 3 }}>
        <InputLabel>Select Project</InputLabel>
        <Select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          label="Select Project"
        >
          {projects.map((project) => (
            <MenuItem key={project.id} value={project.id}>
              {project.title}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Grid container spacing={3}>
        {sprints.map((sprint) => (
          <Grid item xs={12} md={6} lg={4} key={sprint.id}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {sprint.title}
                </Typography>
                
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <DateRangeIcon fontSize="small" />
                  <Typography variant="body2" color="textSecondary">
                    {new Date(sprint.startDate).toLocaleDateString()} - {new Date(sprint.endDate).toLocaleDateString()}
                  </Typography>
                </Box>
                
                <Chip
                  label={sprint.status}
                  color={getStatusColor(sprint.status)}
                  size="small"
                  sx={{ mb: 2 }}
                />
                
                <Typography variant="body2" color="textSecondary">
                  Project: {sprint.projectName || 'N/A'}
                </Typography>
              </CardContent>
              
              <CardActions>
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <Select
                    value={sprint.status}
                    onChange={(e) => handleStatusChange(sprint.id, e.target.value)}
                  >
                    <MenuItem value="PLANNED">Planned</MenuItem>
                    <MenuItem value="ACTIVE">Active</MenuItem>
                    <MenuItem value="COMPLETED">Completed</MenuItem>
                  </Select>
                </FormControl>
                <Button
                  size="small"
                  onClick={() => navigate(`/app/sprints/edit/${sprint.id}`)}
                >
                  Edit
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {selectedProject && sprints.length === 0 && (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body1" color="textSecondary">
            No sprints found for this project
          </Typography>
        </Paper>
      )}
      
      {!selectedProject && projects.length === 0 && (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body1" color="textSecondary">
            No projects available. Create a project first to manage sprints.
          </Typography>
        </Paper>
      )}
    </Container>
  );
};

export default SprintList;
