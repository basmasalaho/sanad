import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import AuthPage from './pages/AuthPage';
import About from './pages/About';
import Projects from './pages/Projects';
import Contact from './pages/Contact';
import DashboardLayout from './layout/DashboardLayout';
import DashboardOverview from './pages/dashboard/DashboardOverview';
import DashboardDonations from './pages/dashboard/DashboardDonations';
import DashboardProjects from './pages/dashboard/DashboardProjects';
import DashboardUsers from './pages/dashboard/DashboardUsers';
import DashboardCases from './pages/dashboard/DashboardCases';
import DashboardSettings from './pages/dashboard/DashboardSettings';
import CreateProject from './pages/dashboard/CreateProject';
import ReviewProject from './pages/dashboard/ReviewProject';
import PublishedProject from './pages/dashboard/PublishedProject';

export default function App() {
  return (
   
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<><Navbar /><Home /></>} />
        <Route path="/projects" element={<><Navbar /><Projects /></>} />
        <Route path="/contact" element={<><Navbar /><Contact /></>} /> 
        <Route path="/about" element={<><Navbar /><About /></>} />
         <Route path="/auth" element={<AuthPage />} />
    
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
        <Route path="/dashboard/users" element={
          <DashboardLayout>
            <DashboardUsers />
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