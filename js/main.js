/**
 * Data Science Department Resource Hub
 * Main JavaScript - Core utilities, storage, authentication helpers
 */

// ============================================================================
// STORAGE KEYS
// ============================================================================

const STORAGE_KEYS = {
    RESOURCES: 'ds_resources_v1',
    FAVORITES: 'ds_favorites_v1',
    THEME: 'ds_theme',
    ADMIN_SESSION: 'ds_admin_session_v1',
    USERS: 'ds_users_v1',
    USER_SESSION: 'ds_user_session_v1',
    LOGIN_HISTORY: 'ds_login_history_v1',
    FACULTY: 'ds_faculty_v1'
};

// Admin credentials
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// ============================================================================
// RESOURCE STORAGE
// ============================================================================

function getResources() {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.RESOURCES);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error('Error reading resources:', e);
        return [];
    }
}

function saveResources(resources) {
    try {
        const dataStr = JSON.stringify(resources);
        localStorage.setItem(STORAGE_KEYS.RESOURCES, dataStr);
        return true;
    } catch (e) {
        console.error('Error saving resources:', e);
        if (e.name === 'QuotaExceededError') {
            showToast('Storage limit exceeded. Please delete some resources.', 'error');
        } else {
            showToast('Error saving resources', 'error');
        }
        return false;
    }
}

// ============================================================================
// FAVORITES
// ============================================================================

function getFavorites() {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.FAVORITES);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        return [];
    }
}

function toggleFavorite(resourceId) {
    const favorites = getFavorites();
    const index = favorites.indexOf(resourceId);
    
    if (index > -1) {
        favorites.splice(index, 1);
        showToast('Removed from favorites', 'info');
    } else {
        favorites.push(resourceId);
        showToast('Added to favorites', 'success');
    }
    
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    return !(index > -1);
}

function isFavorite(resourceId) {
    return getFavorites().includes(resourceId);
}

// ============================================================================
// THEME MANAGEMENT
// ============================================================================

function getTheme() {
    const stored = localStorage.getItem(STORAGE_KEYS.THEME);
    return stored || 'light';
}

function setTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    applyTheme(theme);
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-bs-theme', 'dark');
        document.body.classList.add('dark-mode');
    } else {
        document.documentElement.setAttribute('data-bs-theme', 'light');
        document.body.classList.remove('dark-mode');
    }
}

function initTheme() {
    const theme = getTheme();
    applyTheme(theme);
    
    const toggle = document.getElementById('themeToggle');
    if (toggle) {
        toggle.checked = theme === 'dark';
        toggle.addEventListener('change', (e) => {
            setTheme(e.target.checked ? 'dark' : 'light');
        });
    }
}

// ============================================================================
// ADMIN AUTHENTICATION
// ============================================================================

function isAdmin() {
    const session = sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
    return session === 'true';
}

function setAdminSession(isAdmin) {
    sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, isAdmin ? 'true' : 'false');
}

function loginAdmin(username, password) {
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        setAdminSession(true);
        recordLoginHistory(null, 'Admin', 'admin@ds.edu', 'Admin');
        return true;
    }
    return false;
}

function logoutAdmin() {
    setAdminSession(false);
    showToast('Logged out successfully', 'info');
    if (window.location.pathname.includes('admin.html')) {
        window.location.href = 'index.html';
    }
}

// ============================================================================
// USER AUTHENTICATION
// ============================================================================

function getUsers() {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.USERS);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error('Error reading users:', e);
        return [];
    }
}

function saveUsers(users) {
    try {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        return true;
    } catch (e) {
        console.error('Error saving users:', e);
        return false;
    }
}

