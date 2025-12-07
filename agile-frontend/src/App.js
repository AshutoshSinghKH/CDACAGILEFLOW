import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Components
import HomePage from './components/HomePage';
import AboutUs from './components/AboutUs';
import ContactUs from './components/ContactUs';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './components/dashboard/Dashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import Layout from './components/layout/Layout';
import ProjectList from './components/projects/ProjectList';
import ProjectForm from './components/projects/ProjectForm';
import AddDeveloper from './components/projects/AddDeveloper';
import TaskList from './components/tasks/TaskList';
import TaskForm from './components/tasks/TaskForm';
import SprintList from './components/sprints/SprintList';
import SprintForm from './components/sprints/SprintForm';
import TeamList from './components/team/TeamList';
import Profile from './components/profile/Profile';
import PrivateRoute from './components/PrivateRoute';
import RootRedirect from './components/RootRedirect';
import userService from './services/userService';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#667eea',
      light: '#764ba2',
      dark: '#4c63d2',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#f093fb',
      light: '#f5f7fa',
      dark: '#c471ed',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    text: {
      primary: '#2d3748',
      secondary: '#4a5568',
    },
    success: {
      main: '#48bb78',
      light: '#68d391',
      dark: '#38a169',
    },
    warning: {
      main: '#ed8936',
      light: '#fbb347',
      dark: '#dd6b20',
    },
    error: {
      main: '#f56565',
      light: '#fc8181',
      dark: '#e53e3e',
    },
    info: {
      main: '#4299e1',
      light: '#63b3ed',
      dark: '#3182ce',
    },
  },
  typography: {
    fontFamily: '\'Inter\', \'Roboto\', \'Helvetica\', \'Arial\', sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '3.5rem',
      lineHeight: 1.2,
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2.5rem',
      lineHeight: 1.3,
    },
    h3: {
      fontWeight: 600,
      fontSize: '2rem',
      lineHeight: 1.4,
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
      lineHeight: 1.4,
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem',
      lineHeight: 1.5,
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.6,
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0px 2px 8px rgba(99, 99, 99, 0.2)',
    '0px 4px 12px rgba(99, 99, 99, 0.2)',
    '0px 6px 16px rgba(99, 99, 99, 0.2)',
    '0px 8px 20px rgba(99, 99, 99, 0.2)',
    '0px 10px 24px rgba(99, 99, 99, 0.2)',
    '0px 12px 28px rgba(99, 99, 99, 0.2)',
    '0px 14px 32px rgba(99, 99, 99, 0.25)',
    '0px 16px 36px rgba(99, 99, 99, 0.25)',
    '0px 18px 40px rgba(99, 99, 99, 0.25)',
    '0px 20px 44px rgba(99, 99, 99, 0.3)',
    '0px 22px 48px rgba(99, 99, 99, 0.3)',
    '0px 24px 52px rgba(99, 99, 99, 0.3)',
    '0px 26px 56px rgba(99, 99, 99, 0.35)',
    '0px 28px 60px rgba(99, 99, 99, 0.35)',
    '0px 30px 64px rgba(99, 99, 99, 0.35)',
    '0px 32px 68px rgba(99, 99, 99, 0.4)',
    '0px 34px 72px rgba(99, 99, 99, 0.4)',
    '0px 36px 76px rgba(99, 99, 99, 0.4)',
    '0px 38px 80px rgba(99, 99, 99, 0.45)',
    '0px 40px 84px rgba(99, 99, 99, 0.45)',
    '0px 42px 88px rgba(99, 99, 99, 0.45)',
    '0px 44px 92px rgba(99, 99, 99, 0.5)',
    '0px 46px 96px rgba(99, 99, 99, 0.5)',
    '0px 48px 100px rgba(99, 99, 99, 0.5)',
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: '12px 24px',
          fontSize: '0.95rem',
          fontWeight: 600,
          textTransform: 'none',
          boxShadow: '0px 4px 12px rgba(102, 126, 234, 0.25)',
          '&:hover': {
            boxShadow: '0px 6px 16px rgba(102, 126, 234, 0.35)',
            transform: 'translateY(-2px)',
          },
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        },
        contained: {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
          },
        },
        outlined: {
          borderWidth: 2,
          borderColor: '#667eea',
          '&:hover': {
            borderWidth: 2,
            background: 'rgba(102, 126, 234, 0.1)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0px 8px 32px rgba(99, 99, 99, 0.15)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          '&:hover': {
            boxShadow: '0px 12px 40px rgba(99, 99, 99, 0.2)',
            transform: 'translateY(-4px)',
          },
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0px 8px 32px rgba(99, 99, 99, 0.12)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        },
        elevation1: {
          boxShadow: '0px 4px 16px rgba(99, 99, 99, 0.1)',
        },
        elevation2: {
          boxShadow: '0px 8px 24px rgba(99, 99, 99, 0.12)',
        },
        elevation3: {
          boxShadow: '0px 12px 32px rgba(99, 99, 99, 0.15)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            '&:hover fieldset': {
              borderColor: '#667eea',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#667eea',
              borderWidth: 2,
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        outlined: {
          borderRadius: 12,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          boxShadow: '0px 4px 20px rgba(102, 126, 234, 0.3)',
        },
      },
    },
  },
});

// Role-based Dashboard Component
const RoleDashboard = () => {
  const currentUser = userService.getCurrentUser();
  
  if (currentUser?.role === 'ADMIN') {
    return <AdminDashboard />;
  }
  
  return <Dashboard />;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Root redirect */}
          <Route path="/" element={<RootRedirect />} />
          
          {/* Public Routes */}
          <Route path="/home" element={<HomePage />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Private Routes - NESTED STRUCTURE */}
          <Route
            path="/app"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="/app/dashboard" />} />
            <Route path="dashboard" element={<RoleDashboard />} />
            <Route path="admin" element={<AdminDashboard />} />
            
            {/* Project Routes */}
            <Route path="projects" element={<ProjectList />} />
            <Route path="projects/create" element={<ProjectForm />} />
            <Route path="projects/edit/:id" element={<ProjectForm />} />
            <Route path="projects/:projectId/add-developers" element={<AddDeveloper />} />
            
            {/* Task Routes */}
            <Route path="tasks" element={<TaskList />} />
            <Route path="tasks/create" element={<TaskForm />} />
            <Route path="tasks/edit/:id" element={<TaskForm />} />
            
            {/* Sprint Routes */}
            <Route path="sprints" element={<SprintList />} />
            <Route path="sprints/create" element={<SprintForm />} />
            <Route path="sprints/edit/:id" element={<SprintForm />} />
            
            {/* Team Routes */}
            <Route path="team" element={<TeamList />} />
            
            {/* Profile Route */}
            <Route path="profile" element={<Profile />} />
            
            {/* Fallback for unknown routes under authenticated area */}
            <Route path="*" element={<Navigate to="/app/dashboard" />} />
          </Route>
          
          {/* Legacy route redirects */}
          <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
          <Route path="/projects" element={<Navigate to="/app/projects" replace />} />
          <Route path="/tasks" element={<Navigate to="/app/tasks" replace />} />
          <Route path="/sprints" element={<Navigate to="/app/sprints" replace />} />
          <Route path="/team" element={<Navigate to="/app/team" replace />} />
          <Route path="/profile" element={<Navigate to="/app/profile" replace />} />
          
          {/* Default fallback */}
          <Route path="*" element={<Navigate to="/home" />} />
        </Routes>
      </Router>
      <ToastContainer position="top-right" autoClose={3000} />
    </ThemeProvider>
  );
}

export default App;
