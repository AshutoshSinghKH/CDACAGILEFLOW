import React from 'react';
import { Navigate } from 'react-router-dom';
import userService from '../services/userService';

const PrivateRoute = ({ children }) => {
  const isAuthenticated = userService.isAuthenticated();
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

export default PrivateRoute;
