# Service Request Management System - Frontend Architecture

## Overview
This is a role-based React frontend for a Service Request Management System with four distinct user roles, each with their own dashboard, features, and access levels.

## User Roles & Access

### 1. **Admin Role**
- **Dashboard**: System overview with statistics
- **User Management**: Create, edit, delete users
- **All Requests**: View and manage all service requests
- **Master Data Management**:
  - Service Status
  - Service Type
  - Service Department
  - Service Request Type
  - Department Personnel
  - Type-wise Personnel Assignment

**Route Prefix**: `/admin/*`

### 2. **HOD (Head of Department) Role**
- **Dashboard**: Department request statistics
- **Pending Requests**: Review and approve/reject requests
- **Approved Requests**: View previously approved requests
- **Reports**: Department-wise analytics and statistics

**Route Prefix**: `/hod/*`

### 3. **Technician Role**
- **Dashboard**: Assigned work overview
- **Assigned Requests**: View assigned service requests
- **Completed Requests**: View completed work history

**Route Prefix**: `/technician/*`

### 4. **User (Requestor) Role**
- **Dashboard**: Personal request summary
- **Add Request**: Create new service requests
- **My Requests**: View all personal requests and their status

**Route Prefix**: `/user/*`

## Project Structure

```
src/
├── Context/
│   └── AuthContext.jsx           # Authentication context & state management
├── Components/
│   ├── Header.jsx                # Generic header (legacy)
│   ├── Footer.jsx                # Generic footer (legacy)
│   ├── Layout.jsx                # Legacy layout component
│   └── ProtectedRoute.jsx        # Role-based route protection
├── Layouts/
│   ├── MainLayout.jsx            # Legacy main layout
│   ├── UserLayout.jsx            # User role specific layout
│   ├── TechnicianLayout.jsx      # Technician role specific layout
│   ├── HodLayout.jsx             # HOD role specific layout
│   └── AdminLayout.jsx           # Admin role specific layout
├── Pages/
│   ├── Login.jsx                 # Login page with role selection
│   ├── Unauthorized.jsx          # Access denied page
│   ├── Home.jsx                  # Legacy home page
│   ├── AddRequest.jsx            # Legacy add request page
│   ├── RequesterDashboard.jsx    # Legacy requestor dashboard
│   ├── TechnicianDashboard.jsx   # Legacy technician dashboard
│   ├── HodDashboard.jsx          # Legacy HOD dashboard
│   ├── User/
│   │   ├── UserDashboard.jsx
│   │   ├── AddRequest.jsx
│   │   └── MyRequests.jsx
│   ├── Technician/
│   │   ├── TechnicianDashboard.jsx
│   │   ├── AssignedRequests.jsx
│   │   └── CompletedRequests.jsx
│   ├── Hod/
│   │   ├── HodDashboard.jsx
│   │   ├── PendingRequests.jsx
│   │   ├── ApprovedRequests.jsx
│   │   └── Reports.jsx
│   ├── Admin/
│   │   ├── AdminDashboard.jsx
│   │   ├── ManageUsers.jsx
│   │   └── AllRequests.jsx
│   └── Masters/
│       ├── ServiceStatus.jsx
│       ├── ServiceType.jsx
│       ├── ServiceDepartment.jsx
│       ├── ServiceRequestType.jsx
│       ├── ServiceDepartmentPerson.jsx
│       └── TypeWisePerson.jsx
└── main.jsx                      # Application entry point with routing
```

## Authentication Flow

### Login System
1. User navigates to `/login`
2. Selects their role from dropdown (Admin, HOD, Technician, User)
3. Enters credentials
4. System validates against mock user database (in AuthContext)
5. On successful login:
   - User object stored in AuthContext
   - `isAuthenticated` flag set to true
   - User redirected to their role-specific dashboard

### Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| User | user | user123 |
| Technician | tech | tech123 |
| HOD | hod | hod123 |
| Admin | admin | admin123 |

### Protected Routes
All role-specific routes are wrapped in the `ProtectedRoute` component which:
- Checks if user is authenticated
- Verifies user role matches required role
- Redirects to login if not authenticated
- Redirects to unauthorized page if role doesn't match

## Key Features

### 1. Role-Based Access Control (RBAC)
- Each route is protected by the `ProtectedRoute` component
- Users can only access pages matching their role
- Attempting to access other roles' pages redirects to unauthorized page

