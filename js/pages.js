/**
 * Data Science Department Resource Hub
 * Page-specific JavaScript logic - Filters, Pagination, Display
 */

let currentPage = 1;
const itemsPerPage = 12;

function changePage(page) {
    currentPage = page;
    const pageType = getCurrentPageType();
    applyFilters(pageType);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderResourceCards(resources, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (resources.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="alert alert-info text-center">
                    <i class="bi bi-inbox"></i> No resources found. Try adjusting your filters.
                </div>
            </div>
        `;
        const pagination = document.getElementById('pagination');
        if (pagination) pagination.innerHTML = '';
        return;
    }
    
    const totalPages = Math.ceil(resources.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedResources = resources.slice(startIndex, endIndex);
    
    const favorites = getFavorites();
    container.innerHTML = paginatedResources.map(resource => {
        const isFav = favorites.includes(resource.id);
        const typeBadge = getTypeBadgeColor(resource.type);
        const filePath = resource.file || resource.fileUrl || resource.url || '#';
        
        return `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card resource-card h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <span class="badge ${typeBadge}">${resource.type || 'Resource'}</span>
                            <button class="btn btn-sm btn-link p-0 favorite-btn" data-resource-id="${resource.id}">
                                <i class="bi ${isFav ? 'bi-star-fill text-warning' : 'bi-star'}"></i>
                            </button>
                        </div>
                        <h5 class="card-title">${resource.title || 'Untitled'}</h5>
                        ${resource.description ? `<p class="card-text text-muted small">${resource.description.substring(0, 100)}${resource.description.length > 100 ? '...' : ''}</p>` : ''}
                        <div class="mb-2">
                            ${resource.tags && resource.tags.length ? resource.tags.map(tag => 
                                `<span class="badge bg-secondary me-1 mb-1">${tag}</span>`
                            ).join('') : ''}
                        </div>
                        <div class="small text-muted mb-2">
                            ${resource.scheme ? `<span><i class="bi bi-book"></i> ${resource.scheme}</span>` : ''}
                            ${resource.sem ? `<span class="ms-2"><i class="bi bi-calendar"></i> Sem ${resource.sem}</span>` : ''}
                            ${resource.year ? `<span class="ms-2"><i class="bi bi-calendar-year"></i> ${resource.year}</span>` : ''}
                        </div>
                        ${resource.faculty ? `<div class="small text-muted mb-2"><i class="bi bi-person"></i> ${resource.faculty}</div>` : ''}
                    </div>
                    <div class="card-footer bg-transparent border-top">
                        <div class="btn-group w-100" role="group">
                            <a href="${filePath}" class="btn btn-sm btn-primary download-btn" download="${resource.title || 'resource'}" target="_blank">
                                <i class="bi bi-download"></i> Download
                            </a>
                            <a href="resource.html?id=${resource.id}" class="btn btn-sm btn-outline-secondary">
                                <i class="bi bi-info-circle"></i> Details
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    renderPagination(totalPages, containerId);
    attachResourceCardListeners(container);
}

function renderPagination(totalPages, containerId) {
    const paginationContainer = document.getElementById('pagination');
    if (!paginationContainer || totalPages <= 1) {
        if (paginationContainer) paginationContainer.innerHTML = '';
        return;
    }
    
    let paginationHTML = '<nav aria-label="Resource pagination"><ul class="pagination justify-content-center">';
    
    paginationHTML += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage - 1}); return false;">Previous</a>
        </li>
    `;
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            paginationHTML += `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="changePage(${i}); return false;">${i}</a>
                </li>
            `;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            paginationHTML += '<li class="page-item disabled"><span class="page-link">...</span></li>';
        }
    }
    
    paginationHTML += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage + 1}); return false;">Next</a>
        </li>
    `;
    
    paginationHTML += '</ul></nav>';
    paginationContainer.innerHTML = paginationHTML;
}

function attachResourceCardListeners(container) {
    container.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const resourceId = btn.getAttribute('data-resource-id');
            const isFav = toggleFavorite(resourceId);
            
            const icon = btn.querySelector('i');
            if (icon) {
                icon.className = isFav ? 'bi bi-star-fill text-warning' : 'bi bi-star';
            }
        });
    });
}

function getCurrentPageType() {
    const path = window.location.pathname;
    if (path.includes('notes.html')) return 'notes';
    if (path.includes('qp.html')) return 'qp';
    if (path.includes('syllabus.html')) return 'syllabus';
    if (path.includes('projects.html')) return 'projects';
    return 'notes';
}

