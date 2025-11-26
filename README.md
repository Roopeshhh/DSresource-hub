# DSresource-hub — Data Science Department Resource Hub

A centralized web-based resource hub for the Data Science department, enabling efficient management and access to academic materials including question papers, project titles, notes, and syllabi.

---

## Problem Definition

The Data Science department lacks a centralized and structured platform for academic materials such as previous year question papers, project titles, notes, and syllabi. These resources are scattered across various locations, making it difficult for both students and faculty to access them efficiently. This leads to wasted time, poor coordination, and inconsistent academic support. A web-based Resource Hub is required to unify all department materials in a single, organized platform.

## Objectives

- To develop a centralized web-based resource hub for the Data Science department.
- To enable faculty to securely upload, manage, and organize academic resources.
- To allow students to easily access, view, and download study materials anytime.
- To categorize and store resources such as Question Papers, Syllabus, Projects, Notes, etc.
- To reduce time wasted in searching for scattered materials.
- To improve academic communication and coordination between faculty and students.
- To support efficient digital management of departmental resources.

## Scope of the Project

This project covers the development of a static, front-end based Resource Hub using HTML, CSS, Bootstrap, JavaScript, and LocalStorage. Features include user login, admin resource management, faculty details, filtering, search, preview/download system, and a modern responsive user interface. Backend integration (SQLite/Express) can be added in future without changing the UI.

---

## Tech Stack

- **HTML5** - Semantic markup
- **Bootstrap 5** (CDN) - Responsive UI framework
- **Vanilla JavaScript** - Client-side logic
- **LocalStorage** - Persistent data storage
- **SessionStorage** - Session management
- **CSS3** - Custom animations and styling

---

## How to Run

1. **Clone or download** this project to your local machine
2. **Open** `index.html` in a modern web browser (Chrome, Firefox, Edge)
3. **Note**: For PDF previews to work properly, use a local server:
   - **Python**: `python -m http.server 8000` (then visit `http://localhost:8000`)
   - **Node.js**: `npx http-server` (then visit `http://localhost:8080`)
   - **VS Code**: Use "Live Server" extension

---

## How Login Works

### User Registration
1. Navigate to `register.html`
2. Fill in: Name, Email, Password, Confirm Password, Role (Student/Faculty)
3. System checks for duplicate emails
4. User data saved to `ds_users_v1` in LocalStorage

### User Login
1. Navigate to `login.html`
2. Enter email and password
3. Optional: Check "Remember me" for persistent session
4. Session stored in sessionStorage (or localStorage if "Remember me" checked)
5. Login history recorded in `ds_login_history_v1`

### Admin Login
- **Username**: `admin`
- **Password**: `admin123`
- Admin session stored in sessionStorage: `ds_admin_session_v1 = "true"`

---

## How Admin Works

### Accessing Admin Dashboard
1. Login with admin credentials at `admin.html`
2. Dashboard shows:
   - Resource statistics (Total, Notes, QP, Syllabus, Projects)
   - Login statistics (Total logins, Unique users, Role counts)
   - Recent login history table
   - All resources table with CRUD operations

### Resource Management
- **Add Resource**: Click "Add Resource" button
  - Fill form: Title, Description, Type, Scheme, Semester, Year, Faculty, Tags, File
  - File path format: `assets/pdfs/filename.pdf`
- **Edit Resource**: Click edit icon on any resource row
- **Delete Resource**: Click delete icon (with confirmation)
- **Bulk Delete**: Select multiple resources and click "Delete Selected"

### Faculty Management
- **Add Faculty**: Click "Add Faculty" button
  - Fill: Name, Designation, Email, Phone, Bio, Photo (base64 or path)
- **Edit/Delete**: Use action buttons in faculty table
- Faculty data stored in `ds_faculty_v1`

### Import/Export
- **Export**: Download all resources as JSON file
- **Import**: Upload JSON file to merge resources (duplicates skipped by ID)

---

## How to Add PDFs

1. **Place PDF files** in `assets/pdfs/` folder
2. **In Admin Dashboard**, when adding/editing a resource:
   - Either upload via file input (path auto-generated as `assets/pdfs/filename.pdf`)
   - Or manually enter path: `assets/pdfs/yourfile.pdf`
3. **Note**: File upload in this front-end version only stores the path. Actual file must be manually placed in the folder.

---

## How Login History Works

