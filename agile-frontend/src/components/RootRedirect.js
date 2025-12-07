import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import userService from '../services/userService';

const RootRedirect = () => {
  const isAuthenticated = userService.isAuthenticated();
  
  if (isAuthenticated) {
    return <Navigate to="/app/dashboard" replace />;
  } else {
    return <Navigate to="/home" replace />;
  }
};

export default RootRedirect;
