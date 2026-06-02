# Complete Project File Structure

## Project Root
```
demo/
├── node_modules/                    (Not included - run npm install)
├── public/
├── src/
├── index.html                       (Bootstrap CDN included)
├── package.json                     (React 19, React Router 7)
├── vite.config.js
├── eslint.config.js
├── README.md                        (Original project README)
│
├── SETUP_GUIDE.md                   ← START HERE
├── IMPLEMENTATION_SUMMARY.md        ← System overview
├── ARCHITECTURE.md                  ← Detailed design
├── ROUTING_DIAGRAM.md              ← Visual diagrams
├── EXAMPLES.md                     ← Code examples
└── COMPLETE_FILE_STRUCTURE.md      ← This file
```

## Source Code Structure (src/)

### Root Level
```
src/
├── main.jsx                         ★ APPLICATION ENTRY POINT
│                                    - Router configuration
│                                    - All routes defined here
│                                    - Protected route wrapping
│
├── Context/
│   └── AuthContext.jsx             ★ AUTHENTICATION SYSTEM
│                                    - User state management
│                                    - Login/logout functions
│                                    - Role-based access
│                                    - Mock credential database
│
├── Components/
│   ├── ProtectedRoute.jsx          ★ ROUTE PROTECTION
│   │                                - Check authentication
│   │                                - Check role match
│   │                                - Redirect logic
│   │
│   ├── Header.jsx                  (Legacy - not used in new system)
│   ├── Footer.jsx                  (Legacy - not used in new system)
│   └── Layout.jsx                  (Legacy - not used in new system)
│
├── Layouts/
│   ├── MainLayout.jsx              (Legacy layout)
│   │
│   ├── UserLayout.jsx              ★ USER ROLE LAYOUT
│   │                                - User-specific navbar
│   │                                - Dashboard, Add Request, My Requests
│   │                                - Logout button
│   │
│   ├── TechnicianLayout.jsx        ★ TECHNICIAN ROLE LAYOUT
│   │                                - Technician-specific navbar
│   │                                - Dashboard, Assigned, Completed
│   │                                - Logout button
│   │
│   ├── HodLayout.jsx               ★ HOD ROLE LAYOUT
│   │                                - HOD-specific navbar
│   │                                - Dashboard, Pending, Approved, Reports
│   │                                - Logout button
│   │
│   └── AdminLayout.jsx             ★ ADMIN ROLE LAYOUT
│                                    - Admin-specific navbar
│                                    - Dashboard, Masters, Users, All Requests
│                                    - Logout button
│
└── Pages/
    ├── Login.jsx                   ★ PUBLIC - LOGIN PAGE
    │                                - Role selection dropdown
    │                                - Username/password input
    │                                - Demo credentials display
    │
    ├── Unauthorized.jsx            ★ PUBLIC - ACCESS DENIED
    │                                - 403 error page
    │                                - Back to login link
    │
    ├── Home.jsx                    (Legacy home page)
    ├── AddRequest.jsx              (Legacy add request)
    ├── RequesterDashboard.jsx      (Legacy requester dashboard)
    ├── TechnicianDashboard.jsx     (Legacy tech dashboard)
    ├── HodDashboard.jsx            (Legacy HOD dashboard)
    │
    ├── User/                       ★ USER ROLE PAGES
    │   ├── UserDashboard.jsx       - Dashboard with request summary
    │   ├── AddRequest.jsx          - Create new requests
    │   └── MyRequests.jsx          - View personal requests
    │
    ├── Technician/                 ★ TECHNICIAN ROLE PAGES
    │   ├── TechnicianDashboard.jsx - Dashboard with stats
    │   ├── AssignedRequests.jsx    - View assigned work
    │   └── CompletedRequests.jsx   - View completed work
    │
    ├── Hod/                        ★ HOD ROLE PAGES
    │   ├── HodDashboard.jsx        - Department dashboard
    │   ├── PendingRequests.jsx     - Approve/reject requests
    │   ├── ApprovedRequests.jsx    - View approved items
    │   └── Reports.jsx             - Department reports
    │
    ├── Admin/                      ★ ADMIN ROLE PAGES
    │   ├── AdminDashboard.jsx      - System dashboard
    │   ├── ManageUsers.jsx         - CRUD user management
    │   └── AllRequests.jsx         - View all system requests
    │
    └── Masters/                    ★ ADMIN MASTER DATA PAGES
        ├── ServiceStatus.jsx       - Status master data
        ├── ServiceType.jsx         - Service type master
        ├── ServiceDepartment.jsx   - Department master
        ├── ServiceRequestType.jsx  - Request type master
        ├── ServiceDepartmentPerson.jsx - Department person mapping
        └── TypeWisePerson.jsx      - Type-wise person assignment
```

## Total Files Created/Modified

### New Files Created: 30 files

**Context (1)**
- AuthContext.jsx

**Components (1)**
- ProtectedRoute.jsx

**Layouts (4)**
- UserLayout.jsx
- TechnicianLayout.jsx
- HodLayout.jsx
- AdminLayout.jsx