function filterResources(resources, filters) {
    return resources.filter(resource => {
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            const matchesSearch = 
                (resource.title && resource.title.toLowerCase().includes(searchLower)) ||
                (resource.description && resource.description.toLowerCase().includes(searchLower)) ||
                (resource.tags && resource.tags.some(tag => tag.toLowerCase().includes(searchLower)));
            
            if (!matchesSearch) return false;
        }
        
        if (filters.type && resource.type !== filters.type) return false;
        if (filters.scheme && resource.scheme !== filters.scheme) return false;
        if (filters.semester && resource.sem !== filters.semester) return false;
        if (filters.year && resource.year !== filters.year) return false;
        if (filters.subject && resource.tags && !resource.tags.includes(filters.subject)) {
            if (!resource.subject || resource.subject !== filters.subject) return false;
        }
        if (filters.faculty && resource.faculty !== filters.faculty) return false;
        
        return true;
    });
}

function sortResources(resources, sortBy) {
    const sorted = [...resources];
    
    switch (sortBy) {
        case 'newest':
            return sorted.sort((a, b) => {
                const dateA = new Date(a.createdAt || 0);
                const dateB = new Date(b.createdAt || 0);
                return dateB - dateA;
            });
        
        case 'oldest':
            return sorted.sort((a, b) => {
                const dateA = new Date(a.createdAt || 0);
                const dateB = new Date(b.createdAt || 0);
                return dateA - dateB;
            });
        
        case 'alphabetical':
            return sorted.sort((a, b) => {
                const titleA = (a.title || '').toLowerCase();
                const titleB = (b.title || '').toLowerCase();
                return titleA.localeCompare(titleB);
            });
        
        case 'year':
            return sorted.sort((a, b) => {
                const yearA = parseInt(a.year || 0);
                const yearB = parseInt(b.year || 0);
                return yearB - yearA;
            });
        
        default:
            return sorted;
    }
}

function initResourceFilters(pageType) {
    currentPage = 1;
    
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search');
    if (searchQuery) {
        const searchInput = document.getElementById('filterSearch');
        if (searchInput) {
            searchInput.value = searchQuery;
        }
    }
    
    const resources = getResources().filter(r => {
        if (pageType === 'notes') return r.type === 'Notes';
        if (pageType === 'qp') return r.type === 'QP';
        if (pageType === 'syllabus') return r.type === 'Syllabus';
        if (pageType === 'projects') return r.type === 'Project';
        return true;
    });
    
    const schemes = [...new Set(resources.map(r => r.scheme).filter(Boolean))];
    const semesters = [...new Set(resources.map(r => r.sem).filter(Boolean))].sort();
    const years = [...new Set(resources.map(r => r.year).filter(Boolean))].sort((a, b) => b - a);
    const subjects = [...new Set(resources.flatMap(r => r.tags || []).filter(Boolean))];
    
    const schemeSelect = document.getElementById('filterScheme');
    if (schemeSelect) {
        schemeSelect.innerHTML = '<option value="">All Schemes</option>' + 
            schemes.map(s => `<option value="${s}">${s}</option>`).join('');
    }
    
    const semesterSelect = document.getElementById('filterSemester');
    if (semesterSelect) {
        semesterSelect.innerHTML = '<option value="">All Semesters</option>' + 
            semesters.map(s => `<option value="${s}">Semester ${s}</option>`).join('');
    }
    
    const yearSelect = document.getElementById('filterYear');
    if (yearSelect) {
        yearSelect.innerHTML = '<option value="">All Years</option>' + 
            years.map(y => `<option value="${y}">${y}</option>`).join('');
    }
    
    const subjectSelect = document.getElementById('filterSubject');
    if (subjectSelect) {
        subjectSelect.innerHTML = '<option value="">All Subjects</option>' + 
            subjects.map(s => `<option value="${s}">${s}</option>`).join('');
    }
    
    const filterInputs = document.querySelectorAll('#filterSearch, #filterScheme, #filterSemester, #filterYear, #filterSubject, #sortBy');
    filterInputs.forEach(input => {
        input.addEventListener('change', () => {
            currentPage = 1;
            applyFilters(pageType);
        });
        if (input.type === 'search' || input.type === 'text') {
            input.addEventListener('input', debounce(() => {
                currentPage = 1;
                applyFilters(pageType);
            }, 300));
        }
    });
    
    applyFilters(pageType);
}