### Tracking
- Every login (user or admin) is recorded in `ds_login_history_v1`
- Each entry contains:
  - `id`: Unique identifier
  - `userId`: User ID
  - `name`: User name
  - `email`: User email
  - `role`: Student/Faculty/Admin
  - `loginTime`: ISO timestamp

### Admin View
- Admin dashboard displays:
  - **Total Logins**: Count of all login records
  - **Unique Users**: Count of distinct users who logged in
  - **Total Registered**: Count of all registered users
  - **Role Counts**: Breakdown by Student/Faculty
  - **Recent History**: Table showing latest 50 logins

---

## Future Upgrade Plan

### SQLite Backend
- Replace LocalStorage with SQLite database
- Use SQL queries for filtering, searching, pagination
- Server-side authentication and session management
- File upload handling with proper storage

### Express.js Backend
- RESTful API endpoints
- JWT authentication
- File upload middleware (Multer)
- Database integration (SQLite/PostgreSQL)
- Admin API routes
- User management API

### Migration Path
- Keep all HTML/CSS/JS structure unchanged
- Replace `getResources()`, `saveResources()` with API calls
- Add authentication middleware
- Implement server-side file handling

---

## Folder and File Structure

```
DSresource-hub/
├── index.html          # Home page with hero, stats, quick access
├── login.html          # User login page
├── register.html       # User registration page
├── notes.html          # Notes listing with filters
├── qp.html             # Question Papers listing
├── syllabus.html       # Syllabus listing
├── projects.html       # Projects listing
├── faculty.html        # Faculty directory
├── resource.html       # Individual resource detail page
├── admin.html          # Admin dashboard
├── 404.html            # Error page
├── assets/
│   ├── styles.css      # Custom CSS with animations
│   ├── images/         # Image assets
│   └── pdfs/           # PDF resources
│       └── synopsis4.pdf
├── js/
│   ├── main.js         # Core utilities, storage, auth helpers
│   ├── pages.js        # Page-specific logic (filters, pagination)
│   ├── admin.js        # Admin dashboard functionality
│   └── auth.js         # Authentication logic
└── README.md           # This file
```

---

## Limitations of Local iframe Preview

### Browser Security Restrictions
- **Local files**: Browsers block iframe previews of local files (`file://` protocol)
- **Solution**: Use a local server (see "How to Run" section)

### PDF Preview
- PDFs may not load in iframe when opened directly from file system
- **Workaround**: 
  - Use local server (recommended)
  - Or click "Download" button to open PDF in new tab
  - Error message shown if preview fails

### Image Preview
- Images work fine with relative paths
- Base64 images work in all scenarios

---

## Features

### For Students & Faculty
- ✅ Global search (navbar)
- ✅ Filter resources by scheme, semester, year, tags
- ✅ Sort by newest/oldest/alphabetical
- ✅ Pagination (12 items per page)
- ✅ Bookmark favorites
- ✅ View resource details
- ✅ Download resources
- ✅ Preview PDFs (with local server)
- ✅ View faculty directory
- ✅ Filter by faculty

### For Admins
- ✅ Resource CRUD (Create, Read, Update, Delete)
- ✅ Faculty CRUD
- ✅ Bulk operations
- ✅ Import/Export JSON
- ✅ Login statistics dashboard
- ✅ Login history tracking
- ✅ User management view

### UI/UX
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Dark mode toggle
- ✅ Smooth animations
- ✅ Glassmorphism effects
- ✅ Gradient buttons
- ✅ Card hover effects
- ✅ Loading states
- ✅ Toast notifications

---

## Storage Keys

- `ds_resources_v1` - All resources
- `ds_users_v1` - Registered users
- `ds_faculty_v1` - Faculty data
- `ds_favorites_v1` - User favorites
- `ds_login_history_v1` - Login records
- `ds_admin_session_v1` - Admin session (sessionStorage)
- `ds_user_session_v1` - User session (sessionStorage/localStorage)
- `ds_theme` - Theme preference (light/dark)

---

## Default Credentials

### Admin
- **Username**: `admin`
- **Password**: `admin123`

### Demo Users
- Register new users via `register.html`
- Or use any email/password combination after registration

---

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Safari 14+
- ⚠️ IE11 not supported

---

## License

This project is developed for academic purposes as part of a mini-project.

---

## Support

For issues or questions:
1. Check browser console (F12) for errors
2. Ensure you're using a local server for PDF previews
3. Verify all files are in correct folder structure
4. Clear browser cache if experiencing issues

---

**Version**: 1.0.0  
**Last Updated**: 2025-03-27

