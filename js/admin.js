/**
 * Data Science Department Resource Hub
 * Admin Dashboard JavaScript - Resource & Faculty CRUD, Statistics
 */

function checkAdminAccess() {
    if (!isAdmin()) {
        return false;
    }
    return true;
}

function loadAdminDashboard() {
    if (!checkAdminAccess()) return;
    
    const adminControls = document.querySelectorAll('.admin-only');
    adminControls.forEach(el => el.style.display = '');
    
    renderResourcesTable();
    renderFacultyTable();
    updateAdminStats();
}

function updateAdminStats() {
    const resources = getResources();
    const stats = {
        total: resources.length,
        notes: resources.filter(r => r.type === 'Notes').length,
        qp: resources.filter(r => r.type === 'QP').length,
        syllabus: resources.filter(r => r.type === 'Syllabus').length,
        projects: resources.filter(r => r.type === 'Project').length
    };
    
    document.getElementById('statTotal').textContent = stats.total;
    document.getElementById('statNotes').textContent = stats.notes;
    document.getElementById('statQP').textContent = stats.qp;
    document.getElementById('statSyllabus').textContent = stats.syllabus;
    document.getElementById('statProjects').textContent = stats.projects;
    
    updateLoginStatistics();
}

function updateLoginStatistics() {
    const stats = getLoginStatistics();
    
    document.getElementById('statTotalLogins').textContent = stats.totalLogins;
    document.getElementById('statUniqueUsers').textContent = stats.uniqueUsers;
    document.getElementById('statTotalUsers').textContent = stats.totalUsers;
    document.getElementById('statStudents').textContent = stats.roleCounts.Student || 0;
    
    renderLoginHistory(stats.recentLogins);
}

function renderLoginHistory(logins) {
    const tbody = document.getElementById('loginHistoryBody');
    if (!tbody) return;
    
    if (logins.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center">No login history yet.</td></tr>';
        return;
    }
    
    tbody.innerHTML = logins.map(login => {
        const loginDate = new Date(login.loginTime);
        const formattedDate = loginDate.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const roleBadge = login.role === 'Student' ? 'bg-primary' : login.role === 'Faculty' ? 'bg-success' : 'bg-warning';
        
        return `
            <tr>
                <td>${login.name}</td>
                <td>${login.email}</td>
                <td><span class="badge ${roleBadge}">${login.role}</span></td>
                <td>${formattedDate}</td>
            </tr>
        `;
    }).join('');
}

