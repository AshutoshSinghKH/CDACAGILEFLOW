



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
  Chip,
  CircularProgress,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import {
  Edit as EditIcon,
  Add as AddIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import taskService from '../../services/taskService';
import userService from '../../services/userService';
import projectService from '../../services/projectService';

const TaskList = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState({});
  const [loading, setLoading] = useState(true);
  const currentUser = userService.getCurrentUser();

  // For editing modal
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (editingTask) {
      setEditTitle(editingTask.title);
      setEditDescription(editingTask.description || '');
      setEditStatus(editingTask.status);
    }
  }, [editingTask]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await taskService.getAllTasks();
      if (response.success && response.data) {
        setTasks(response.data);
        
        // Fetch project details for each unique projectId
        const uniqueProjectIds = [...new Set(response.data.map(task => task.projectId).filter(id => id))];
        const projectsMap = {};
        
        for (const projectId of uniqueProjectIds) {
          try {
            const projectResponse = await projectService.getProjectById(projectId);
            if (projectResponse.success && projectResponse.data) {
              projectsMap[projectId] = projectResponse.data.title;
            }
          } catch (error) {
            console.error(`Error fetching project ${projectId}:`, error);
            projectsMap[projectId] = `Project ${projectId}`;
          }
        }
        
        setProjects(projectsMap);
      }
    } catch (error) {
      toast.error('Error fetching tasks');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const currentTask = tasks.find(task => task.id === taskId);
      if (!currentTask) {
        toast.error('Task not found');
        return;
      }
      
      const statusUpdateData = {
        title: currentTask.title,
        description: currentTask.description || '',
        status: newStatus,
        assignedToId: currentTask.assignedTo?.id,
        projectId: currentTask.projectId
      };
      
      if (!statusUpdateData.title) {
        toast.error('Task title is missing');
        return;
      }
      if (!statusUpdateData.assignedToId) {
        toast.error('Assigned user ID is missing');
        return;
      }
      if (!statusUpdateData.projectId) {
        toast.error('Project ID is missing');
        return;
      }
      
      const response = await taskService.changeTaskStatus(taskId, statusUpdateData);
      if (response.success) {
        toast.success('Task status updated successfully!');
        fetchTasks();
      } else {
        toast.error(response.message || 'Failed to update task status');
      }
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        toast.error(error.response.data.message);
      } else if (error.response && error.response.status === 400) {
        toast.error('Validation error - check console for details');
      } else {
        toast.error('Error updating task status');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'TODO':
        return 'default';
      case 'IN_PROGRESS':
        return 'primary';
      case 'DONE':
        return 'success';
      default:
        return 'default';
    }
  };

  // Handle saving edits from modal
  const handleEditSave = async () => {
    try {
      if (!editTitle.trim()) {
        toast.error('Task title is required');
        return;
      }

      const updateData = {
        title: editTitle,
        description: editDescription,
        status: editStatus,
        assignedToId: editingTask.assignedTo?.id,
        projectId: editingTask.projectId
      };

      const response = await taskService.updateTask(editingTask.id, updateData);
      if (response.success) {
        toast.success('Task updated successfully');
        setEditingTask(null);
        fetchTasks();
      } else {
        toast.error(response.message || 'Failed to update task');
      }
    } catch (error) {
      toast.error('Error updating task');
      console.error(error);
    }
  };

  const handleEditCancel = () => {
    setEditingTask(null);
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
        <Typography variant="h4">Tasks</Typography>
        {/* Only PROJECT_MANAGER can create tasks */}
        {currentUser?.role === 'PROJECT_MANAGER' && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/app/tasks/create')}
          >
            Create Task
          </Button>
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Project</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tasks.map((task) => (
              <TableRow key={task.id}>
                <TableCell>{task.title}</TableCell>
                <TableCell>{task.description || 'N/A'}</TableCell>
                <TableCell>{projects[task.projectId] || `Project ID: ${task.projectId}` || 'N/A'}</TableCell>
                <TableCell>
                  <Chip label={task.assignedTo?.name || 'Unassigned'} size="small" />
                </TableCell>
                <TableCell>
                  {(currentUser?.role === 'PROJECT_MANAGER') || 
                   (currentUser?.role === 'DEVELOPER' && (
                    task.assignedTo?.id === currentUser?.id || 
                    task.assignedTo?.email === currentUser?.sub ||
                    task.assignedTo?.name === currentUser?.sub
                   )) ? (
                    <FormControl size="small">
                      <Select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                      >
                        <MenuItem value="TODO">To Do</MenuItem>
                        <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                        <MenuItem value="DONE">Done</MenuItem>
                      </Select>
                    </FormControl>
                  ) : (
                    <Chip 
                      label={task.status === 'TODO' ? 'To Do' : task.status === 'IN_PROGRESS' ? 'In Progress' : 'Done'} 
                      color={getStatusColor(task.status)} 
                      size="small" 
                    />
                  )}
                </TableCell>
                <TableCell align="center">
                  {currentUser?.role === 'PROJECT_MANAGER' && (
                    <IconButton
                      color="info"
                      onClick={() => setEditingTask(task)}
                      title="Edit Task (Project Manager Only)"
                    >
                      <EditIcon />
                    </IconButton>
                  )}
                  {currentUser?.role === 'DEVELOPER' && (
                    <Typography variant="caption" color="textSecondary">
                      Status Only
                    </Typography>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Edit Task Modal */}
      <Dialog open={Boolean(editingTask)} onClose={handleEditCancel} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Task</DialogTitle>
        <DialogContent>
          <TextField
            label="Title"
            fullWidth
            margin="normal"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
          />
          <TextField
            label="Description"
            fullWidth
            margin="normal"
            multiline
            rows={4}
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
          />
          <FormControl fullWidth margin="normal">
            <Select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
            >
              <MenuItem value="TODO">To Do</MenuItem>
              <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
              <MenuItem value="DONE">Done</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleEditCancel}>Cancel</Button>
          <Button variant="contained" onClick={handleEditSave}>Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default TaskList;






/*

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
  Chip,
  CircularProgress,
  IconButton,
  Select,
  MenuItem,
  FormControl
} from '@mui/material';
import {
  Edit as EditIcon,
  Add as AddIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import taskService from '../../services/taskService';
import userService from '../../services/userService';
import projectService from '../../services/projectService';

const TaskList = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState({});
  const [loading, setLoading] = useState(true);
  const currentUser = userService.getCurrentUser();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await taskService.getAllTasks();
      if (response.success && response.data) {
        setTasks(response.data);
        
        // Fetch project details for each unique projectId
        const uniqueProjectIds = [...new Set(response.data.map(task => task.projectId).filter(id => id))];
        const projectsMap = {};
        
        for (const projectId of uniqueProjectIds) {
          try {
            const projectResponse = await projectService.getProjectById(projectId);
            if (projectResponse.success && projectResponse.data) {
              projectsMap[projectId] = projectResponse.data.title;
            }
          } catch (error) {
            console.error(`Error fetching project ${projectId}:`, error);
            projectsMap[projectId] = `Project ${projectId}`;
          }
        }
        
        setProjects(projectsMap);
      }
    } catch (error) {
      toast.error('Error fetching tasks');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      console.log('Updating task status:', { taskId, newStatus, currentUser: currentUser?.role });
      
      // Find the current task to get all required fields
      const currentTask = tasks.find(task => task.id === taskId);
      if (!currentTask) {
        toast.error('Task not found');
        return;
      }
      
      // Backend expects complete TaskRequestDTO with all required fields
      const statusUpdateData = {
        title: currentTask.title,
        description: currentTask.description || '',
        status: newStatus,
        assignedToId: currentTask.assignedTo?.id,
        projectId: currentTask.projectId
      };
      
      console.log('Sending status update data:', statusUpdateData);
      console.log('Current task object:', currentTask);
      console.log('Task assignedTo:', currentTask.assignedTo);
      console.log('Task project:', currentTask.project);
      
      // Validate required fields before sending
      if (!statusUpdateData.title) {
        toast.error('Task title is missing');
        return;
      }
      if (!statusUpdateData.assignedToId) {
        toast.error('Assigned user ID is missing');
        return;
      }
      if (!statusUpdateData.projectId) {
        toast.error('Project ID is missing');
        return;
      }
      
      const response = await taskService.changeTaskStatus(taskId, statusUpdateData);
      console.log('Status update response:', response);
      
      if (response.success) {
        toast.success('Task status updated successfully!');
        fetchTasks();
      } else {
        toast.error(response.message || 'Failed to update task status');
      }
    } catch (error) {
      console.error('Error updating task status:', error);
      console.error('Error response:', error.response);
      console.error('Error response data:', error.response?.data);
      console.error('Error response status:', error.response?.status);
      
      if (error.response && error.response.data && error.response.data.message) {
        toast.error(error.response.data.message);
      } else if (error.response && error.response.status === 400) {
        toast.error('Validation error - check console for details');
      } else {
        toast.error('Error updating task status');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'TODO':
        return 'default';
      case 'IN_PROGRESS':
        return 'primary';
      case 'DONE':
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
        <Typography variant="h4">Tasks</Typography>
        {}
        {currentUser?.role === 'PROJECT_MANAGER' && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/tasks/create')}
          >
            Create Task
          </Button>
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Project</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tasks.map((task) => {
              console.log('Task:', task.title, 'assignedTo:', task.assignedTo, 'currentUser:', currentUser);
              return (
              <TableRow key={task.id}>
                <TableCell>{task.title}</TableCell>
                <TableCell>{task.description || 'N/A'}</TableCell>
                <TableCell>{projects[task.projectId] || `Project ID: ${task.projectId}` || 'N/A'}</TableCell>
                <TableCell>
                  <Chip label={task.assignedTo?.name || 'Unassigned'} size="small" />
                </TableCell>
                <TableCell>
                  {}
                  {(currentUser?.role === 'PROJECT_MANAGER') || 
                   (currentUser?.role === 'DEVELOPER' && (
                    task.assignedTo?.id === currentUser?.id || 
                    task.assignedTo?.email === currentUser?.sub ||
                    task.assignedTo?.name === currentUser?.sub
                   )) ? (
                    <FormControl size="small">
                      <Select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                      >
                        <MenuItem value="TODO">To Do</MenuItem>
                        <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                        <MenuItem value="DONE">Done</MenuItem>
                      </Select>
                    </FormControl>
                  ) : (
                    <Chip 
                      label={task.status === 'TODO' ? 'To Do' : task.status === 'IN_PROGRESS' ? 'In Progress' : 'Done'} 
                      color={getStatusColor(task.status)} 
                      size="small" 
                    />
                  )}
                </TableCell>
                <TableCell align="center">
                  {}
                  {currentUser?.role === 'PROJECT_MANAGER' && (
                    <IconButton
                      color="info"
                      onClick={() => navigate(`/tasks/edit/${task.id}`)}
                      title="Edit Task (Project Manager Only)"
                    >
                      <EditIcon />
                    </IconButton>
                  )}
                  
                  {currentUser?.role === 'DEVELOPER' && (
                    <Typography variant="caption" color="textSecondary">
                      Status Only
                    </Typography>
                  )}
                </TableCell>
              </TableRow>
            )})}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default TaskList;

*/