// Mock data for scholarships and applications
let scholarships = JSON.parse(localStorage.getItem('scholarships')) || [
    {
        id: 1,
        name: 'Merit-cum-Means Scholarship',
        provider: 'Government',
        amount: 50000,
        deadline: '2024-12-31',
        eligibility: 'Minimum 80% in 10th and 12th, Family income < 5L'
    },
    {
        id: 2,
        name: 'National Means-cum-Merit Scholarship',
        provider: 'Central Government',
        amount: 12000,
        deadline: '2024-11-30',
        eligibility: 'Class 8th passed, Family income < 1.5L'
    }
];

let applications = JSON.parse(localStorage.getItem('applications')) || [];

// Initialize dashboard - FIXED VERSION
document.addEventListener('DOMContentLoaded', () => {
    const currentUser = JSON.parse(localStorage.getItem('current_user'));
    
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
    
    console.log('Current user in dashboard:', currentUser);
    
    // Update UI based on user role
    document.getElementById('user-welcome').textContent = `Welcome, ${currentUser.name}!`;
    
    // Hide both dashboards first
    document.getElementById('student-dashboard').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'none';
    
    // Show the correct dashboard based on role
    if (currentUser.role === 'student') {
        console.log('Showing student dashboard');
        document.getElementById('student-dashboard').style.display = 'block';
        loadStudentApplications();
    } else if (currentUser.role === 'admin') {
        console.log('Showing admin dashboard');
        document.getElementById('admin-dashboard').style.display = 'block';
        loadAdminApplications();
    } else {
        console.error('Unknown user role:', currentUser.role);
        window.location.href = 'index.html';
    }
    
    setupEventListeners();
});

function showStudentDashboard() {
    document.getElementById('student-dashboard').style.display = 'block';
    loadStudentApplications();
}

function showAdminDashboard() {
    document.getElementById('admin-dashboard').style.display = 'block';
    loadAdminApplications();
}

function setupEventListeners() {
    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('current_user');
        window.location.href = 'index.html';
    });
    
    // Student specific events
    const newAppBtn = document.getElementById('new-application-btn');
    const cancelAppBtn = document.getElementById('cancel-application');
    const applicationForm = document.getElementById('scholarship-application-form');
    
    if (newAppBtn) {
        newAppBtn.addEventListener('click', () => {
            document.getElementById('application-form-section').style.display = 'block';
        });
    }
    
    if (cancelAppBtn) {
        cancelAppBtn.addEventListener('click', () => {
            document.getElementById('application-form-section').style.display = 'none';
            applicationForm.reset();
        });
    }
    
    if (applicationForm) {
        applicationForm.addEventListener('submit', handleApplicationSubmit);
    }
    
    // Admin specific events
    const statusFilter = document.getElementById('status-filter');
    const adminSearch = document.getElementById('admin-search');
    
    if (statusFilter) {
        statusFilter.addEventListener('change', loadAdminApplications);
    }
    
    if (adminSearch) {
        adminSearch.addEventListener('input', loadAdminApplications);
    }
    
    // Modal close
    document.querySelector('.close-modal').addEventListener('click', () => {
        const modal = document.getElementById('application-modal');
        modal.classList.remove('show');
        modal.style.display = 'none';
    });
    
    // Close modal when clicking outside
    document.getElementById('application-modal').addEventListener('click', (e) => {
        if (e.target.id === 'application-modal') {
            const modal = document.getElementById('application-modal');
            modal.classList.remove('show');
            modal.style.display = 'none';
        }
    });
}

