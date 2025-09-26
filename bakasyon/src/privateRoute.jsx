import React, { useState } from "react";
import { MdOutlineEmail } from "react-icons/md";
import { Link } from "react-router-dom";
import { useNavigate } from 'react-router-dom';
import { Navigate } from 'react-router-dom';


const PrivateRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem('pasado') === 'true';
  return isLoggedIn ? children : <Navigate to="/" />;
};

export default PrivateRoute;