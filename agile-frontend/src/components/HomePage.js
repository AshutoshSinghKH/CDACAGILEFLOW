import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import userService from '../services/userService';
import {
  Container,
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  Paper,
  Chip,
  Avatar
} from '@mui/material';
import {
  ArrowForward as ArrowRightIcon,
  CheckCircle as CheckCircleIcon,
  PlayArrow as PlayCircleIcon,
  BarChart as ChartBarIcon,
  Group as UserGroupIcon,
  ListAlt as ClipboardIcon
} from '@mui/icons-material';

const HomePage = () => {
  const navigate = useNavigate();

  // user login check kar raha Check if user is logged in, redirect to dashboard if yes
  useEffect(() => {
    if (userService.isAuthenticated()) {
      navigate('/app/dashboard', { replace: true });
    }
  }, [navigate]);

  const features = [
    {
      icon: ClipboardIcon,
      title: "Visual Task Management Made Simple",
      description: "Organize your work with intuitive drag-and-drop Kanban boards. Move tasks seamlessly between To Do, In Progress, and Done columns while tracking priority levels and team assignments in real-time.",
      highlight: "Interactive Kanban Boards"
    },
    {
      icon: UserGroupIcon,
      title: "Collaborate Effortlessly Across Teams",
      description: "Enable seamless teamwork with role-based permissions for Admins, Project Managers, and Developers. Share updates instantly, assign tasks dynamically, and maintain transparency throughout your project lifecycle.",
      highlight: "Real-Time Collaboration"
    },
    {
      icon: ChartBarIcon,
      title: "Complete Project Oversight in One Place",
      description: "Manage projects, sprints, and tasks from a unified dashboard. Track progress with detailed analytics, monitor team performance, and ensure nothing falls through the cracks with our comprehensive project insights.",
      highlight: "Centralized Task Management"
    }
  ];

  const stats = [
    { label: "Projects Managed", value: "500+" },
    { label: "Active Teams", value: "150+" },
    { label: "Tasks Completed", value: "10K+" },
    { label: "Happy Developers", value: "1000+" }
  ];

  const techStack = [
    { name: "React & Material-UI", category: "Frontend" },
    { name: "Spring Boot", category: "Backend" },
    { name: "MySQL", category: "Database" },
    { name: "JWT Security", category: "Authentication" }
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Navigation */}
      <AppBar position="static" sx={{ bgcolor: 'white', color: 'text.primary', boxShadow: 1 }}>
        <Toolbar>
          {/* Logo and Brand */}
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, mr: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>A</Typography>
            </Avatar>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
              AgileFlow
            </Typography>
          </Box>

          {/* Navigation Menu */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 3, mr: 4 }}>
            <Button 
              color="inherit" 
              sx={{ color: 'text.secondary' }}
              onClick={() => navigate('/about')}
            >
              About Us
            </Button>
            <Button 
              color="inherit" 
              sx={{ color: 'text.secondary' }}
              onClick={() => navigate('/contact')}
            >
              Contact Us
            </Button>
          </Box>

          {/* Auth Buttons */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button 
              color="inherit" 
              sx={{ color: 'text.secondary' }}
              onClick={() => navigate('/login')}
            >
              Log In
            </Button>
            <Button 
              variant="contained" 
              onClick={() => navigate('/register')}
              sx={{ textTransform: 'none' }}
            >
              Sign Up
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box sx={{ 
        background: 'linear-gradient(135deg, #ba25bcff 0%, #aca6b2ff 100%)',
        py: 10,
        color: 'white'
      }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h2" sx={{ fontWeight: 'bold', mb: 3, fontSize: { xs: '2rem', md: '3.5rem' } }}>
                Streamline Your Development Workflow with 
                <Box component="span" sx={{ color: '#ffd54f' }}> Intelligent Project Management</Box>
              </Typography>
              
              <Typography variant="h6" sx={{ mb: 4, opacity: 0.9, lineHeight: 1.6 }}>
                AgileFlow is a powerful, web-based Agile project management tool designed to help software development teams organize, track, and collaborate on tasks seamlessly. Inspired by industry-leading tools like JIRA, it provides interactive Kanban boards, real-time updates, and centralized task management.
              </Typography>

              <Box sx={{ display: 'flex', gap: 2, mb: 6, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowRightIcon />}
                  onClick={() => navigate('/register')}
                  sx={{ 
                    bgcolor: 'white', 
                    color: 'primary.main', 
                    '&:hover': { bgcolor: 'grey.100' },
                    textTransform: 'none',
                    px: 4,
                    py: 1.5
                  }}
                >
                  Start Your Free Project Today
                </Button>
                
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<PlayCircleIcon />}
                  sx={{ 
                    borderColor: 'white', 
                    color: 'white',
                    '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' },
                    textTransform: 'none',
                    px: 4,
                    py: 1.5
                  }}
                >
                  Watch Demo
                </Button>
              </Box>

              {/* Stats */}
              <Grid container spacing={3}>
                {stats.map((stat, index) => (
                  <Grid item xs={6} sm={3} key={index}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#ffd54f' }}>
                        {stat.value}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        {stat.label}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Grid>

            {/* Hero Visual - Mock Kanban Board */}
            <Grid item xs={12} md={6}>
              <Paper 
                elevation={24} 
                sx={{ 
                  p: 3, 
                  transform: 'rotate(1deg)',
                  transition: 'transform 0.3s',
                  '&:hover': { transform: 'rotate(0deg)' }
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Project Dashboard</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: '#f44336', borderRadius: '50%' }} />
                    <Box sx={{ width: 12, height: 12, bgcolor: '#ff9800', borderRadius: '50%' }} />
                    <Box sx={{ width: 12, height: 12, bgcolor: '#4caf50', borderRadius: '50%' }} />
                  </Box>
                </Box>
                
                <Grid container spacing={2}>
                  {/* To Do Column */}
                  <Grid item xs={4}>
                    <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>To Do</Typography>
                        <Chip label="3" size="small" sx={{ bgcolor: 'grey.300' }} />
                      </Box>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Paper sx={{ p: 1.5 }}>
                          <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 'bold' }}>AF-101</Typography>
                          <Typography variant="body2" sx={{ mb: 1 }}>Login Authentication</Typography>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Chip label="High" size="small" sx={{ bgcolor: 'error.light', color: 'error.contrastText' }} />
                            <Typography variant="caption">👤 John</Typography>
                          </Box>
                        </Paper>
                        <Paper sx={{ p: 1.5 }}>
                          <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 'bold' }}>AF-102</Typography>
                          <Typography variant="body2">Dashboard UI</Typography>
                        </Paper>
                      </Box>
                    </Box>
                  </Grid>

                  {/* In Progress Column */}
                  <Grid item xs={4}>
                    <Box sx={{ bgcolor: 'blue.50', p: 2, borderRadius: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>In Progress</Typography>
                        <Chip label="2" size="small" sx={{ bgcolor: 'primary.light' }} />
                      </Box>
                      <Paper sx={{ p: 1.5 }}>
                        <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 'bold' }}>AF-103</Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>Kanban Board</Typography>
                        <Typography variant="caption">👤 Sarah</Typography>
                      </Paper>
                    </Box>
                  </Grid>

                  {/* Done Column */}
                  <Grid item xs={4}>
                    <Box sx={{ bgcolor: 'green.50', p: 2, borderRadius: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: 'success.main' }}>Done</Typography>
                        <Chip label="5" size="small" sx={{ bgcolor: 'success.light' }} />
                      </Box>
                      <Paper sx={{ p: 1.5 }}>
                        <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 'bold' }}>AF-104</Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>Project Setup</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <CheckCircleIcon sx={{ fontSize: 16, color: 'success.main', mr: 0.5 }} />
                          <Typography variant="caption" sx={{ color: 'success.main' }}>Completed</Typography>
                        </Box>
                      </Paper>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 2 }}>
            Everything You Need to Manage Agile Projects
          </Typography>
          <Typography variant="h6" sx={{ color: 'text.secondary', maxWidth: 600, mx: 'auto' }}>
            Powerful features designed by developers, for developers
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card 
                sx={{ 
                  height: '100%', 
                  p: 3, 
                  transition: 'all 0.3s',
                  '&:hover': { 
                    transform: 'translateY(-4px)', 
                    boxShadow: 4,
                    '& .feature-icon': { bgcolor: 'primary.main', color: 'white' }
                  }
                }}
              >
                <CardContent>
                  <Box 
                    className="feature-icon"
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      width: 64, 
                      height: 64, 
                      bgcolor: 'primary.light', 
                      borderRadius: 2, 
                      mb: 3,
                      transition: 'all 0.3s'
                    }}
                  >
                    <feature.icon sx={{ fontSize: 32, color: 'primary.main' }} />
                  </Box>
                  
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: 'primary.main' }}>
                    {feature.highlight}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'medium', mb: 2 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Technology Stack Section */}
      <Box sx={{ bgcolor: 'grey.50', py: 8 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
              Powered by Modern Technology
            </Typography>
            <Typography variant="h6" sx={{ color: 'text.secondary' }}>
              Built with industry-leading tools and frameworks
            </Typography>
          </Box>
          
          <Grid container spacing={3}>
            {techStack.map((tech, index) => (
              <Grid item xs={6} md={3} key={index}>
                <Paper 
                  sx={{ 
                    p: 3, 
                    textAlign: 'center', 
                    transition: 'all 0.3s',
                    '&:hover': { 
                      borderColor: 'primary.main', 
                      bgcolor: 'primary.light',
                      transform: 'translateY(-2px)'
                    }
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                    {tech.name}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {tech.category}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box sx={{ bgcolor: 'primary.main', py: 10, color: 'white' }}>
        <Container maxWidth="lg" sx={{ textAlign: 'center' }}>
          <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 2 }}>
            Ready to Transform Your Team's Productivity?
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, mb: 4, maxWidth: 600, mx: 'auto' }}>
            Join development teams who trust AgileFlow to deliver projects on time and within scope.
          </Typography>
          
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowRightIcon />}
            onClick={() => navigate('/register')}
            sx={{ 
              bgcolor: 'white', 
              color: 'primary.main', 
              '&:hover': { bgcolor: 'grey.100' },
              textTransform: 'none',
              px: 4,
              py: 2
            }}
          >
            Get Started - It's Free
          </Button>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ bgcolor: 'grey.900', py: 6, color: 'white' }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: 'center' }}>
            {/* Brand */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: { xs: 2, md: 0 } }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, mr: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>A</Typography>
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                AgileFlow
              </Typography>
            </Box>

            {/* Links */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, color: 'grey.400', textAlign: { xs: 'center', md: 'left' } }}>
              <Typography variant="body2">
                © 2025 AgileFlow. All rights reserved.
              </Typography>
              <Typography variant="body2">
                Built by Engineering Students with ❤️ for Developer Teams
              </Typography>
              <Button 
                color="inherit" 
                size="small"
                endIcon={<ArrowRightIcon />}
                sx={{ color: 'primary.light', textTransform: 'none' }}
              >
                View Source Code on GitHub
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;