function handleApplicationSubmit(e) {
    e.preventDefault();
    
    const currentUser = JSON.parse(localStorage.getItem('current_user'));
    const formData = new FormData(e.target);
    
    // Create application object (in real app, files would be uploaded to server)
    const application = {
        id: applications.length + 1,
        studentId: currentUser.id,
        studentName: currentUser.name,
        studentEmail: currentUser.email,
        studentPhone: currentUser.phone,
        scholarshipId: document.getElementById('scholarship-name').value,
        scholarshipName: document.getElementById('scholarship-name').selectedOptions[0].text,
        tenthPercentage: parseFloat(document.getElementById('tenth-percentage').value),
        interPercentage: parseFloat(document.getElementById('inter-percentage').value),
        currentCourse: document.getElementById('current-course').value,
        familyIncome: parseInt(document.getElementById('family-income').value),
        documents: {
            tenthMarksheet: document.getElementById('tenth-marksheet').files[0]?.name || 'uploaded',
            interMarksheet: document.getElementById('inter-marksheet').files[0]?.name || 'uploaded',
            incomeCertificate: document.getElementById('income-certificate').files[0]?.name || 'uploaded',
            aadhaarCard: document.getElementById('aadhaar-card').files[0]?.name || 'uploaded'
        },
        status: 'pending',
        appliedDate: new Date().toISOString().split('T')[0],
        adminComments: ''
    };
    
    applications.push(application);
    localStorage.setItem('applications', JSON.stringify(applications));
    
    // Reset form and hide
    e.target.reset();
    document.getElementById('application-form-section').style.display = 'none';
    
    // Reload applications list
    loadStudentApplications();
    
    alert('Application submitted successfully!');
}

function loadStudentApplications() {
    const currentUser = JSON.parse(localStorage.getItem('current_user'));
    const studentApplications = applications.filter(app => app.studentId === currentUser.id);
    const container = document.getElementById('applications-list');
    
    container.innerHTML = '';
    
    if (studentApplications.length === 0) {
        container.innerHTML = '<p>No applications found.</p>';
        return;
    }
    
    studentApplications.forEach(app => {
        const appElement = createApplicationCard(app, true);
        container.appendChild(appElement);
    });
}

function loadAdminApplications() {
    const statusFilter = document.getElementById('status-filter')?.value || 'all';
    const searchTerm = document.getElementById('admin-search')?.value.toLowerCase() || '';
    
    let filteredApplications = applications;
    
    if (statusFilter !== 'all') {
        filteredApplications = filteredApplications.filter(app => app.status === statusFilter);
    }
    
    if (searchTerm) {
        filteredApplications = filteredApplications.filter(app => 
            app.studentName.toLowerCase().includes(searchTerm)
        );
    }
    
    const container = document.getElementById('admin-applications-list');
    container.innerHTML = '';
    
    if (filteredApplications.length === 0) {
        container.innerHTML = '<p>No applications found.</p>';
        return;
    }
    
    filteredApplications.forEach(app => {
        const appElement = createApplicationCard(app, false);
        container.appendChild(appElement);
    });
}

function createApplicationCard(application, isStudent) {
    const card = document.createElement('div');
    card.className = 'application-card';
    
    const statusClass = `status-${application.status}`;
    
    card.innerHTML = `
        <div class="application-header">
            <h4>${application.scholarshipName}</h4>
            <span class="application-status ${statusClass}">${application.status.toUpperCase()}</span>
        </div>
        
        <div class="application-details">
            <div class="detail-item">
                <span class="detail-label">Student Name</span>
                <span class="detail-value">${application.studentName}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">10th Percentage</span>
                <span class="detail-value">${application.tenthPercentage}%</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Inter Percentage</span>
                <span class="detail-value">${application.interPercentage}%</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Family Income</span>
                <span class="detail-value">₹${application.familyIncome.toLocaleString()}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Applied Date</span>
                <span class="detail-value">${application.appliedDate}</span>
            </div>
        </div>
        
        <div class="application-actions">
            <button class="btn-primary view-details" data-app-id="${application.id}">
                View Details
            </button>
            ${!isStudent ? `
                <button class="btn-primary verify-app" data-app-id="${application.id}" 
                    ${application.status !== 'pending' ? 'disabled' : ''}>
                    Verify Documents
                </button>
            ` : ''}
        </div>
    `;
    
    // Add event listeners
    card.querySelector('.view-details').addEventListener('click', () => {
        showApplicationDetails(application);
    });
    
    if (!isStudent) {
        const verifyBtn = card.querySelector('.verify-app');
        if (verifyBtn && application.status === 'pending') {
            verifyBtn.addEventListener('click', () => {
                verifyApplication(application.id);
            });
        }
    }
    
    return card;
}

