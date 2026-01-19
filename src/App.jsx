import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setUser } from './features/auth/authSlice';
import api from './api/axios';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import AuthPage from './pages/AuthPage';
import About from './pages/About';
import Projects from './pages/Projects';
import ProjectPublicDetails from './pages/ProjectPublicDetails';
import CasePublicDetails from './pages/CasePublicDetails';
import Contact from './pages/Contact';
import DashboardLayout from './layout/DashboardLayout';
import DashboardOverview from './pages/dashboard/DashboardOverview';
import DashboardDonations from './pages/dashboard/DashboardDonations';
import DashboardProjects from './pages/dashboard/DashboardProjects';
import DashboardUsers from './pages/dashboard/DashboardUsers';
import DashboardNotifications from './pages/dashboard/DashboardNotifications';
import DashboardCases from './pages/dashboard/DashboardCases';
import DashboardSettings from './pages/dashboard/DashboardSettings';
import CreateProject from './pages/dashboard/CreateProject';
import ReviewProject from './pages/dashboard/ReviewProject';
import PublishedProject from './pages/dashboard/PublishedProject';
import ProjectDetails from './pages/dashboard/ProjectDetails';
import Profile from './pages/Profile';

export default function App() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !user) {
      // Try to restore session
      api.get('/profile')
        .then((res) => {
          if (res.data && res.data.user) {
            dispatch(setUser(res.data.user));
          }
        })
        .catch((err) => {
          console.error('Session restore failed:', err);
          if (err.response && err.response.status === 401) {
            localStorage.removeItem('token');
          }
        })
        .finally(() => {
          setIsChecking(false);
        });
    } else {
      setIsChecking(false);
    }
  }, [dispatch, user]);

  if (isChecking) {
    return <div className="flex items-center justify-center h-screen">جارٍ التحقق من الجلسة...</div>;
  }

  return (
   
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<><Navbar /><Home /></>} />
        <Route path="/projects" element={<><Navbar /><Projects /></>} />
        <Route path="/projects/:id" element={<><Navbar /><ProjectPublicDetails /></>} />
        <Route path="/contact" element={<><Navbar /><Contact /></>} /> 
        <Route path="/about" element={<><Navbar /><About /></>} />
         <Route path="/auth" element={<AuthPage />} />
         <Route path="/profile" element={<><Navbar /><Profile /></>} />
    
        {/* Dashboard Routes */}
        <Route path="/dashboard" element={
          <DashboardLayout>
            <DashboardOverview />
          </DashboardLayout>
        } />
        <Route path="/dashboard/donations" element={
          <DashboardLayout>
            <DashboardDonations />
          </DashboardLayout>
        } />
        <Route path="/dashboard/projects" element={
          <DashboardLayout>
            <DashboardProjects />
          </DashboardLayout>
        } />
        <Route path="/dashboard/projects/create" element={
          <DashboardLayout>
            <CreateProject />
          </DashboardLayout>
        } />
        <Route path="/dashboard/projects/review" element={
          <DashboardLayout>
            <ReviewProject />
          </DashboardLayout>
        } />
        <Route path="/dashboard/projects/published" element={
          <DashboardLayout>
            <PublishedProject />
          </DashboardLayout>
        } />
        <Route path="/dashboard/projects/:id" element={
          <DashboardLayout>
            <ProjectDetails />
          </DashboardLayout>
        } />
        <Route path="/cases/:id" element={<><Navbar /><CasePublicDetails /></>} />
        <Route path="/dashboard/users" element={
          <DashboardLayout>
            <DashboardUsers />
          </DashboardLayout>
        } />
        <Route path="/dashboard/notifications" element={
          <DashboardLayout>
            <DashboardNotifications />
          </DashboardLayout>
        } />
        <Route path="/dashboard/cases" element={
          <DashboardLayout>
            <DashboardCases />
          </DashboardLayout>
        } />
        <Route path="/dashboard/settings" element={
          <DashboardLayout>
            <DashboardSettings />
          </DashboardLayout>
        } />
      </Routes>
    
  );
}