function renderResourcesTable() {
    const resources = getResources();
    const tbody = document.getElementById('resourcesTableBody');
    if (!tbody) return;
    
    if (resources.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No resources found. Add your first resource!</td></tr>';
        return;
    }
    
    tbody.innerHTML = resources.map(resource => {
        return `
            <tr data-resource-id="${resource.id}">
                <td>
                    <input type="checkbox" class="form-check-input resource-checkbox" value="${resource.id}">
                </td>
                <td>${resource.title || 'Untitled'}</td>
                <td><span class="badge ${getTypeBadgeColor(resource.type)}">${resource.type || 'N/A'}</span></td>
                <td>${resource.scheme || 'N/A'}</td>
                <td>${resource.sem || 'N/A'}</td>
                <td>${resource.year || 'N/A'}</td>
                <td>${resource.faculty || 'N/A'}</td>
                <td>
                    <div class="btn-group btn-group-sm" role="group">
                        <button class="btn btn-outline-primary btn-edit" data-resource-id="${resource.id}" title="Edit">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-danger btn-delete" data-resource-id="${resource.id}" title="Delete">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    attachTableListeners();
}

function attachTableListeners() {
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', () => {
            const resourceId = btn.getAttribute('data-resource-id');
            editResource(resourceId);
        });
    });
    
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', () => {
            const resourceId = btn.getAttribute('data-resource-id');
            deleteResource(resourceId);
        });
    });
    
    const selectAll = document.getElementById('selectAllResources');
    const selectAllHeader = document.getElementById('selectAllHeader');
    
    if (selectAll) {
        selectAll.addEventListener('change', (e) => {
            const checkboxes = document.querySelectorAll('.resource-checkbox');
            checkboxes.forEach(cb => cb.checked = e.target.checked);
            if (selectAllHeader) selectAllHeader.checked = e.target.checked;
        });
    }
    
    if (selectAllHeader) {
        selectAllHeader.addEventListener('change', (e) => {
            const checkboxes = document.querySelectorAll('.resource-checkbox');
            checkboxes.forEach(cb => cb.checked = e.target.checked);
            if (selectAll) selectAll.checked = e.target.checked;
        });
    }
}

function showAddResourceModal() {
    const modal = document.getElementById('resourceModal');
    if (!modal) {
        showToast('Resource modal not found', 'error');
        return;
    }
    
    const form = document.getElementById('resourceForm');
    if (!form) {
        showToast('Resource form not found', 'error');
        return;
    }
    
    form.reset();
    form.setAttribute('data-resource-id', '');
    
    const modalTitle = modal.querySelector('.modal-title');
    if (modalTitle) modalTitle.textContent = 'Add New Resource';
    
    const fileInfo = document.getElementById('currentFileInfo');
    if (fileInfo) fileInfo.innerHTML = '';
    
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    const filePathInput = document.getElementById('resourceFilePath');
    if (fileName) fileName.textContent = 'No file selected';
    if (fileSize) fileSize.textContent = '';
    if (filePathInput) filePathInput.value = '';
    
    try {
        if (typeof bootstrap === 'undefined') {
            showToast('Bootstrap not loaded', 'error');
            return;
        }
        
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    } catch (error) {
        console.error('Error showing modal:', error);
        showToast('Error opening modal', 'error');
    }
}

function editResource(resourceId) {
    const resources = getResources();
    const resource = resources.find(r => r.id === resourceId);
    
    if (!resource) {
        showToast('Resource not found', 'error');
        return;
    }
    
    const modal = document.getElementById('resourceModal');
    if (!modal) return;
    
    const form = document.getElementById('resourceForm');
    if (!form) return;
    
    const modalTitle = modal.querySelector('.modal-title');
    if (modalTitle) modalTitle.textContent = 'Edit Resource';
    
    form.setAttribute('data-resource-id', resourceId);
    document.getElementById('resourceTitle').value = resource.title || '';
    document.getElementById('resourceDescription').value = resource.description || '';
    document.getElementById('resourceType').value = resource.type || '';
    document.getElementById('resourceScheme').value = resource.scheme || '';
    document.getElementById('resourceSemester').value = resource.sem || '';
    document.getElementById('resourceYear').value = resource.year || '';
    document.getElementById('resourceFaculty').value = resource.faculty || '';
    document.getElementById('resourceTags').value = (resource.tags || []).join(', ');
    document.getElementById('resourceFilePath').value = resource.file || '';
    
    const fileInfo = document.getElementById('currentFileInfo');
    if (fileInfo) {
        if (resource.file) {
            fileInfo.innerHTML = `
                <div class="alert alert-info">
                    <small>Current file: <code>${resource.file}</code></small>
                </div>
            `;
        } else {
            fileInfo.innerHTML = '';
        }
    }
    
    try {
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    } catch (error) {
        console.error('Error showing modal:', error);
    }
}

function saveResource() {
    const form = document.getElementById('resourceForm');
    if (!form) return;
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const resourceId = form.getAttribute('data-resource-id');
    const isEdit = !!resourceId;
    
    const title = document.getElementById('resourceTitle').value.trim();
    const description = document.getElementById('resourceDescription').value.trim();
    const type = document.getElementById('resourceType').value;
    const scheme = document.getElementById('resourceScheme').value.trim();
    const semester = document.getElementById('resourceSemester').value;
    const year = document.getElementById('resourceYear').value;
    const faculty = document.getElementById('resourceFaculty').value.trim();
    const tags = document.getElementById('resourceTags').value.split(',').map(t => t.trim()).filter(Boolean);
    
    let filePath = '';
    const fileInput = document.getElementById('resourceFile');
    const filePathInput = document.getElementById('resourceFilePath');
    
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
        const file = fileInput.files[0];
        filePath = `assets/pdfs/${file.name}`;
        showToast('Note: File should be manually placed in assets/pdfs/ folder. Using path: ' + filePath, 'info');
    } else if (filePathInput && filePathInput.value.trim()) {
        filePath = filePathInput.value.trim();
    } else if (isEdit) {
        const existing = getResources().find(r => r.id === resourceId);
        if (existing) filePath = existing.file || '';
    }
    
    if (!filePath && !isEdit) {
        showToast('Please provide a file path', 'error');
        return;
    }
    
    const resource = {
        id: resourceId || generateId(),
        title,
        description,
        type,
        scheme,
        sem: semester,
        year,
        faculty,
        tags,
        file: filePath,
        createdAt: isEdit ? (getResources().find(r => r.id === resourceId)?.createdAt || new Date().toISOString()) : new Date().toISOString()
    };
    
    const resources = getResources();
    if (isEdit) {
        const index = resources.findIndex(r => r.id === resourceId);
        if (index > -1) {
            resources[index] = resource;
        }
    } else {
        resources.push(resource);
    }
    
    if (saveResources(resources)) {
        showToast(isEdit ? 'Resource updated successfully' : 'Resource added successfully', 'success');
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('resourceModal'));
        if (modal) modal.hide();
        
        renderResourcesTable();
        updateAdminStats();
    }
}

function deleteResource(resourceId) {
    if (!confirm('Are you sure you want to delete this resource?')) return;
    
    const resources = getResources();
    const filtered = resources.filter(r => r.id !== resourceId);
    
    if (saveResources(filtered)) {
        showToast('Resource deleted successfully', 'success');
        renderResourcesTable();
        updateAdminStats();
    }
}

function bulkDeleteResources() {
    const checkboxes = document.querySelectorAll('.resource-checkbox:checked');
    const ids = Array.from(checkboxes).map(cb => cb.value);
    
    if (ids.length === 0) {
        showToast('Please select resources to delete', 'warning');
        return;
    }
    
    if (!confirm(`Are you sure you want to delete ${ids.length} resource(s)?`)) return;
    
    const resources = getResources();
    const filtered = resources.filter(r => !ids.includes(r.id));
    
    if (saveResources(filtered)) {
        showToast(`${ids.length} resource(s) deleted successfully`, 'success');
        renderResourcesTable();
        updateAdminStats();
    }
}

function renderFacultyTable() {
    const faculty = getFaculty();
    const tbody = document.getElementById('facultyTableBody');
    if (!tbody) return;
    
    if (faculty.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No faculty found. Add your first faculty member!</td></tr>';
        return;
    }
    
    tbody.innerHTML = faculty.map(member => {
        return `
            <tr data-faculty-id="${member.id}">
                <td>
                    <img src="${member.photo || 'https://via.placeholder.com/40?text=' + encodeURIComponent(member.name.charAt(0))}" 
                         alt="${member.name}" 
                         class="rounded-circle"
                         style="width: 40px; height: 40px; object-fit: cover;"
                         onerror="this.src='https://via.placeholder.com/40?text=${encodeURIComponent(member.name.charAt(0))}'">
                </td>
                <td>${member.name}</td>
                <td>${member.designation || 'N/A'}</td>
                <td>${member.email || 'N/A'}</td>
                <td>${member.phone || 'N/A'}</td>
                <td>
                    <div class="btn-group btn-group-sm" role="group">
                        <button class="btn btn-outline-primary btn-edit-faculty" data-faculty-id="${member.id}" title="Edit">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-danger btn-delete-faculty" data-faculty-id="${member.id}" title="Delete">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    attachFacultyTableListeners();
}

function attachFacultyTableListeners() {
    document.querySelectorAll('.btn-edit-faculty').forEach(btn => {
        btn.addEventListener('click', () => {
            const facultyId = btn.getAttribute('data-faculty-id');
            editFaculty(facultyId);
        });
    });
    
    document.querySelectorAll('.btn-delete-faculty').forEach(btn => {
        btn.addEventListener('click', () => {
            const facultyId = btn.getAttribute('data-faculty-id');
            deleteFaculty(facultyId);
        });
    });
}

function showAddFacultyModal() {
    const modal = document.getElementById('facultyModal');
    if (!modal) return;
    
    const form = document.getElementById('facultyForm');
    if (!form) return;
    
    form.reset();
    form.setAttribute('data-faculty-id', '');
    
    const modalTitle = modal.querySelector('.modal-title');
    if (modalTitle) modalTitle.textContent = 'Add New Faculty';
    
    // Ensure form handler is attached
    setupFacultyFormHandler();
    
    try {
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    } catch (error) {
        console.error('Error showing modal:', error);
    }
}

function setupFacultyFormHandler() {
    const facultyForm = document.getElementById('facultyForm');
    if (!facultyForm) return;
    
    // Remove existing listeners
    const newForm = facultyForm.cloneNode(true);
    facultyForm.parentNode.replaceChild(newForm, facultyForm);
    
    // Attach new listener
    const form = document.getElementById('facultyForm');
    if (form) {
        form.onsubmit = function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('Faculty form submit triggered');
            saveFacultyForm();
            return false;
        };
    }
}

function editFaculty(facultyId) {
    const faculty = getFaculty();
    const member = faculty.find(f => f.id === facultyId);
    
    if (!member) {
        showToast('Faculty not found', 'error');
        return;
    }
    
    const modal = document.getElementById('facultyModal');
    if (!modal) return;
    
    const form = document.getElementById('facultyForm');
    if (!form) return;
    
    const modalTitle = modal.querySelector('.modal-title');
    if (modalTitle) modalTitle.textContent = 'Edit Faculty';
    
    form.setAttribute('data-faculty-id', facultyId);
    document.getElementById('facultyName').value = member.name || '';
    document.getElementById('facultyDesignation').value = member.designation || '';
    document.getElementById('facultyEmail').value = member.email || '';
    document.getElementById('facultyPhone').value = member.phone || '';
    document.getElementById('facultyBio').value = member.bio || '';
    document.getElementById('facultyPhoto').value = member.photo || '';
    
    // Ensure form handler is attached
    setupFacultyFormHandler();
    
    try {
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    } catch (error) {
        console.error('Error showing modal:', error);
    }
}

function saveFacultyForm() {
    const form = document.getElementById('facultyForm');
    if (!form) {
        console.error('Faculty form not found');
        showToast('Form not found', 'error');
        return;
    }
    
    // Check form validity
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const facultyId = form.getAttribute('data-faculty-id');
    const isEdit = !!facultyId;
    
    const nameInput = document.getElementById('facultyName');
    const designationInput = document.getElementById('facultyDesignation');
    const emailInput = document.getElementById('facultyEmail');
    const phoneInput = document.getElementById('facultyPhone');
    const bioInput = document.getElementById('facultyBio');
    const photoInput = document.getElementById('facultyPhoto');
    const photoFileInput = document.getElementById('facultyPhotoFile');
    
    if (!nameInput) {
        showToast('Name field not found', 'error');
        return;
    }
    
    const name = nameInput.value.trim();
    const designation = designationInput ? designationInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const phone = phoneInput ? phoneInput.value.trim() : '';
    const bio = bioInput ? bioInput.value.trim() : '';
    let photo = photoInput ? photoInput.value.trim() : '';
    
    // Validate name
    if (!name || name === '') {
        showToast('Name is required', 'error');
        nameInput.focus();
        return;
    }
    
    // Handle photo file upload
    if (photoFileInput && photoFileInput.files && photoFileInput.files.length > 0) {
        const file = photoFileInput.files[0];
        const reader = new FileReader();
        reader.onerror = () => {
            showToast('Error reading photo file', 'error');
        };
        reader.onload = (e) => {
            photo = e.target.result;
            completeFacultySave(facultyId, isEdit, name, designation, email, phone, bio, photo);
        };
        reader.readAsDataURL(file);
        return;
    }
    
    // Save without photo file
    completeFacultySave(facultyId, isEdit, name, designation, email, phone, bio, photo);
}

function completeFacultySave(facultyId, isEdit, name, designation, email, phone, bio, photo) {
    if (!name || name.trim() === '') {
        showToast('Name is required', 'error');
        return;
    }
    
    const facultyMember = {
        id: facultyId || generateId(),
        name: name.trim(),
        designation: designation.trim(),
        email: email.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        photo: photo || `assets/images/faculty/${name.toLowerCase().replace(/\s+/g, '-')}.jpg`,
        createdAt: isEdit ? (getFaculty().find(f => f.id === facultyId)?.createdAt || new Date().toISOString()) : new Date().toISOString()
    };
    
    const faculty = getFaculty();
    if (isEdit) {
        const index = faculty.findIndex(f => f.id === facultyId);
        if (index > -1) {
            faculty[index] = facultyMember;
        } else {
            showToast('Faculty not found', 'error');
            return;
        }
    } else {
        faculty.push(facultyMember);
    }
    
    // Use the saveFaculty function from main.js
    // Note: saveFaculty in main.js takes faculty array as parameter
    // We need to call the storage function, not the form handler
    if (typeof saveFaculty === 'function') {
        // Check if it's the storage function (takes array) or form handler (no params)
        // We'll use localStorage directly to avoid confusion
        try {
            localStorage.setItem('ds_faculty_v1', JSON.stringify(faculty));
            showToast(isEdit ? 'Faculty updated successfully' : 'Faculty added successfully', 'success');
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('facultyModal'));
            if (modal) modal.hide();
            
            renderFacultyTable();
        } catch (e) {
            console.error('Error saving faculty:', e);
            showToast('Error saving faculty. Please try again.', 'error');
        }
    } else {
        // Fallback: use localStorage directly
        try {
            localStorage.setItem('ds_faculty_v1', JSON.stringify(faculty));
            showToast(isEdit ? 'Faculty updated successfully' : 'Faculty added successfully', 'success');
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('facultyModal'));
            if (modal) modal.hide();
            
            renderFacultyTable();
        } catch (e) {
            console.error('Error saving faculty:', e);
            showToast('Error saving faculty. Please try again.', 'error');
        }
    }
}