function showApplicationDetails(application) {
    const modal = document.getElementById('application-modal');
    const modalBody = document.getElementById('modal-body');
    
    modalBody.innerHTML = `
        <h3 style="font-size: 1.5rem; margin-bottom: 1.5rem; color: #1e293b;">Application Details - ${application.scholarshipName}</h3>
        
        <div class="application-details-grid">
            <div class="detail-section">
                <h4>Student Information</h4>
                <p><strong>Name:</strong> ${application.studentName}</p>
                <p><strong>Email:</strong> ${application.studentEmail}</p>
                <p><strong>Phone:</strong> ${application.studentPhone || 'Not provided'}</p>
            </div>
            
            <div class="detail-section">
                <h4>Academic Details</h4>
                <p><strong>10th Percentage:</strong> ${application.tenthPercentage}%</p>
                <p><strong>Intermediate Percentage:</strong> ${application.interPercentage}%</p>
                <p><strong>Current Course:</strong> ${application.currentCourse}</p>
            </div>
            
            <div class="detail-section">
                <h4>Financial Details</h4>
                <p><strong>Annual Family Income:</strong> ₹${application.familyIncome.toLocaleString()}</p>
            </div>
            
            <div class="detail-section">
                <h4>Uploaded Documents</h4>
                <div class="document-previews">
                    <div class="document-item">
                        <span class="document-name">10th Marksheet</span>
                        <button class="view-document-btn" onclick="viewDocument('${application.documents.tenthMarksheet}')">View Document</button>
                    </div>
                    <div class="document-item">
                        <span class="document-name">Intermediate Marksheet</span>
                        <button class="view-document-btn" onclick="viewDocument('${application.documents.interMarksheet}')">View Document</button>
                    </div>
                    <div class="document-item">
                        <span class="document-name">Income Certificate</span>
                        <button class="view-document-btn" onclick="viewDocument('${application.documents.incomeCertificate}')">View Document</button>
                    </div>
                    <div class="document-item">
                        <span class="document-name">Aadhaar Card</span>
                        <button class="view-document-btn" onclick="viewDocument('${application.documents.aadhaarCard}')">View Document</button>
                    </div>
                </div>
            </div>
            
            ${application.adminComments ? `
                <div class="detail-section">
                    <h4>Admin Comments</h4>
                    <p style="background: #fef3c7; padding: 1rem; border-radius: 6px; border-left: 4px solid #f59e0b;">${application.adminComments}</p>
                </div>
            ` : ''}
        </div>
        
        ${currentUser.role === 'admin' && application.status === 'pending' ? `
            <div class="admin-actions">
                <button class="btn-primary approve-btn" data-app-id="${application.id}">Approve Application</button>
                <button class="btn-secondary reject-btn" data-app-id="${application.id}">Reject Application</button>
            </div>
        ` : ''}
    `;
    
    // Show modal with proper class
    modal.classList.add('show');
    modal.style.display = 'flex';
    
    // Add event listeners for admin actions
    if (currentUser.role === 'admin' && application.status === 'pending') {
        modalBody.querySelector('.approve-btn').addEventListener('click', () => {
            updateApplicationStatus(application.id, 'approved', 'Application approved successfully.');
        });
        
        modalBody.querySelector('.reject-btn').addEventListener('click', () => {
            const comments = prompt('Please provide reason for rejection:');
            if (comments !== null) {
                updateApplicationStatus(application.id, 'rejected', comments);
            }
        });
    }
}

// Add document viewing function
function viewDocument(documentName) {
    alert(`In a real application, this would open: ${documentName}\n\nFor now, this would display the actual uploaded document.`);
}

function verifyApplication(applicationId) {
    // In a real application, this would involve actually viewing the uploaded documents
    alert('Document verification interface would open here. For demo, proceeding to decision.');
    showApplicationDetails(applications.find(app => app.id === applicationId));
}

function updateApplicationStatus(applicationId, status, comments = '') {
    const applicationIndex = applications.findIndex(app => app.id === applicationId);
    
    if (applicationIndex !== -1) {
        applications[applicationIndex].status = status;
        applications[applicationIndex].adminComments = comments;
        
        localStorage.setItem('applications', JSON.stringify(applications));
        
        // Close modal and reload
        document.getElementById('application-modal').style.display = 'none';
        document.getElementById('application-modal').classList.remove('show');
        
        if (currentUser.role === 'admin') {
            loadAdminApplications();
        } else {
            loadStudentApplications();
        }
        
        alert(`Application ${status} successfully!`);
    }
}

// Make currentUser global for access in functions
let currentUser = JSON.parse(localStorage.getItem('current_user'));