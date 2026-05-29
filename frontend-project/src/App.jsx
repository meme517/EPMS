/**
 * @license
 * SPDX-License: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect, createContext, useContext } from 'react';
import axios from 'axios';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Departments from './pages/Departments';
import Salaries from './pages/Salaries';
import Reports from './pages/Reports';
import Navigation from './components/Navigation';
import { AnimatePresence } from 'framer-motion';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get('http://localhost:5004/api/me');
      setUser(res.data);
    } catch (err) {
      console.error('Auth check failed:', err);
      setUser(null);
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  if (loading) return <div className="flex items-center justify-center h-screen bg-gray-50">Loading...</div>;

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      <Toaster position="top-right" />
      <Router>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          {user && <Navigation />}
          <main className="flex-1 w-full">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
                <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
                <Route path="/employees" element={user ? <Employees /> : <Navigate to="/login" />} />
                <Route path="/departments" element={user ? <Departments /> : <Navigate to="/login" />} />
                <Route path="/salaries" element={user ? <Salaries /> : <Navigate to="/login" />} />
                <Route path="/reports" element={user ? <Reports /> : <Navigate to="/login" />} />
              </Routes>
            </AnimatePresence>
          </main>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}