function applyFilters(pageType) {
    let resources = getResources().filter(r => {
        if (pageType === 'notes') return r.type === 'Notes';
        if (pageType === 'qp') return r.type === 'QP';
        if (pageType === 'syllabus') return r.type === 'Syllabus';
        if (pageType === 'projects') return r.type === 'Project';
        return true;
    });
    
    const filters = {
        search: document.getElementById('filterSearch')?.value || '',
        scheme: document.getElementById('filterScheme')?.value || '',
        semester: document.getElementById('filterSemester')?.value || '',
        year: document.getElementById('filterYear')?.value || '',
        subject: document.getElementById('filterSubject')?.value || ''
    };
    
    const urlParams = new URLSearchParams(window.location.search);
    const faculty = urlParams.get('faculty');
    if (faculty) {
        filters.faculty = decodeURIComponent(faculty);
    }
    
    resources = filterResources(resources, filters);
    
    const sortBy = document.getElementById('sortBy')?.value || 'newest';
    resources = sortResources(resources, sortBy);
    
    renderResourceCards(resources, 'resourcesContainer');
    
    const resultCount = document.getElementById('resultCount');
    if (resultCount) {
        const total = resources.length;
        const start = total === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
        const end = Math.min(currentPage * itemsPerPage, total);
        resultCount.textContent = `Showing ${start}-${end} of ${total} resource${total !== 1 ? 's' : ''}`;
    }
}

