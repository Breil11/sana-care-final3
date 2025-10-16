import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import './App.css';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import Users from './pages/Users';
import Institutions from './pages/Institutions';
import Schedules from './pages/Schedules';
import Messages from './pages/Messages';
import Payslips from './pages/Payslips';
import Teams from './pages/Teams';
import Exchanges from './pages/Exchanges';
import Notifications from './pages/Notifications';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

// Axios instance
const axiosInstance = axios.create({
  baseURL: API,
});

// Socket.io instance
let socket = null;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Setup axios interceptor
  useEffect(() => {
    if (token) {
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axiosInstance.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Fetch current user
  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const response = await axiosInstance.get('/auth/me');
          setUser(response.data);
          
          // Connect to socket.io
          if (!socket) {
            socket = io(BACKEND_URL);
            socket.emit('join', { user_id: response.data.id });
            
            // Listen for notifications
            socket.on('notification', (data) => {
              toast.info(data.message);
            });
            
            socket.on('new_message', (data) => {
              toast.info('New message received');
            });
          }
        } catch (error) {
          console.error('Failed to fetch user', error);
          localStorage.removeItem('token');
          setToken(null);
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, [token]);

  const login = (newToken, userData) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  };

  const value = {
    user,
    token,
    login,
    logout,
    axiosInstance,
    socket
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-amber-50 to-yellow-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      <BrowserRouter>
        <div className="App">
          <Routes>
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
            <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
            
            <Route path="/dashboard" element={user ? (
              user.role === 'admin' ? <AdminDashboard /> : <UserDashboard />
            ) : <Navigate to="/login" />} />
            
            <Route path="/users" element={user?.role === 'admin' ? <Users /> : <Navigate to="/dashboard" />} />
            <Route path="/institutions" element={user ? <Institutions /> : <Navigate to="/login" />} />
            <Route path="/schedules" element={user ? <Schedules /> : <Navigate to="/login" />} />
            <Route path="/messages" element={user ? <Messages /> : <Navigate to="/login" />} />
            <Route path="/payslips" element={user ? <Payslips /> : <Navigate to="/login" />} />
            <Route path="/teams" element={user ? <Teams /> : <Navigate to="/login" />} />
            <Route path="/exchanges" element={user ? <Exchanges /> : <Navigate to="/login" />} />
            <Route path="/notifications" element={user ? <Notifications /> : <Navigate to="/login" />} />
            
            <Route path="/" element={<Navigate to="/dashboard" />} />
          </Routes>
          <Toaster position="top-right" richColors />
        </div>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;