function registerUser(name, email, username, password, role) {
    const users = getUsers();
    
    if (users.some(u => u.email === email || u.username === username)) {
        return false;
    }
    
    const newUser = {
        id: generateId(),
        name,
        email,
        username,
        password,
        role,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    return saveUsers(users);
}

function loginUser(emailOrUsername, password, rememberMe = false) {
    const users = getUsers();
    const user = users.find(u => 
        (u.email === emailOrUsername || u.username === emailOrUsername) && 
        u.password === password
    );
    
    if (user) {
        const sessionData = {
            userId: user.id,
            name: user.name,
            email: user.email,
            username: user.username,
            role: user.role,
            loginTime: new Date().toISOString()
        };
        
        if (rememberMe) {
            localStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(sessionData));
        } else {
            sessionStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(sessionData));
        }
        
        recordLoginHistory(user.id, user.name, user.email, user.role);
        return true;
    }
    
    return false;
}

function getCurrentUser() {
    try {
        const session = sessionStorage.getItem(STORAGE_KEYS.USER_SESSION) || 
                       localStorage.getItem(STORAGE_KEYS.USER_SESSION);
        return session ? JSON.parse(session) : null;
    } catch (e) {
        return null;
    }
}

function isUserLoggedIn() {
    return getCurrentUser() !== null;
}

function logoutUser() {
    sessionStorage.removeItem(STORAGE_KEYS.USER_SESSION);
    localStorage.removeItem(STORAGE_KEYS.USER_SESSION);
    showToast('Logged out successfully', 'info');
    window.location.href = 'index.html';
}

// ============================================================================
// LOGIN HISTORY
// ============================================================================

function recordLoginHistory(userId, name, email, role) {
    try {
        const history = getLoginHistory();
        const loginRecord = {
            id: generateId(),
            userId: userId || 'admin',
            name,
            email,
            role,
            loginTime: new Date().toISOString()
        };
        
        history.unshift(loginRecord);
        
        if (history.length > 1000) {
            history.splice(1000);
        }
        
        localStorage.setItem(STORAGE_KEYS.LOGIN_HISTORY, JSON.stringify(history));
    } catch (e) {
        console.error('Error recording login history:', e);
    }
}

function getLoginHistory() {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.LOGIN_HISTORY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        return [];
    }
}

function getLoginStatistics() {
    const history = getLoginHistory();
    const users = getUsers();
    
    const uniqueUserIds = new Set(history.map(h => h.userId));
    const uniqueUserCount = uniqueUserIds.size;
    
    const roleCounts = {};
    history.forEach(h => {
        roleCounts[h.role] = (roleCounts[h.role] || 0) + 1;
    });
    
    const recentLogins = history.slice(0, 50);
    
    return {
        totalLogins: history.length,
        uniqueUsers: uniqueUserCount,
        totalUsers: users.length,
        roleCounts,
        recentLogins
    };
}

// ============================================================================
// FACULTY MANAGEMENT
// ============================================================================

function getFaculty() {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.FACULTY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        return [];
    }
}

function saveFaculty(faculty) {
    try {
        localStorage.setItem(STORAGE_KEYS.FACULTY, JSON.stringify(faculty));
        return true;
    } catch (e) {
        console.error('Error saving faculty:', e);
        return false;
    }
}

// ============================================================================
// TOAST NOTIFICATIONS
// ============================================================================