function renderFacultyCards() {
    const faculty = getFaculty();
    const container = document.getElementById('facultyContainer');
    if (!container) return;
    
    container.innerHTML = faculty.map(member => {
        const resources = getResources().filter(r => r.faculty === member.name);
        
        return `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card faculty-card h-100">
                    <div class="card-body text-center">
                        <img src="${member.photo || 'https://via.placeholder.com/120?text=' + encodeURIComponent(member.name.charAt(0))}" 
                             alt="${member.name}" 
                             class="rounded-circle mb-3"
                             style="width: 120px; height: 120px; object-fit: cover;"
                             onerror="this.src='https://via.placeholder.com/120?text=${encodeURIComponent(member.name.charAt(0))}'">
                        <h5 class="card-title">${member.name}</h5>
                        <p class="text-muted mb-2">${member.designation || 'Faculty'}</p>
                        ${member.email ? `<p class="small mb-1"><i class="bi bi-envelope"></i> <a href="mailto:${member.email}">${member.email}</a></p>` : ''}
                        ${member.phone ? `<p class="small mb-3"><i class="bi bi-telephone"></i> ${member.phone}</p>` : ''}
                        ${member.bio ? `<p class="small text-muted mb-3">${member.bio}</p>` : ''}
                        <a href="notes.html?faculty=${encodeURIComponent(member.name)}" 
                           class="btn btn-sm btn-outline-primary">
                            <i class="bi bi-folder"></i> View Resources (${resources.length})
                        </a>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function loadResourceDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const resourceId = urlParams.get('id');
    
    if (!resourceId) {
        document.getElementById('resourceDetail').innerHTML = `
            <div class="alert alert-danger">
                <h4>Resource not found</h4>
                <p>No resource ID provided.</p>
                <a href="index.html" class="btn btn-primary">Go to Home</a>
            </div>
        `;
        return;
    }
    
    const resources = getResources();
    const resource = resources.find(r => r.id === resourceId);
    
    if (!resource) {
        document.getElementById('resourceDetail').innerHTML = `
            <div class="alert alert-danger">
                <h4>Resource not found</h4>
                <p>The requested resource could not be found.</p>
                <a href="index.html" class="btn btn-primary">Go to Home</a>
            </div>
        `;
        return;
    }
    
    renderResourceDetail(resource);
    loadRelatedResources(resource);
}

function renderResourceDetail(resource) {
    const container = document.getElementById('resourceDetail');
    const isFav = isFavorite(resource.id);
    const typeBadge = getTypeBadgeColor(resource.type);
    const filePath = resource.file || resource.fileUrl || resource.url || '#';
    
    container.innerHTML = `
        <div class="row">
            <div class="col-lg-8">
                <div class="card mb-4">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <span class="badge ${typeBadge} fs-6">${resource.type || 'Resource'}</span>
                            <button class="btn btn-sm btn-link favorite-btn" data-resource-id="${resource.id}">
                                <i class="bi ${isFav ? 'bi-star-fill text-warning' : 'bi-star'} fs-5"></i>
                            </button>
                        </div>
                        <h1 class="card-title mb-3">${resource.title || 'Untitled'}</h1>
                        ${resource.description ? `<p class="lead">${resource.description}</p>` : ''}
                        
                        <div class="row g-3 mb-4">
                            ${resource.scheme ? `<div class="col-md-6"><strong>Scheme:</strong> ${resource.scheme}</div>` : ''}
                            ${resource.sem ? `<div class="col-md-6"><strong>Semester:</strong> ${resource.sem}</div>` : ''}
                            ${resource.year ? `<div class="col-md-6"><strong>Year:</strong> ${resource.year}</div>` : ''}
                            ${resource.faculty ? `<div class="col-md-6"><strong>Faculty:</strong> ${resource.faculty}</div>` : ''}
                            ${resource.createdAt ? `<div class="col-md-6"><strong>Added:</strong> ${formatDate(resource.createdAt)}</div>` : ''}
                        </div>
                        
                        ${resource.tags && resource.tags.length ? `
                            <div class="mb-4">
                                <strong>Tags:</strong><br>
                                ${resource.tags.map(tag => `<span class="badge bg-secondary me-1 mb-1">${tag}</span>`).join('')}
                            </div>
                        ` : ''}
                        
                        <div class="btn-group" role="group">
                            <a href="${filePath}" 
                               class="btn btn-primary btn-lg" 
                               download="${resource.title || 'resource'}"
                               target="_blank">
                                <i class="bi bi-download"></i> Download
                            </a>
                            <button class="btn btn-outline-primary btn-lg" onclick="showPreview('${filePath}')">
                                <i class="bi bi-eye"></i> Preview
                            </button>
                        </div>
                    </div>
                </div>
                
                <div class="card">
                    <div class="card-body">
                        <h5 class="card-title">Preview</h5>
                        <div id="previewContainer">
                            <div class="alert alert-info">
                                <p class="mb-2"><strong>File:</strong> <code>${filePath}</code></p>
                                <p class="mb-0">Click the Preview button above to view the file.</p>
                                <p class="small mt-2 text-muted">Note: PDF preview may not work with local files. Use a local server for best results.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="col-lg-4">
                <div class="card mb-4">
                    <div class="card-body">
                        <h5 class="card-title">Actions</h5>
                        <a href="index.html" class="btn btn-outline-secondary w-100">
                            <i class="bi bi-arrow-left"></i> Back to Home
                        </a>
                    </div>
                </div>
                
                <div class="card">
                    <div class="card-body">
                        <h5 class="card-title">Related Resources</h5>
                        <div id="relatedResources">
                            <p class="text-muted small">Loading...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    const favoriteBtn = container.querySelector('.favorite-btn');
    if (favoriteBtn) {
        favoriteBtn.addEventListener('click', () => {
            const isFav = toggleFavorite(resource.id);
            const icon = favoriteBtn.querySelector('i');
            if (icon) {
                icon.className = isFav ? 'bi bi-star-fill text-warning' : 'bi bi-star';
            }
        });
    }
}

function showPreview(filePath) {
    const container = document.getElementById('previewContainer');
    if (!container) return;
    
    const isPdf = filePath.toLowerCase().endsWith('.pdf');
    const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(filePath);
    
    if (isPdf) {
        container.innerHTML = `
            <iframe 
                src="${filePath}" 
                class="w-100 border-0" 
                style="height: 70vh; min-height: 500px;"
                title="PDF Preview"
                onerror="this.parentElement.innerHTML='<div class=\\'alert alert-warning\\'><p>Preview failed. This may be due to browser security restrictions for local files.</p><p><a href=\\'${filePath}\\' class=\\'btn btn-primary\\' target=\\'_blank\\'>Open PDF in New Tab</a></p></div>'"
            ></iframe>
            <p class="text-muted mt-2 small">
                <em>Note: If preview doesn't load, the file may be blocked by browser security. Use a local server (see README) or click download.</em>
            </p>
        `;
    } else if (isImage) {
        container.innerHTML = `
            <img 
                src="${filePath}" 
                alt="Preview" 
                class="img-fluid rounded"
                style="max-height: 70vh; object-fit: contain;"
                onerror="this.parentElement.innerHTML='<div class=\\'alert alert-warning\\'><p>Image not found at: ${filePath}</p></div>'"
            />
        `;
    } else {
        container.innerHTML = `
            <div class="text-center p-5">
                <i class="bi bi-file-earmark fs-1 text-muted"></i>
                <p class="mt-3">Preview not available for this file type.</p>
                <a href="${filePath}" class="btn btn-primary" target="_blank">Download File</a>
            </div>
        `;
    }
}

function loadRelatedResources(resource) {
    const allResources = getResources();
    const related = allResources
        .filter(r => r.id !== resource.id && (
            r.type === resource.type ||
            (r.tags && resource.tags && r.tags.some(tag => resource.tags.includes(tag))) ||
            r.faculty === resource.faculty ||
            r.scheme === resource.scheme
        ))
        .slice(0, 5);
    
    const container = document.getElementById('relatedResources');
    if (!container) return;
    
    if (related.length === 0) {
        container.innerHTML = '<p class="text-muted small">No related resources found.</p>';
        return;
    }
    
    container.innerHTML = related.map(r => `
        <div class="mb-2">
            <a href="resource.html?id=${r.id}" class="text-decoration-none">
                <small><strong>${r.title}</strong></small><br>
                <small class="text-muted">${r.type} • ${r.scheme || ''}</small>
            </a>
        </div>
    `).join('');
}

