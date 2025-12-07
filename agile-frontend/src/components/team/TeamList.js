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
  Typography,
  Box,
  Chip,
  CircularProgress,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Email as EmailIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import adminService from '../../services/adminService';
import projectService from '../../services/projectService';
import userService from '../../services/userService';

const TeamList = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, userId: null });
  const currentUser = userService.getCurrentUser();

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      
      // Check user role and fetch accordingly
      if (currentUser?.role === 'ADMIN') {
        // Admin can see all users
        const response = await adminService.getAllUsers();
        if (response.success && response.data) {
          setTeamMembers(response.data);
        }
      } else if (currentUser?.role === 'PROJECT_MANAGER' || currentUser?.role === 'DEVELOPER') {
        // Project Manager and Developer can see project team members
        const projectsResponse = await projectService.getAllProjects();
        if (projectsResponse.success && projectsResponse.data) {
          
          let relevantProjects = [];
          
          if (currentUser?.role === 'PROJECT_MANAGER') {
            // PM sees projects they manage
            relevantProjects = projectsResponse.data.filter(project => 
              project.manager?.id === currentUser?.id ||
              project.manager?.email === currentUser?.sub ||
              project.manager?.name === currentUser?.sub
            );
          } else if (currentUser?.role === 'DEVELOPER') {
            // Developer sees projects they're assigned to
            relevantProjects = projectsResponse.data.filter(project =>
              project.developers?.some(dev => 
                dev.id === currentUser?.id ||
                dev.email === currentUser?.sub ||
                dev.name === currentUser?.sub
              )
            );
          }
          
          // Collect all unique team members from relevant projects
          const teamMembersSet = new Set();
          const teamMembersList = [];
          
          relevantProjects.forEach(project => {
            // Add project manager
            if (project.manager && !teamMembersSet.has(project.manager.id)) {
              teamMembersSet.add(project.manager.id);
              teamMembersList.push({
                ...project.manager,
                projectsCount: relevantProjects.filter(p => p.manager?.id === project.manager.id).length
              });
            }
            
            // Add developers
            if (project.developers) {
              project.developers.forEach(dev => {
                if (!teamMembersSet.has(dev.id)) {
                  teamMembersSet.add(dev.id);
                  teamMembersList.push({
                    ...dev,
                    projectsCount: relevantProjects.filter(p => 
                      p.developers?.some(d => d.id === dev.id)
                    ).length
                  });
                }
              });
            }
          });
          
          setTeamMembers(teamMembersList);
        }
      }
      
    } catch (error) {
      console.error('Error fetching team members:', error);
      
      // Handle 403 Forbidden for non-admin users
      if (error.response?.status === 403) {
        toast.error('Access denied. You can only view your project team members.');
      } else {
        toast.error('Error fetching team members');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await adminService.deleteUser(deleteDialog.userId);
      if (response.success) {
        toast.success('Team member removed successfully');
        fetchTeamMembers();
      }
    } catch (error) {
      toast.error('Error removing team member');
    } finally {
      setDeleteDialog({ open: false, userId: null });
    }
  };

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

  const getInitials = (name) => {
    return name
      ? name.split(' ').map(n => n[0]).join('').toUpperCase()
      : '?';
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
      <Box mb={3}>
        <Typography variant="h4">Team Members</Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          Manage your team members and their roles
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Member</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Gender</TableCell>
              {currentUser?.role !== 'DEVELOPER' && (
                <TableCell align="center">Actions</TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {teamMembers.map((member) => (
              <TableRow key={member.id}>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      {getInitials(member.name)}
                    </Avatar>
                    <Typography variant="body1">{member.name}</Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <EmailIcon fontSize="small" color="action" />
                    {member.email}
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip 
                    label={member.role || 'N/A'} 
                    color={getRoleColor(member.role)}
                    size="small" 
                  />
                </TableCell>
                <TableCell>{member.gender || 'N/A'}</TableCell>
                {currentUser?.role !== 'DEVELOPER' && (
                  <TableCell align="center">
                    <IconButton
                      color="error"
                      onClick={() => setDeleteDialog({ open: true, userId: member.id })}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>


      {teamMembers.length === 0 && (
        <Paper sx={{ p: 3, textAlign: 'center', mt: 2 }}>
          <Typography variant="body1" color="textSecondary">
            No team members found
          </Typography>
        </Paper>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, userId: null })}>
        <DialogTitle>Confirm Remove</DialogTitle>
        <DialogContent>
          Are you sure you want to remove this team member? This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, userId: null })}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Remove
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default TeamList;



/*import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Chip,
  CircularProgress,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Email as EmailIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import adminService from '../../services/adminService';
import projectService from '../../services/projectService';
import userService from '../../services/userService';

const TeamList = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, userId: null });
  const currentUser = userService.getCurrentUser();

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      
      // Check user role and fetch accordingly
      if (currentUser?.role === 'ADMIN') {
        // Admin can see all users
        const response = await adminService.getAllUsers();
        if (response.success && response.data) {
          setTeamMembers(response.data);
        }
      } else if (currentUser?.role === 'PROJECT_MANAGER' || currentUser?.role === 'DEVELOPER') {
        // Project Manager and Developer can see project team members
        const projectsResponse = await projectService.getAllProjects();
        if (projectsResponse.success && projectsResponse.data) {
          
          let relevantProjects = [];
          
          if (currentUser?.role === 'PROJECT_MANAGER') {
            // PM sees projects they manage
            relevantProjects = projectsResponse.data.filter(project => 
              project.manager?.id === currentUser?.id ||
              project.manager?.email === currentUser?.sub ||
              project.manager?.name === currentUser?.sub
            );
          } else if (currentUser?.role === 'DEVELOPER') {
            // Developer sees projects they're assigned to
            relevantProjects = projectsResponse.data.filter(project =>
              project.developers?.some(dev => 
                dev.id === currentUser?.id ||
                dev.email === currentUser?.sub ||
                dev.name === currentUser?.sub
              )
            );
          }
          
          // Collect all unique team members from relevant projects
          const teamMembersSet = new Set();
          const teamMembersList = [];
          
          relevantProjects.forEach(project => {
            // Add project manager
            if (project.manager && !teamMembersSet.has(project.manager.id)) {
              teamMembersSet.add(project.manager.id);
              teamMembersList.push({
                ...project.manager,
                projectsCount: relevantProjects.filter(p => p.manager?.id === project.manager.id).length
              });
            }
            
            // Add developers
            if (project.developers) {
              project.developers.forEach(dev => {
                if (!teamMembersSet.has(dev.id)) {
                  teamMembersSet.add(dev.id);
                  teamMembersList.push({
                    ...dev,
                    projectsCount: relevantProjects.filter(p => 
                      p.developers?.some(d => d.id === dev.id)
                    ).length
                  });
                }
              });
            }
          });
          
          setTeamMembers(teamMembersList);
        }
      }
      
    } catch (error) {
      console.error('Error fetching team members:', error);
      
      // Handle 403 Forbidden for non-admin users
      if (error.response?.status === 403) {
        toast.error('Access denied. You can only view your project team members.');
      } else {
        toast.error('Error fetching team members');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await adminService.deleteUser(deleteDialog.userId);
      if (response.success) {
        toast.success('Team member removed successfully');
        fetchTeamMembers();
      }
    } catch (error) {
      toast.error('Error removing team member');
    } finally {
      setDeleteDialog({ open: false, userId: null });
    }
  };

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

  const getInitials = (name) => {
    return name
      ? name.split(' ').map(n => n[0]).join('').toUpperCase()
      : '?';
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
      <Box mb={3}>
        <Typography variant="h4">Team Members</Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          Manage your team members and their roles
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Member</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Gender</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {teamMembers.map((member) => (
              <TableRow key={member.id}>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      {getInitials(member.name)}
                    </Avatar>
                    <Typography variant="body1">{member.name}</Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <EmailIcon fontSize="small" color="action" />
                    {member.email}
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip 
                    label={member.role || 'N/A'} 
                    color={getRoleColor(member.role)}
                    size="small" 
                  />
                </TableCell>
                <TableCell>{member.gender || 'N/A'}</TableCell>
                <TableCell align="center">
                  <IconButton
                    color="error"
                    onClick={() => setDeleteDialog({ open: true, userId: member.id })}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {teamMembers.length === 0 && (
        <Paper sx={{ p: 3, textAlign: 'center', mt: 2 }}>
          <Typography variant="body1" color="textSecondary">
            No team members found
          </Typography>
        </Paper>
      )}

      {}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, userId: null })}>
        <DialogTitle>Confirm Remove</DialogTitle>
        <DialogContent>
          Are you sure you want to remove this team member? This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, userId: null })}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Remove
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default TeamList;
*/