### 2. Separate Layouts Per Role
- Each role has its own layout component with:
  - Role-specific navigation menu
  - Logout functionality
  - User information display
  - Custom styling per role

### 3. Session Management
- Authentication state persists via React Context (Note: currently not persisted to localStorage - see Future Enhancements)
- Logout clears session and redirects to login
- All protected routes check authentication status

### 4. Navigation Structure
- **User navbar**: Dashboard, Add Request, My Requests
- **Technician navbar**: Dashboard, Assigned Requests, Completed
- **HOD navbar**: Dashboard, Pending Requests, Approved Requests, Reports
- **Admin navbar**: Dashboard, Masters (dropdown), Users, All Requests

## Routing Architecture

### Public Routes
```
GET /login              → Login component
GET /unauthorized       → Unauthorized component
GET / or any unknown    → Redirect to /login
```

### Role-Specific Routes (Protected)
```
/user/*
  ├── /user/dashboard
  ├── /user/add-request
  └── /user/my-requests

/technician/*
  ├── /technician/dashboard
  ├── /technician/assigned-requests
  └── /technician/completed-requests

/hod/*
  ├── /hod/dashboard
  ├── /hod/pending-requests
  ├── /hod/approved-requests
  └── /hod/reports

/admin/*
  ├── /admin/dashboard
  ├── /admin/users
  ├── /admin/all-requests
  ├── /admin/service-status
  ├── /admin/service-type
  ├── /admin/service-department
  ├── /admin/service-request-type
  ├── /admin/dept-person
  └── /admin/type-wise-person
```

## Component Hierarchy

```
App (main.jsx)
├── AuthProvider
│   ├── Login (public)
│   ├── Unauthorized (public)
│   └── ProtectedRoute
│       ├── UserLayout
│       │   ├── UserDashboard
│       │   ├── AddRequest
│       │   └── MyRequests
│       ├── TechnicianLayout
│       │   ├── TechnicianDashboard
│       │   ├── AssignedRequests
│       │   └── CompletedRequests
│       ├── HodLayout
│       │   ├── HodDashboard
│       │   ├── PendingRequests
│       │   ├── ApprovedRequests
│       │   └── Reports
│       └── AdminLayout
│           ├── AdminDashboard
│           ├── ManageUsers
│           ├── AllRequests
│           └── Master Pages (6)
```

## Bootstrap Styling
- Using Bootstrap 5.3.3 via CDN
- Responsive grid system (12 columns)
- Pre-built components: navbar, cards, tables, forms, badges
- Utility classes for spacing, colors, and layout
- Dark theme for navigation bars
- Light backgrounds for main content areas

## Future Enhancements

1. **Persistent Session**
   - Store auth token in localStorage
   - Restore session on page refresh
   - Auto-logout on token expiration

2. **Backend Integration**
   - Replace mock authentication with API calls
   - Real database for users, requests, and master data
   - Implement proper error handling and loading states

3. **Additional Features**
   - Request search and filtering
   - Sorting capabilities
   - Pagination for large datasets
   - Real-time notifications
   - Request comments and history
   - File attachments for requests
   - Email notifications

4. **UI/UX Improvements**
   - Custom CSS variables for theming
   - More detailed request view pages
   - Request assignment workflow
   - Status change confirmation dialogs
   - Form validation enhancements

5. **Security**
   - Implement JWT token-based authentication
   - Add CSRF protection
   - Rate limiting on login
   - Password encryption

## Getting Started

### Prerequisites
- Node.js and npm
- React 19.2.0+
- React Router 7.11.0+

### Installation
```bash
npm install
```

### Running the Application
```bash
npm run dev
```

The application will start on `http://localhost:5173` (or configured port).

### Building for Production
```bash
npm run build
```

## Testing the Role-Based System

1. Start the application
2. Go to login page
3. Select a role from the dropdown
4. Enter corresponding credentials from the demo credentials table
5. Verify you're redirected to the correct dashboard
6. Verify navigation menu shows role-specific items
7. Try accessing another role's URL (e.g., /admin/dashboard as user) - you should see unauthorized page
8. Click logout and verify redirect to login page

## Notes

- Currently uses mock authentication for development/demo purposes
- All user data is stored in memory (will be lost on page refresh)
- No actual backend API calls are implemented
- Master data pages (Admin only) have placeholder implementations
- Form submissions don't persist data (will need backend integration)
