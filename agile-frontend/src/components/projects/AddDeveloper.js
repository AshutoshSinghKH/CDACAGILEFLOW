import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Grid
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import projectService from '../../services/projectService';
import userService from '../../services/userService';

const AddDeveloper = () => {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [developers, setDevelopers] = useState([]);
  const [selectedDeveloper, setSelectedDeveloper] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const currentUser = userService.getCurrentUser();

  useEffect(() => {
    fetchProjectAndDevelopers();
  }, [projectId]);

  const fetchProjectAndDevelopers = async () => {
    try {
      setLoading(true);
      
      // Fetch project details
      const projectResponse = await projectService.getProjectById(projectId);
      if (projectResponse.success && projectResponse.data) {
        setProject(projectResponse.data);
      }
      
      // Fetch all developers
      const developersResponse = await userService.getDevelopers();
      if (developersResponse.success && developersResponse.data) {
        setDevelopers(developersResponse.data);
      }
    } catch (error) {
      toast.error('Error fetching data');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDeveloper = async () => {
    if (!selectedDeveloper) {
      toast.error('Please select a developer');
      return;
    }

    try {
      setSubmitting(true);
      
      const developerData = {
        developerIds: [parseInt(selectedDeveloper)]
      };
      
      const response = await projectService.addDeveloperToProject(projectId, developerData);
      
      if (response.success) {
        toast.success('Developer added to project successfully!');
        navigate('/app/projects');
      } else {
        toast.error(response.message || 'Failed to add developer');
      }
    } catch (error) {
      console.error('Error adding developer:', error);
      if (error.response && error.response.data && error.response.data.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Error adding developer to project');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Check if current user is the project manager of this project
  const canAddDevelopers = currentUser?.role === 'PROJECT_MANAGER' && (
                          project?.manager?.id === currentUser?.id ||
                          project?.manager?.email === currentUser?.sub ||
                          project?.manager?.name === currentUser?.sub
                          );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!canAddDevelopers) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">
          Only the Project Manager of this project can add developers. 
          Current user role: {currentUser?.role || 'Unknown'}
        </Alert>
        <Button onClick={() => navigate('/app/projects')} sx={{ mt: 2 }}>
          Go Back to Projects
        </Button>
      </Container>
    );
  }

  // Filter out developers who are already assigned to this project
  const availableDevelopers = developers.filter(dev => 
    !project?.developers?.some(projDev => projDev.id === dev.id)
  );

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Add Developer to Project
        </Typography>
        
        <Typography variant="h6" color="textSecondary" gutterBottom>
          Project: {project?.title}
        </Typography>
        
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            Current Developers ({project?.developers?.length || 0}/3):
          </Typography>
          <Grid container spacing={1} sx={{ mb: 3 }}>
            {project?.developers?.length > 0 ? (
              project.developers.map((dev) => (
                <Grid item key={dev.id}>
                  <Chip label={`${dev.name} - ${dev.email}`} color="primary" />
                </Grid>
              ))
            ) : (
              <Grid item>
                <Typography variant="body2" color="textSecondary">
                  No developers assigned yet
                </Typography>
              </Grid>
            )}
          </Grid>
          
          {project?.developers?.length >= 3 ? (
            <Alert severity="warning" sx={{ mb: 3 }}>
              Maximum limit of 3 developers reached for this project.
            </Alert>
          ) : availableDevelopers.length === 0 ? (
            <Alert severity="info" sx={{ mb: 3 }}>
              No additional developers available to assign.
            </Alert>
          ) : (
            <>
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Select Developer to Add</InputLabel>
                <Select
                  value={selectedDeveloper}
                  onChange={(e) => setSelectedDeveloper(e.target.value)}
                  label="Select Developer to Add"
                >
                  {availableDevelopers.map((dev) => (
                    <MenuItem key={dev.id} value={dev.id}>
                      {dev.name} - {dev.email}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  onClick={handleAddDeveloper}
                  disabled={submitting || !selectedDeveloper}
                >
                  {submitting ? <CircularProgress size={24} /> : 'Add Developer'}
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/app/projects')}
                >
                  Cancel
                </Button>
              </Box>
            </>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

export default AddDeveloper;
