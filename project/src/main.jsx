import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider } from './Context/AuthContext'
import { ProtectedRoute } from './Components/ProtectedRoute'

// Layouts
import UserLayout from './Layouts/UserLayout'
import TechnicianLayout from './Layouts/TechnicianLayout'
import HodLayout from './Layouts/HodLayout'
import AdminLayout from './Layouts/AdminLayout'
import MainLayout from './Layouts/MainLayout'

// Pages
import Login from './Pages/Login'
import Register from './Pages/Register'
import Unauthorized from './Pages/Unauthorized'
import UserProfile from './Pages/UserProfile'

// User Pages
import UserDashboard from './Pages/User/UserDashboard'
import AddRequest from './Pages/User/AddRequest'
import MyRequests from './Pages/User/MyRequests'
import RequestDetails from './Pages/User/RequestDetails'

// Technician Pages
import TechnicianDashboard from './Pages/Technician/TechnicianDashboard'
import AssignedRequests from './Pages/Technician/AssignedRequests'
import CompletedRequests from './Pages/Technician/CompletedRequests'

// HOD Pages
import HodDashboard from './Pages/Hod/HodDashboard'
import HodRequestDetail from './Pages/Hod/HodRequestDetail'
import PendingRequests from './Pages/Hod/PendingRequests'
import ApprovedRequests from './Pages/Hod/ApprovedRequests'

// Admin Pages
import AdminDashboard from './Pages/Admin/AdminDashboard'
import ManageUsers from './Pages/Admin/ManageUsers'
import AllRequests from './Pages/Admin/AllRequests'
import AdminRequestDetail from './Pages/Admin/AdminRequestDetail'

// Master Pages
import ServiceStatus from './Pages/Admin/Masters/ServiceStatus'
import ServiceStatusForm from './Pages/Admin/Masters/ServiceStatusForm'
import ServiceType from './Pages/Admin/Masters/ServiceType'
import ServiceTypeForm from './Pages/Admin/Masters/ServiceTypeForm'
import ServiceDepartment from './Pages/Admin/Masters/ServiceDepartment'
import ServiceDepartmentForm from './Pages/Admin/Masters/ServiceDepartmentForm'
import ServiceRequestType from './Pages/Admin/Masters/ServiceRequestType'
import ServiceRequestTypeForm from './Pages/Admin/Masters/ServiceRequestTypeForm'
import ServiceDepartmentPerson from './Pages/Admin/Masters/ServiceDepartmentPerson'
import ServiceDepartmentPersonForm from './Pages/Admin/Masters/ServiceDepartmentPersonForm'
import TypeWisePerson from './Pages/Admin/Masters/TypeWisePerson'
import TypeWisePersonForm from './Pages/Admin/Masters/TypeWisePersonForm'
import Staff from './Pages/Admin/Masters/Staff'
import StaffForm from './Pages/Admin/Masters/StaffForm'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* User Routes */}
          <Route
            path="/user/*"
            element={
              <ProtectedRoute requiredRole="user">
                <UserLayout>
                  <Routes>
                    <Route path="dashboard" element={<UserDashboard />} />
                    <Route path="add-request" element={<AddRequest />} />
                    <Route path="my-requests" element={<MyRequests />} />
                    <Route path="request/:requestId" element={<RequestDetails />} />
                    <Route path="*" element={<Navigate to="/user/dashboard" replace />} />
                  </Routes>
                </UserLayout>
              </ProtectedRoute>
            }
          />

          {/* Technician Routes */}
          <Route
            path="/technician/*"
            element={
              <ProtectedRoute requiredRole="technician">
                <TechnicianLayout>
                  <Routes>
                    <Route path="dashboard" element={<TechnicianDashboard />} />
                    <Route path="assigned-requests" element={<AssignedRequests />} />
                    <Route path="completed-requests" element={<CompletedRequests />} />
                    <Route path="*" element={<Navigate to="/technician/dashboard" replace />} />
                  </Routes>
                </TechnicianLayout>
              </ProtectedRoute>
            }
          />

          {/* HOD Routes */}
          <Route
            path="/hod/*"
            element={
              <ProtectedRoute requiredRole="hod">
                <HodLayout>
                  <Routes>
                    <Route path="dashboard" element={<HodDashboard />} />
                    <Route path="request/:requestId" element={<HodRequestDetail />} />
                    <Route path="pending-requests" element={<PendingRequests />} />
                    <Route path="approved-requests" element={<ApprovedRequests />} />
                    <Route path="*" element={<Navigate to="/hod/dashboard" replace />} />
                  </Routes>
                </HodLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout>
                  <Routes>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="users" element={<ManageUsers />} />
                    <Route path="all-requests" element={<AllRequests />} />
                    <Route path="request/:requestId" element={<AdminRequestDetail />} />
                    
                    {/* Master Data Routes */}
                    <Route path="service-status" element={<ServiceStatus />} />
                    <Route path="service-status/add" element={<ServiceStatusForm />} />
                    <Route path="service-status/edit/:id" element={<ServiceStatusForm />} />
                    
                    <Route path="service-type" element={<ServiceType />} />
                    <Route path="service-type/add" element={<ServiceTypeForm />} />
                    <Route path="service-type/edit/:id" element={<ServiceTypeForm />} />
                    
                    <Route path="service-department" element={<ServiceDepartment />} />
                    <Route path="service-department/add" element={<ServiceDepartmentForm />} />
                    <Route path="service-department/edit/:id" element={<ServiceDepartmentForm />} />
                    
                    <Route path="service-request-type" element={<ServiceRequestType />} />
                    <Route path="service-request-type/add" element={<ServiceRequestTypeForm />} />
                    <Route path="service-request-type/edit/:id" element={<ServiceRequestTypeForm />} />
                    
                    <Route path="dept-person" element={<ServiceDepartmentPerson />} />
                    <Route path="dept-person/add" element={<ServiceDepartmentPersonForm />} />
                    <Route path="dept-person/edit/:id" element={<ServiceDepartmentPersonForm />} />
                    
                    <Route path="type-wise-person" element={<TypeWisePerson />} />
                    <Route path="type-wise-person/add" element={<TypeWisePersonForm />} />
                    <Route path="type-wise-person/edit/:id" element={<TypeWisePersonForm />} />
                    
                    <Route path="staff" element={<Staff />} />
                    <Route path="staff/add" element={<StaffForm />} />
                    <Route path="staff/edit/:id" element={<StaffForm />} />
                    
                    <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                  </Routes>
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          {/* Default Route */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Profile Route - Available to all authenticated users */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <UserProfile />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
)
