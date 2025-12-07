import React from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Chip,
  Avatar,
  Card,
  CardContent,
  Divider,
  Button
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Badge as RoleIcon,
  AccountCircle as AccountIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import userService from '../../services/userService';

const Profile = () => {
  const navigate = useNavigate();
  const currentUser = userService.getCurrentUser();
  
  // Debug: Log current user data
  console.log('Profile - Current user data:', currentUser);
  console.log('Profile - Available keys:', Object.keys(currentUser || {}));

  if (!currentUser) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography variant="h4" color="error">
          User information not available
        </Typography>
        <Button onClick={() => navigate('/login')} sx={{ mt: 2 }}>
          Go to Login
        </Button>
      </Container>
    );
  }

  const getRoleColor = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'error';
      case 'PROJECT_MANAGER':
        return 'primary';
      case 'DEVELOPER':
        return 'success';
      default:
        return 'default';
    }
  };

  const getRoleDescription = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'Full system access - can manage projects, users, and all system operations';
      case 'PROJECT_MANAGER':
        return 'Can create and manage sprints, tasks, and team members for assigned projects';
      case 'DEVELOPER':
        return 'Can view assigned tasks and update task status for projects they are part of';
      default:
        return 'User role not specified';
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          My Profile
        </Typography>
        <Button
          variant="outlined"
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Profile Card */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  mx: 'auto',
                  mb: 2,
                  bgcolor: getRoleColor(currentUser.role) + '.main',
                  fontSize: '2rem'
                }}
              >
                {(currentUser.name || currentUser.sub || currentUser.username || 'U').charAt(0)?.toUpperCase()}
              </Avatar>
              <Typography variant="h5" gutterBottom>
                {currentUser.name || currentUser.sub || currentUser.username || 'User Name Not Available'}
              </Typography>
              <Chip
                label={`${currentUser.role} ${currentUser.role === 'ADMIN' ? '👑' : ''}`}
                color={getRoleColor(currentUser.role)}
                variant="filled"
                sx={{ fontWeight: 'bold' }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Profile Details */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Profile Information
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <PersonIcon sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      Full Name
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {currentUser.name || currentUser.sub || currentUser.username || 'Not specified'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <EmailIcon sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      Email Address
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {currentUser.email || currentUser.sub || 'Not specified'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <RoleIcon sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      User Role
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {currentUser.role || 'Not specified'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <AccountIcon sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      User ID
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      #{currentUser.id || 'Not specified'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Role Permissions
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                  {getRoleDescription(currentUser.role)}
                </Typography>

                {/* Role-specific permissions */}
                {currentUser.role === 'ADMIN' && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Admin Capabilities:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      <Chip label="Create Projects" size="small" color="primary" variant="outlined" />
                      <Chip label="Manage Users" size="small" color="primary" variant="outlined" />
                      <Chip label="Delete Projects" size="small" color="primary" variant="outlined" />
                      <Chip label="System Administration" size="small" color="primary" variant="outlined" />
                    </Box>
                  </Box>
                )}

                {currentUser.role === 'PROJECT_MANAGER' && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Project Manager Capabilities:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      <Chip label="Create Sprints" size="small" color="primary" variant="outlined" />
                      <Chip label="Create Tasks" size="small" color="primary" variant="outlined" />
                      <Chip label="Assign Developers" size="small" color="primary" variant="outlined" />
                      <Chip label="Manage Project" size="small" color="primary" variant="outlined" />
                    </Box>
                  </Box>
                )}

                {currentUser.role === 'DEVELOPER' && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Developer Capabilities:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      <Chip label="Update Task Status" size="small" color="primary" variant="outlined" />
                      <Chip label="View Assigned Tasks" size="small" color="primary" variant="outlined" />
                      <Chip label="View Project Details" size="small" color="primary" variant="outlined" />
                      <Chip label="Update Sprint Status" size="small" color="primary" variant="outlined" />
                    </Box>
                  </Box>
                )}
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Profile;
