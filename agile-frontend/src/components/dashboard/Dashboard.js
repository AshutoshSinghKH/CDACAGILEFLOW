import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Button
} from '@mui/material';
import {
  Assignment as ProjectIcon,
  Loop as SprintIcon,
  Task as TaskIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import projectService from '../../services/projectService';
import taskService from '../../services/taskService';
import userService from '../../services/userService';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeSprints: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0
  });
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const currentUser = userService.getCurrentUser();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch projects
      const projectsResponse = await projectService.getAllProjects();
      if (projectsResponse.success && projectsResponse.data) {
        setProjects(projectsResponse.data);
        setStats(prev => ({ ...prev, totalProjects: projectsResponse.data.length }));
      }

      // Fetch tasks
      const tasksResponse = await taskService.getAllTasks();
      if (tasksResponse.success && tasksResponse.data) {
        setTasks(tasksResponse.data);
        
        const completedTasks = tasksResponse.data.filter(task => task.status === 'COMPLETED').length;
        const inProgressTasks = tasksResponse.data.filter(task => task.status === 'IN_PROGRESS').length;
        const pendingTasks = tasksResponse.data.filter(task => task.status === 'TODO').length;
        
        setStats(prev => ({
          ...prev,
          totalTasks: tasksResponse.data.length,
          completedTasks,
          inProgressTasks,
          pendingTasks
        }));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const taskStatusData = [
    { name: 'Completed', value: stats.completedTasks, color: '#4caf50' },
    { name: 'In Progress', value: stats.inProgressTasks, color: '#ff9800' },
    { name: 'Pending', value: stats.pendingTasks, color: '#f44336' }
  ];

  const StatCard = ({ title, value, icon, color, onClick }) => (
    <Card 
      sx={{ 
        height: '100%', 
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { transform: 'scale(1.02)', transition: 'transform 0.2s' } : {}
      }}
      onClick={onClick}
    >
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div">
              {value}
            </Typography>
          </Box>
          <Box sx={{ color: color || 'primary.main' }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Welcome back, {currentUser?.name || 'User'}!
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Here's your project overview
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Stat Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Projects"
            value={stats.totalProjects}
            icon={<ProjectIcon fontSize="large" />}
            color="#1976d2"
            onClick={() => navigate('/app/projects')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Tasks"
            value={stats.totalTasks}
            icon={<TaskIcon fontSize="large" />}
            color="#9c27b0"
            onClick={() => navigate('/app/tasks')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Completed Tasks"
            value={stats.completedTasks}
            icon={<CheckCircleIcon fontSize="large" />}
            color="#4caf50"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="In Progress"
            value={stats.inProgressTasks}
            icon={<TrendingUpIcon fontSize="large" />}
            color="#ff9800"
          />
        </Grid>

        {/* Task Status Pie Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Task Status Distribution
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={taskStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {taskStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Recent Projects */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">
                Recent Projects
              </Typography>
              <Button 
                size="small" 
                onClick={() => navigate('/app/projects')}
              >
                View All
              </Button>
            </Box>
            {projects.slice(0, 5).map((project) => (
              <Box key={project.id} sx={{ mb: 2 }}>
                <Typography variant="subtitle1">{project.title}</Typography>
                <Typography variant="body2" color="textSecondary">
                  Manager: {project.manager?.name || 'N/A'}
                </Typography>
              </Box>
            ))}
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box display="flex" gap={2} flexWrap="wrap">
              {/* Only ADMIN can create projects */}
              {currentUser?.role === 'ADMIN' && (
                <Button 
                  variant="contained" 
                  startIcon={<ProjectIcon />}
                  onClick={() => navigate('/app/projects/create')}
                >
                  Create Project
                </Button>
              )}
              <Button 
                variant="outlined" 
                startIcon={<SprintIcon />}
                onClick={() => navigate('/app/sprints/create')}
              >
                Create Sprint
              </Button>
              <Button 
                variant="outlined" 
                startIcon={<TaskIcon />}
                onClick={() => navigate('/app/tasks/create')}
              >
                Create Task
              </Button>
              <Button 
                variant="outlined" 
                startIcon={<PeopleIcon />}
                onClick={() => navigate('/app/team')}
              >
                Manage Team
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;
