import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Typography,
  Box,
  IconButton,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Add as AddIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import projectService from '../../services/projectService';
import userService from '../../services/userService';

const ProjectList = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, projectId: null });
  const currentUser = userService.getCurrentUser();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectService.getAllProjects();
      if (response.success && response.data) {
        setProjects(response.data);
      }
    } catch (error) {
      toast.error('Error fetching projects');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await projectService.deleteProject(deleteDialog.projectId);
      if (response.success) {
        toast.success('Project deleted successfully');
        fetchProjects();
      }
    } catch (error) {
      toast.error('Error deleting project');
    } finally {
      setDeleteDialog({ open: false, projectId: null });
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
        <Typography variant="h4">Projects</Typography>
        {/* Only ADMIN can create projects */}
        {currentUser?.role === 'ADMIN' && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/app/projects/create')}
          >
            Create Project
          </Button>
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Manager</TableCell>
              <TableCell>Developers</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {projects.map((project) => (
              <TableRow key={project.id}>
                <TableCell>{project.title}</TableCell>
                <TableCell>{project.description || 'N/A'}</TableCell>
                <TableCell>
                  <Chip label={project.manager?.name || 'N/A'} size="small" />
                </TableCell>
                <TableCell>
                  {project.developers?.length > 0 ? (
                    project.developers.map((dev) => (
                      <Chip key={dev.id} label={dev.name} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                    ))
                  ) : (
                    'No developers assigned'
                  )}
                </TableCell>
                <TableCell align="center">
                  {/* Edit - Only ADMIN can update projects */}
                  {currentUser?.role === 'ADMIN' && (
                    <IconButton
                      color="info"
                      onClick={() => navigate(`/app/projects/edit/${project.id}`)}
                      title="Edit Project (Admin Only)"
                    >
                      <EditIcon />
                    </IconButton>
                  )}
                  
                  {/* Delete - Only ADMIN can delete projects */}
                  {currentUser?.role === 'ADMIN' && (
                    <IconButton
                      color="error"
                      onClick={() => setDeleteDialog({ open: true, projectId: project.id })}
                      title="Delete Project (Admin Only)"
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                  
                  {/* Add Developer - Only PROJECT_MANAGER of this project can add developers */}
                  {currentUser?.role === 'PROJECT_MANAGER' && (
                    project.manager?.id === currentUser?.id ||
                    project.manager?.email === currentUser?.sub ||
                    project.manager?.name === currentUser?.sub
                  ) && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => navigate(`/app/projects/${project.id}/add-developers`)}
                      sx={{ ml: 1 }}
                    >
                      Add Devs
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, projectId: null })}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this project? This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, projectId: null })}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProjectList;