**Pages - User Role (3)**
- User/UserDashboard.jsx
- User/AddRequest.jsx
- User/MyRequests.jsx

**Pages - Technician Role (3)**
- Technician/TechnicianDashboard.jsx
- Technician/AssignedRequests.jsx
- Technician/CompletedRequests.jsx

**Pages - HOD Role (4)**
- Hod/HodDashboard.jsx
- Hod/PendingRequests.jsx
- Hod/ApprovedRequests.jsx
- Hod/Reports.jsx

**Pages - Admin Role (3)**
- Admin/AdminDashboard.jsx
- Admin/ManageUsers.jsx
- Admin/AllRequests.jsx

**Public Pages (2)**
- Login.jsx
- Unauthorized.jsx

**Documentation (5)**
- SETUP_GUIDE.md
- IMPLEMENTATION_SUMMARY.md
- ARCHITECTURE.md
- ROUTING_DIAGRAM.md
- EXAMPLES.md

**Modified Files: 1**
- main.jsx (Complete rewrite with new routing)

---

## File Dependencies

```
main.jsx (Root)
├── AuthProvider (from AuthContext.jsx)
├── ProtectedRoute (from ProtectedRoute.jsx)
├── Login (from Pages/Login.jsx)
│   └── useAuth (from AuthContext.jsx)
├── Unauthorized (from Pages/Unauthorized.jsx)
│
├── UserLayout (from Layouts/UserLayout.jsx)
│   ├── useAuth
│   ├── UserDashboard (from Pages/User/UserDashboard.jsx)
│   ├── AddRequest (from Pages/User/AddRequest.jsx)
│   └── MyRequests (from Pages/User/MyRequests.jsx)
│
├── TechnicianLayout (from Layouts/TechnicianLayout.jsx)
│   ├── useAuth
│   ├── TechnicianDashboard (from Pages/Technician/TechnicianDashboard.jsx)
│   ├── AssignedRequests (from Pages/Technician/AssignedRequests.jsx)
│   └── CompletedRequests (from Pages/Technician/CompletedRequests.jsx)
│
├── HodLayout (from Layouts/HodLayout.jsx)
│   ├── useAuth
│   ├── HodDashboard (from Pages/Hod/HodDashboard.jsx)
│   ├── PendingRequests (from Pages/Hod/PendingRequests.jsx)
│   ├── ApprovedRequests (from Pages/Hod/ApprovedRequests.jsx)
│   └── Reports (from Pages/Hod/Reports.jsx)
│
└── AdminLayout (from Layouts/AdminLayout.jsx)
    ├── useAuth
    ├── AdminDashboard (from Pages/Admin/AdminDashboard.jsx)
    ├── ManageUsers (from Pages/Admin/ManageUsers.jsx)
    ├── AllRequests (from Pages/Admin/AllRequests.jsx)
    ├── ServiceStatus (from Pages/Masters/ServiceStatus.jsx)
    ├── ServiceType (from Pages/Masters/ServiceType.jsx)
    ├── ServiceDepartment (from Pages/Masters/ServiceDepartment.jsx)
    ├── ServiceRequestType (from Pages/Masters/ServiceRequestType.jsx)
    ├── ServiceDepartmentPerson (from Pages/Masters/ServiceDepartmentPerson.jsx)
    └── TypeWisePerson (from Pages/Masters/TypeWisePerson.jsx)
```

---

## File Size Reference

### By Category

**Layout Files**: ~2-3 KB each (4 files)
**Page Components**: ~1.5-3 KB each (19 files)
**Context**: ~1.5 KB (1 file)
**Route Protection**: ~0.5 KB (1 file)
**Router Config**: ~4 KB (1 file)
**Documentation**: ~10-15 KB each (5 files)

**Total Source Code**: ~50-60 KB
**Total Documentation**: ~50 KB

---

## Import Paths Reference

```javascript
// Context
import { useAuth } from '../Context/AuthContext'
import { AuthProvider } from '../Context/AuthContext'

// Components
import { ProtectedRoute } from '../Components/ProtectedRoute'

// Layouts
import UserLayout from '../Layouts/UserLayout'
import TechnicianLayout from '../Layouts/TechnicianLayout'
import HodLayout from '../Layouts/HodLayout'
import AdminLayout from '../Layouts/AdminLayout'

// User Pages
import UserDashboard from '../Pages/User/UserDashboard'
import AddRequest from '../Pages/User/AddRequest'
import MyRequests from '../Pages/User/MyRequests'

// Technician Pages
import TechnicianDashboard from '../Pages/Technician/TechnicianDashboard'
import AssignedRequests from '../Pages/Technician/AssignedRequests'
import CompletedRequests from '../Pages/Technician/CompletedRequests'

// HOD Pages
import HodDashboard from '../Pages/Hod/HodDashboard'
import PendingRequests from '../Pages/Hod/PendingRequests'
import ApprovedRequests from '../Pages/Hod/ApprovedRequests'
import Reports from '../Pages/Hod/Reports'

// Admin Pages
import AdminDashboard from '../Pages/Admin/AdminDashboard'
import ManageUsers from '../Pages/Admin/ManageUsers'
import AllRequests from '../Pages/Admin/AllRequests'

// Masters
import ServiceStatus from '../Pages/Masters/ServiceStatus'
import ServiceType from '../Pages/Masters/ServiceType'
import ServiceDepartment from '../Pages/Masters/ServiceDepartment'
import ServiceRequestType from '../Pages/Masters/ServiceRequestType'
import ServiceDepartmentPerson from '../Pages/Masters/ServiceDepartmentPerson'
import TypeWisePerson from '../Pages/Masters/TypeWisePerson'
```