function deleteFaculty(facultyId) {
    if (!confirm('Are you sure you want to delete this faculty member?')) return;
    
    const faculty = getFaculty();
    const filtered = faculty.filter(f => f.id !== facultyId);
    
    if (saveFaculty(filtered)) {
        showToast('Faculty deleted successfully', 'success');
        renderFacultyTable();
    }
}

function exportResources() {
    const resources = getResources();
    const dataStr = JSON.stringify(resources, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ds_resources_export_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showToast('Resources exported successfully', 'success');
}

function importResources() {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';
    
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const imported = JSON.parse(event.target.result);
                
                if (!Array.isArray(imported)) {
                    showToast('Invalid file format', 'error');
                    return;
                }
                
                const existing = getResources();
                const existingIds = new Set(existing.map(r => r.id));
                const newResources = imported.filter(r => !existingIds.has(r.id));
                
                if (newResources.length === 0) {
                    showToast('No new resources to import (duplicates skipped)', 'info');
                    return;
                }
                
                const merged = [...existing, ...newResources];
                
                if (saveResources(merged)) {
                    showToast(`${newResources.length} resource(s) imported successfully`, 'success');
                    renderResourcesTable();
                    updateAdminStats();
                }
            } catch (e) {
                showToast('Error parsing JSON file', 'error');
                console.error(e);
            }
        };
        
        reader.readAsText(file);
    });
    
    fileInput.click();
}

// Initialize admin page - DO NOT AUTO-REDIRECT
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('admin.html')) {
        // Only load dashboard if already logged in
        // Don't redirect - let the inline script in admin.html handle the modal
        if (isAdmin()) {
            loadAdminDashboard();
        }
    }
    
    const resourceForm = document.getElementById('resourceForm');
    if (resourceForm) {
        resourceForm.addEventListener('submit', (e) => {
            e.preventDefault();
            saveResource();
        });
    }
    
    // Setup faculty form handler on page load
    setupFacultyFormHandler();
    
    const logoutBtn = document.getElementById('adminLogout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logoutAdmin);
    }
    
    const resourceFileInput = document.getElementById('resourceFile');
    if (resourceFileInput) {
        resourceFileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                const file = e.target.files[0];
                const fileName = document.getElementById('fileName');
                const fileSize = document.getElementById('fileSize');
                const filePathInput = document.getElementById('resourceFilePath');
                
                if (fileName) fileName.textContent = file.name;
                if (fileSize) {
                    const size = (file.size / 1024 / 1024).toFixed(2);
                    fileSize.textContent = `${size} MB`;
                }
                if (filePathInput) {
                    filePathInput.value = `assets/pdfs/${file.name}`;
                }
            }
        });
    }
});