function showToast(message, type = 'info') {
    const existingToasts = document.querySelectorAll('.toast-container');
    existingToasts.forEach(container => container.remove());
    
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container position-fixed top-0 end-0 p-3';
        container.style.zIndex = '9999';
        document.body.appendChild(container);
    }
    
    const colors = {
        success: 'bg-success',
        error: 'bg-danger',
        info: 'bg-info',
        warning: 'bg-warning'
    };
    
    const toastId = 'toast-' + Date.now();
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast ${colors[type] || colors.info} text-white`;
    toast.setAttribute('role', 'alert');
    
    toast.innerHTML = `
        <div class="toast-header ${colors[type] || colors.info} text-white border-0">
            <strong class="me-auto">${type.charAt(0).toUpperCase() + type.slice(1)}</strong>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body">${message}</div>
    `;
    
    container.appendChild(toast);
    
    const bsToast = new bootstrap.Toast(toast, { autohide: true, delay: 3000 });
    bsToast.show();
    
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    } catch (e) {
        return dateString;
    }
}

function generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function getTypeBadgeColor(type) {
    const colors = {
        'Notes': 'bg-primary',
        'QP': 'bg-success',
        'Syllabus': 'bg-info',
        'Project': 'bg-warning text-dark'
    };
    return colors[type] || 'bg-secondary';
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ============================================================================
// NAVIGATION
// ============================================================================

function initNavigation() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

function initGlobalSearch() {
    const searchInput = document.getElementById('globalSearch');
    if (!searchInput) return;
    
    document.addEventListener('keydown', (e) => {
        if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
            e.preventDefault();
            searchInput.focus();
        }
    });
    
    searchInput.addEventListener('input', debounce((e) => {
        const query = e.target.value.trim().toLowerCase();
        if (query.length > 0) {
            window.location.href = `notes.html?search=${encodeURIComponent(query)}`;
        }
    }, 500));
    
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const query = e.target.value.trim();
            if (query.length > 0) {
                window.location.href = `notes.html?search=${encodeURIComponent(query)}`;
            }
        }
    });
}

function updateUserAuthButtons() {
    const authButtons = document.getElementById('userAuthButtons');
    if (!authButtons) return;
    
    const user = getCurrentUser();
    
    if (user) {
        authButtons.innerHTML = `
            <div class="dropdown">
                <button class="btn btn-sm btn-outline-light dropdown-toggle" type="button" data-bs-toggle="dropdown">
                    <i class="bi bi-person-circle"></i> ${user.name}
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                    <li><h6 class="dropdown-header">${user.role}</h6></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item" href="#" onclick="logoutUser(); return false;"><i class="bi bi-box-arrow-right"></i> Logout</a></li>
                </ul>
            </div>
        `;
    } else {
        authButtons.innerHTML = `
            <a href="login.html" class="btn btn-sm btn-outline-light">
                <i class="bi bi-box-arrow-in-right"></i> Login
            </a>
        `;
    }
}

// ============================================================================
// DEMO DATA SEEDING
// ============================================================================

function seedDemoData() {
    // Seed resources
    const existingResources = getResources();
    if (existingResources.length === 0) {
        const demoResources = [
            {
                id: generateId(),
                title: 'Machine Learning Fundamentals - Notes',
                description: 'Comprehensive notes covering introduction to machine learning, supervised and unsupervised learning algorithms.',
                type: 'Notes',
                scheme: 'VTU-2023',
                sem: '5',
                year: '2024',
                faculty: 'Dr. John Smith',
                tags: ['Machine Learning', 'AI', 'Python'],
                file: 'assets/pdfs/synopsis4.pdf',
                createdAt: new Date('2024-01-15').toISOString()
            },
            {
                id: generateId(),
                title: 'Data Structures and Algorithms - Complete Notes',
                description: 'Detailed notes on arrays, linked lists, trees, graphs, and sorting algorithms.',
                type: 'Notes',
                scheme: 'VTU-2023',
                sem: '3',
                year: '2024',
                faculty: 'Dr. Sarah Johnson',
                tags: ['Data Structures', 'Algorithms', 'C++'],
                file: 'assets/pdfs/synopsis4.pdf',
                createdAt: new Date('2024-01-10').toISOString()
            },
            {
                id: generateId(),
                title: 'Database Management Systems - Question Paper 2023',
                description: 'End semester examination question paper for Database Management Systems course.',
                type: 'QP',
                scheme: 'VTU-2023',
                sem: '4',
                year: '2023',
                faculty: 'Dr. Michael Chen',
                tags: ['Database', 'SQL', 'DBMS'],
                file: 'assets/pdfs/synopsis4.pdf',
                createdAt: new Date('2023-12-15').toISOString()
            },
            {
                id: generateId(),
                title: 'Statistics and Probability - Question Paper 2023',
                description: 'Mid-semester examination question paper covering probability distributions.',
                type: 'QP',
                scheme: 'VTU-2023',
                sem: '2',
                year: '2023',
                faculty: 'Dr. John Smith',
                tags: ['Statistics', 'Probability', 'Mathematics'],
                file: 'assets/pdfs/synopsis4.pdf',
                createdAt: new Date('2023-10-15').toISOString()
            },
            {
                id: generateId(),
                title: 'Data Science Syllabus - VTU 2023',
                description: 'Complete syllabus for Data Science program covering all semesters and courses.',
                type: 'Syllabus',
                scheme: 'VTU-2023',
                sem: 'All',
                year: '2023',
                faculty: 'Dr. Emily Davis',
                tags: ['Syllabus', 'Curriculum', 'Data Science'],
                file: 'assets/pdfs/synopsis4.pdf',
                createdAt: new Date('2023-08-01').toISOString()
            },
            {
                id: generateId(),
                title: 'Predictive Analytics Project - Customer Churn Prediction',
                description: 'Project synopsis for building a machine learning model to predict customer churn.',
                type: 'Project',
                scheme: 'VTU-2023',
                sem: '6',
                year: '2024',
                faculty: 'Dr. Robert Wilson',
                tags: ['Machine Learning', 'Predictive Analytics', 'Python'],
                file: 'assets/pdfs/synopsis4.pdf',
                createdAt: new Date('2024-02-01').toISOString()
            },
            {
                id: generateId(),
                title: 'Big Data Analytics - Hadoop Ecosystem Notes',
                description: 'Comprehensive notes on Hadoop, MapReduce, HDFS, Hive, and Spark.',
                type: 'Notes',
                scheme: 'VTU-2023',
                sem: '7',
                year: '2024',
                faculty: 'Dr. Lisa Anderson',
                tags: ['Big Data', 'Hadoop', 'Spark'],
                file: 'assets/pdfs/synopsis4.pdf',
                createdAt: new Date('2024-01-20').toISOString()
            },
            {
                id: generateId(),
                title: 'Deep Learning Project - Image Classification',
                description: 'Project on building a convolutional neural network for image classification.',
                type: 'Project',
                scheme: 'VTU-2023',
                sem: '8',
                year: '2024',
                faculty: 'Dr. Sarah Johnson',
                tags: ['Deep Learning', 'CNN', 'TensorFlow'],
                file: 'assets/pdfs/synopsis4.pdf',
                createdAt: new Date('2024-03-01').toISOString()
            }
        ];
        
        saveResources(demoResources);
    }
    
    // Seed faculty
    const existingFaculty = getFaculty();
    if (existingFaculty.length === 0) {
        const demoFaculty = [
            {
                id: generateId(),
                name: 'Dr. John Smith',
                designation: 'Professor & Head of Department',
                email: 'john.smith@ds.edu',
                phone: '+1 (555) 123-4567',
                bio: 'Expert in Machine Learning and Artificial Intelligence with 15+ years of experience.',
                photo: 'assets/images/faculty/john-smith.jpg',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                name: 'Dr. Sarah Johnson',
                designation: 'Associate Professor',
                email: 'sarah.johnson@ds.edu',
                phone: '+1 (555) 123-4568',
                bio: 'Specializes in Data Structures, Algorithms, and Deep Learning.',
                photo: 'assets/images/faculty/sarah-johnson.jpg',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                name: 'Dr. Michael Chen',
                designation: 'Assistant Professor',
                email: 'michael.chen@ds.edu',
                phone: '+1 (555) 123-4569',
                bio: 'Research focus on Database Systems and Data Management.',
                photo: 'assets/images/faculty/michael-chen.jpg',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                name: 'Dr. Emily Davis',
                designation: 'Assistant Professor',
                email: 'emily.davis@ds.edu',
                phone: '+1 (555) 123-4570',
                bio: 'Expert in Statistics, Probability, and Data Analysis.',
                photo: 'assets/images/faculty/emily-davis.jpg',
                createdAt: new Date().toISOString()
            }
        ];
        
        saveFaculty(demoFaculty);
    }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    seedDemoData();
    initTheme();
    initNavigation();
    initGlobalSearch();
    updateUserAuthButtons();
});