---

## Component Hierarchy

```
<App>
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        
        {/* Protected Routes */}
        <Route path="/user/*" element={
          <ProtectedRoute requiredRole="user">
            <UserLayout>
              <Routes>
                <Route path="dashboard" element={<UserDashboard />} />
                <Route path="add-request" element={<AddRequest />} />
                <Route path="my-requests" element={<MyRequests />} />
              </Routes>
            </UserLayout>
          </ProtectedRoute>
        } />
        
        {/* Similar for /technician/*, /hod/*, /admin/* */}
      </Routes>
    </AuthProvider>
  </BrowserRouter>
</App>
```

---

## How Files Relate

### Authentication Flow
1. **Login.jsx** displays login form
2. User submits → calls **AuthContext.jsx** login() method
3. **AuthContext.jsx** validates credentials (mock)
4. If valid, stores user in state
5. Redirect to role-specific dashboard

### Route Protection Flow
1. User navigates to protected route
2. **ProtectedRoute.jsx** checks **AuthContext.jsx**
3. If not authenticated → redirect to /login
4. If wrong role → redirect to /unauthorized
5. If authorized → render appropriate **Layout** component
6. **Layout** component renders corresponding **Pages**

### Navigation Flow
1. Each **Layout.jsx** has its own navbar
2. Navbar has links to role-specific pages
3. Links use role prefix (/user/, /technician/, etc.)
4. Clicking link changes **Outlet** content in Layout
5. **Outlet** from React Router renders nested **Pages**

---

## Code Organization Principles

### Separation of Concerns
- **Context**: State management
- **Components**: Reusable UI elements
- **Layouts**: Role-specific containers
- **Pages**: Feature-specific components
- **Masters**: Admin data management

### File Naming
- Layout files: `*Layout.jsx`
- Page files: `PascalCase.jsx`
- Component files: `PascalCase.jsx`
- Context files: `*Context.jsx`
- Route files: Descriptive names

### Folder Organization
- Group files by role/feature
- Keep related files together
- Masters separate for admin only
- Clear visual hierarchy

---

## Quick Navigation Guide

### To Find...
- **Routing logic**: → main.jsx
- **Authentication**: → Context/AuthContext.jsx
- **User pages**: → Pages/User/
- **Technician pages**: → Pages/Technician/
- **HOD pages**: → Pages/Hod/
- **Admin pages**: → Pages/Admin/
- **Admin master data**: → Pages/Masters/
- **User navigation**: → Layouts/UserLayout.jsx
- **Access control**: → Components/ProtectedRoute.jsx
- **System overview**: → IMPLEMENTATION_SUMMARY.md
- **Architecture details**: → ARCHITECTURE.md
- **Code examples**: → EXAMPLES.md

---

## Adding New Features

### Add New Page for User Role
1. Create `src/Pages/User/NewPage.jsx`
2. Add import in `main.jsx`
3. Add `<Route>` in user routes section
4. Add link in `src/Layouts/UserLayout.jsx`

### Add New Role
1. Create layout: `src/Layouts/NewRoleLayout.jsx`
2. Create dashboard: `src/Pages/NewRole/Dashboard.jsx`
3. Add routes in `main.jsx`
4. Update `src/Context/AuthContext.jsx` with new credentials
5. Add role option in `Login.jsx` dropdown

### Add New Master Data Page (Admin Only)
1. Create `src/Pages/Masters/NewMaster.jsx`
2. Add import in `main.jsx`
3. Add route in admin routes section
4. Add dropdown link in `src/Layouts/AdminLayout.jsx`

---

## Testing File Organization

When testing, focus on:
1. **Login.jsx** - Test all 4 roles
2. **AuthContext.jsx** - Test state management
3. **ProtectedRoute.jsx** - Test access control
4. **main.jsx** - Test routing
5. **Layouts** - Test navigation
6. **Pages** - Test UI rendering

---

## Deployment Checklist

- [ ] All files in correct folders
- [ ] All imports are correct
- [ ] No unused imports
- [ ] main.jsx has all routes
- [ ] AuthContext has real credentials (if using backend)
- [ ] All layouts have logout functionality
- [ ] Bootstrap CDN in index.html
- [ ] No console errors in browser
- [ ] All roles can login
- [ ] No role can access other role pages
- [ ] Responsive design works on mobile

---

This file provides a complete map of the project structure and how all files relate to each other!
