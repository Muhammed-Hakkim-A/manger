// Main Application Logic
import { auth, db, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut, collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp } from './firebase-config.js';

// ===================================
// STATE MANAGEMENT
// ===================================
const appState = {
    currentUser: null,
    currentView: 'overview',
    projects: [],
    team: [],
    materials: [],
    tools: []
};

// ===================================
// DOM ELEMENTS
// ===================================
const elements = {
    loadingScreen: document.getElementById('loading-screen'),
    loginScreen: document.getElementById('login-screen'),
    dashboardScreen: document.getElementById('dashboard-screen'),
    loginForm: document.getElementById('login-form'),
    signupToggle: document.getElementById('signup-toggle'),
    logoutBtn: document.getElementById('logout-btn'),
    errorMessage: document.getElementById('error-message'),
    viewTitle: document.getElementById('view-title'),
    viewSubtitle: document.getElementById('view-subtitle'),
    userName: document.getElementById('user-name'),
    userRole: document.getElementById('user-role'),
    userInitials: document.getElementById('user-initials')
};

// ===================================
// INITIALIZATION
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Hide loading screen after a short delay
    setTimeout(() => {
        elements.loadingScreen.classList.add('hidden');
    }, 1000);

    // Setup event listeners
    setupEventListeners();

    // Check authentication state
    onAuthStateChanged(auth, (user) => {
        if (user) {
            appState.currentUser = user;
            showDashboard();
            loadDashboardData();
        } else {
            showLogin();
        }
    });
}

// ===================================
// EVENT LISTENERS
// ===================================
function setupEventListeners() {
    // Login form
    elements.loginForm.addEventListener('submit', handleLogin);

    // Signup toggle
    elements.signupToggle.addEventListener('click', handleSignupToggle);

    // Logout button
    elements.logoutBtn.addEventListener('click', handleLogout);

    // Navigation items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.dataset.view;
            switchView(view);
        });
    });

    // Quick action buttons
    document.getElementById('add-project-btn')?.addEventListener('click', () => showAddProjectModal());
    document.getElementById('add-member-btn')?.addEventListener('click', () => showAddMemberModal());
    document.getElementById('add-material-btn')?.addEventListener('click', () => showAddMaterialModal());
    document.getElementById('generate-report-btn')?.addEventListener('click', () => generateReport());

    // View-specific action buttons
    document.getElementById('new-project-btn')?.addEventListener('click', () => showAddProjectModal());
    document.getElementById('new-member-btn')?.addEventListener('click', () => showAddMemberModal());
    document.getElementById('new-material-btn')?.addEventListener('click', () => showAddMaterialModal());
    document.getElementById('new-tool-btn')?.addEventListener('click', () => showAddToolModal());
}

// ===================================
// AUTHENTICATION
// ===================================
let isSignupMode = false;

async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const loginBtn = document.getElementById('login-btn');

    // Disable button and show loading
    loginBtn.disabled = true;
    loginBtn.innerHTML = '<span>Processing...</span>';

    try {
        if (isSignupMode) {
            // Create new account
            await createUserWithEmailAndPassword(auth, email, password);
            showSuccess('Account created successfully!');
        } else {
            // Sign in
            await signInWithEmailAndPassword(auth, email, password);
        }

        hideError();
    } catch (error) {
        console.error('Authentication error:', error);
        showError(getErrorMessage(error.code));
    } finally {
        loginBtn.disabled = false;
        loginBtn.innerHTML = `
            <span>Sign In</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M4 10H16M16 10L12 6M16 10L12 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        `;
    }
}

function handleSignupToggle() {
    isSignupMode = !isSignupMode;
    const loginBtn = document.getElementById('login-btn');
    const signupToggle = elements.signupToggle;

    if (isSignupMode) {
        loginBtn.querySelector('span').textContent = 'Create Account';
        signupToggle.textContent = 'Already have an account? Sign In';
    } else {
        loginBtn.querySelector('span').textContent = 'Sign In';
        signupToggle.textContent = 'Create New Account';
    }

    hideError();
}

async function handleLogout() {
    try {
        await signOut(auth);
        showLogin();
    } catch (error) {
        console.error('Logout error:', error);
        showError('Failed to logout. Please try again.');
    }
}

// ===================================
// SCREEN MANAGEMENT
// ===================================
function showLogin() {
    elements.loginScreen.classList.add('active');
    elements.dashboardScreen.classList.remove('active');
    elements.loginForm.reset();
    hideError();
}

function showDashboard() {
    elements.loginScreen.classList.remove('active');
    elements.dashboardScreen.classList.add('active');

    // Update user info
    if (appState.currentUser) {
        const email = appState.currentUser.email;
        const name = email.split('@')[0];
        const initials = name.substring(0, 2).toUpperCase();

        elements.userName.textContent = name;
        elements.userInitials.textContent = initials;
    }
}

// ===================================
// VIEW MANAGEMENT
// ===================================
function switchView(viewName) {
    appState.currentView = viewName;

    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.view === viewName) {
            item.classList.add('active');
        }
    });

    // Update views
    document.querySelectorAll('.view-content').forEach(view => {
        view.classList.remove('active');
    });

    const activeView = document.getElementById(`${viewName}-view`);
    if (activeView) {
        activeView.classList.add('active');
    }

    // Update header
    updateViewHeader(viewName);

    // Load view-specific data
    loadViewData(viewName);
}

function updateViewHeader(viewName) {
    const headers = {
        overview: {
            title: 'Dashboard Overview',
            subtitle: "Welcome back! Here's what's happening with your projects."
        },
        projects: {
            title: 'Projects',
            subtitle: 'Manage all your construction projects in one place.'
        },
        team: {
            title: 'Team Management',
            subtitle: 'View and manage your construction team members.'
        },
        materials: {
            title: 'Materials Inventory',
            subtitle: 'Track and manage construction materials and supplies.'
        },
        tools: {
            title: 'Tools & Equipment',
            subtitle: 'Monitor all tools and equipment across projects.'
        },
        reports: {
            title: 'Reports & Analytics',
            subtitle: 'Generate detailed reports for your projects.'
        }
    };

    const header = headers[viewName] || headers.overview;
    elements.viewTitle.textContent = header.title;
    elements.viewSubtitle.textContent = header.subtitle;
}

// ===================================
// DATA LOADING
// ===================================
async function loadDashboardData() {
    try {
        await Promise.all([
            loadProjects(),
            loadTeam(),
            loadMaterials(),
            loadTools()
        ]);

        updateStats();
        renderRecentProjects();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

async function loadProjects() {
    try {
        const projectsRef = collection(db, 'projects');
        const q = query(projectsRef, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);

        appState.projects = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Error loading projects:', error);
        // Initialize with sample data if no projects exist
        appState.projects = getSampleProjects();
    }
}

async function loadTeam() {
    try {
        const teamRef = collection(db, 'team');
        const snapshot = await getDocs(teamRef);

        appState.team = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Error loading team:', error);
        appState.team = getSampleTeam();
    }
}

async function loadMaterials() {
    try {
        const materialsRef = collection(db, 'materials');
        const snapshot = await getDocs(materialsRef);

        appState.materials = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Error loading materials:', error);
        appState.materials = getSampleMaterials();
    }
}

async function loadTools() {
    try {
        const toolsRef = collection(db, 'tools');
        const snapshot = await getDocs(toolsRef);

        appState.tools = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Error loading tools:', error);
        appState.tools = getSampleTools();
    }
}

async function loadViewData(viewName) {
    switch (viewName) {
        case 'projects':
            renderProjects();
            break;
        case 'team':
            renderTeam();
            break;
        case 'materials':
            renderMaterials();
            break;
        case 'tools':
            renderTools();
            break;
    }
}

// ===================================
// RENDERING
// ===================================
function updateStats() {
    document.getElementById('active-projects').textContent = appState.projects.length;
    document.getElementById('team-count').textContent = appState.team.length;
    document.getElementById('materials-count').textContent = appState.materials.length;
    document.getElementById('tools-count').textContent = appState.tools.length;
}

function renderRecentProjects() {
    const container = document.getElementById('recent-projects');
    const recentProjects = appState.projects.slice(0, 5);

    if (recentProjects.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--gray-500); padding: 2rem;">No projects yet. Create your first project!</p>';
        return;
    }

    container.innerHTML = recentProjects.map(project => `
        <div class="project-item">
            <div class="project-icon">${project.name.substring(0, 2).toUpperCase()}</div>
            <div class="project-info">
                <div class="project-name">${project.name}</div>
                <div class="project-details">${project.location || 'No location'} • ${project.manager || 'No manager'}</div>
            </div>
            <span class="project-status ${project.status}">${project.status}</span>
        </div>
    `).join('');
}

function renderProjects() {
    const container = document.getElementById('projects-grid');

    if (appState.projects.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--gray-500); padding: 2rem; grid-column: 1/-1;">No projects yet. Click "New Project" to get started!</p>';
        return;
    }

    container.innerHTML = appState.projects.map(project => `
        <div class="grid-card">
            <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                <div class="project-icon">${project.name.substring(0, 2).toUpperCase()}</div>
                <div style="flex: 1;">
                    <h3 style="font-weight: 700; color: var(--gray-900); margin-bottom: 0.25rem;">${project.name}</h3>
                    <p style="font-size: 0.875rem; color: var(--gray-600);">${project.location || 'No location'}</p>
                </div>
            </div>
            <div style="margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span style="font-size: 0.875rem; color: var(--gray-600);">Progress</span>
                    <span style="font-size: 0.875rem; font-weight: 600; color: var(--primary-600);">${project.progress || 0}%</span>
                </div>
                <div style="height: 8px; background: var(--gray-200); border-radius: 999px; overflow: hidden;">
                    <div style="height: 100%; background: linear-gradient(90deg, var(--primary-500), var(--primary-600)); width: ${project.progress || 0}%; transition: width 0.3s;"></div>
                </div>
            </div>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
                <span class="project-status ${project.status}">${project.status}</span>
                <span style="font-size: 0.8125rem; color: var(--gray-500);">Manager: ${project.manager || 'Unassigned'}</span>
            </div>
        </div>
    `).join('');
}

function renderTeam() {
    const container = document.getElementById('team-grid');

    if (appState.team.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--gray-500); padding: 2rem; grid-column: 1/-1;">No team members yet. Click "Add Member" to get started!</p>';
        return;
    }

    container.innerHTML = appState.team.map(member => `
        <div class="grid-card">
            <div style="text-align: center; margin-bottom: 1rem;">
                <div style="width: 80px; height: 80px; margin: 0 auto 1rem; border-radius: 50%; background: linear-gradient(135deg, var(--primary-500), var(--primary-700)); display: flex; align-items: center; justify-content: center; color: white; font-size: 1.5rem; font-weight: 700;">
                    ${member.name.substring(0, 2).toUpperCase()}
                </div>
                <h3 style="font-weight: 700; color: var(--gray-900); margin-bottom: 0.25rem;">${member.name}</h3>
                <p style="font-size: 0.875rem; color: var(--gray-600); margin-bottom: 0.5rem;">${member.role}</p>
                <p style="font-size: 0.8125rem; color: var(--gray-500);">${member.email}</p>
            </div>
            <div style="padding-top: 1rem; border-top: 1px solid var(--gray-200);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span style="font-size: 0.875rem; color: var(--gray-600);">Phone:</span>
                    <span style="font-size: 0.875rem; font-weight: 500;">${member.phone || 'N/A'}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span style="font-size: 0.875rem; color: var(--gray-600);">Status:</span>
                    <span style="font-size: 0.875rem; font-weight: 600; color: var(--green-600);">${member.status || 'Active'}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function renderMaterials() {
    const container = document.getElementById('materials-grid');

    if (appState.materials.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--gray-500); padding: 2rem; grid-column: 1/-1;">No materials yet. Click "Add Material" to get started!</p>';
        return;
    }

    container.innerHTML = appState.materials.map(material => `
        <div class="grid-card">
            <h3 style="font-weight: 700; color: var(--gray-900); margin-bottom: 0.5rem;">${material.name}</h3>
            <p style="font-size: 0.875rem; color: var(--gray-600); margin-bottom: 1rem;">${material.category || 'General'}</p>
            <div style="margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span style="font-size: 0.875rem; color: var(--gray-600);">Quantity:</span>
                    <span style="font-size: 0.875rem; font-weight: 600;">${material.quantity} ${material.unit || 'units'}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span style="font-size: 0.875rem; color: var(--gray-600);">Unit Price:</span>
                    <span style="font-size: 0.875rem; font-weight: 600;">₹${material.price || 0}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span style="font-size: 0.875rem; color: var(--gray-600);">Total Value:</span>
                    <span style="font-size: 0.875rem; font-weight: 700; color: var(--primary-600);">₹${(material.quantity * (material.price || 0)).toLocaleString()}</span>
                </div>
            </div>
            <div style="padding-top: 1rem; border-top: 1px solid var(--gray-200);">
                <span style="font-size: 0.8125rem; color: var(--gray-500);">Supplier: ${material.supplier || 'N/A'}</span>
            </div>
        </div>
    `).join('');
}

function renderTools() {
    const container = document.getElementById('tools-grid');

    if (appState.tools.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--gray-500); padding: 2rem; grid-column: 1/-1;">No tools yet. Click "Add Tool" to get started!</p>';
        return;
    }

    container.innerHTML = appState.tools.map(tool => `
        <div class="grid-card">
            <h3 style="font-weight: 700; color: var(--gray-900); margin-bottom: 0.5rem;">${tool.name}</h3>
            <p style="font-size: 0.875rem; color: var(--gray-600); margin-bottom: 1rem;">${tool.category || 'General Equipment'}</p>
            <div style="margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span style="font-size: 0.875rem; color: var(--gray-600);">Status:</span>
                    <span style="font-size: 0.875rem; font-weight: 600; color: ${tool.status === 'available' ? 'var(--green-600)' : 'var(--orange-600)'};">${tool.status || 'Available'}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span style="font-size: 0.875rem; color: var(--gray-600);">Condition:</span>
                    <span style="font-size: 0.875rem; font-weight: 600;">${tool.condition || 'Good'}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span style="font-size: 0.875rem; color: var(--gray-600);">Location:</span>
                    <span style="font-size: 0.875rem; font-weight: 600;">${tool.location || 'Warehouse'}</span>
                </div>
            </div>
            <div style="padding-top: 1rem; border-top: 1px solid var(--gray-200);">
                <span style="font-size: 0.8125rem; color: var(--gray-500);">Last Maintenance: ${tool.lastMaintenance || 'N/A'}</span>
            </div>
        </div>
    `).join('');
}

// ===================================
// MODALS & ACTIONS
// ===================================
function showAddProjectModal() {
    alert('Add Project Modal - Coming Soon!\n\nThis feature will allow you to:\n• Create new construction projects\n• Set project details and timeline\n• Assign team members\n• Set budget and milestones');
}

function showAddMemberModal() {
    alert('Add Team Member Modal - Coming Soon!\n\nThis feature will allow you to:\n• Add new team members\n• Assign roles and permissions\n• Set contact information\n• Manage team assignments');
}

function showAddMaterialModal() {
    alert('Add Material Modal - Coming Soon!\n\nThis feature will allow you to:\n• Add materials to inventory\n• Track quantities and prices\n• Set supplier information\n• Monitor stock levels');
}

function showAddToolModal() {
    alert('Add Tool Modal - Coming Soon!\n\nThis feature will allow you to:\n• Register new tools\n• Track tool location and status\n• Schedule maintenance\n• Monitor tool usage');
}

function generateReport() {
    alert('Generate Report - Coming Soon!\n\nThis feature will allow you to:\n• Generate comprehensive reports\n• Export data in multiple formats\n• Analyze project performance\n• Track financial metrics');
}

// ===================================
// SAMPLE DATA
// ===================================
function getSampleProjects() {
    return [
        {
            id: '1',
            name: 'Residential Complex A',
            location: 'Mumbai, Maharashtra',
            manager: 'Rajesh Kumar',
            status: 'active',
            progress: 65
        },
        {
            id: '2',
            name: 'Commercial Plaza',
            location: 'Delhi NCR',
            manager: 'Priya Sharma',
            status: 'active',
            progress: 40
        },
        {
            id: '3',
            name: 'Highway Bridge Project',
            location: 'Pune, Maharashtra',
            manager: 'Amit Patel',
            status: 'pending',
            progress: 15
        }
    ];
}

function getSampleTeam() {
    return [
        {
            id: '1',
            name: 'Rajesh Kumar',
            role: 'Project Manager',
            email: 'rajesh@bkconstruction.com',
            phone: '+91 98765 43210',
            status: 'Active'
        },
        {
            id: '2',
            name: 'Priya Sharma',
            role: 'Site Engineer',
            email: 'priya@bkconstruction.com',
            phone: '+91 98765 43211',
            status: 'Active'
        },
        {
            id: '3',
            name: 'Amit Patel',
            role: 'Supervisor',
            email: 'amit@bkconstruction.com',
            phone: '+91 98765 43212',
            status: 'Active'
        }
    ];
}

function getSampleMaterials() {
    return [
        {
            id: '1',
            name: 'Cement',
            category: 'Building Materials',
            quantity: 500,
            unit: 'bags',
            price: 350,
            supplier: 'ABC Suppliers'
        },
        {
            id: '2',
            name: 'Steel Rods',
            category: 'Structural',
            quantity: 1000,
            unit: 'kg',
            price: 55,
            supplier: 'Steel India'
        },
        {
            id: '3',
            name: 'Bricks',
            category: 'Building Materials',
            quantity: 10000,
            unit: 'pieces',
            price: 8,
            supplier: 'Local Brick Works'
        }
    ];
}

function getSampleTools() {
    return [
        {
            id: '1',
            name: 'Concrete Mixer',
            category: 'Heavy Equipment',
            status: 'available',
            condition: 'Good',
            location: 'Site A',
            lastMaintenance: '15 Jan 2026'
        },
        {
            id: '2',
            name: 'Excavator',
            category: 'Heavy Equipment',
            status: 'in-use',
            condition: 'Excellent',
            location: 'Site B',
            lastMaintenance: '10 Jan 2026'
        },
        {
            id: '3',
            name: 'Power Drill Set',
            category: 'Hand Tools',
            status: 'available',
            condition: 'Good',
            location: 'Warehouse',
            lastMaintenance: '20 Jan 2026'
        }
    ];
}

// ===================================
// UTILITY FUNCTIONS
// ===================================
function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorMessage.classList.add('show');
}

function hideError() {
    elements.errorMessage.classList.remove('show');
}

function showSuccess(message) {
    // You can implement a success notification here
    console.log('Success:', message);
}

function getErrorMessage(errorCode) {
    const errorMessages = {
        'auth/email-already-in-use': 'This email is already registered. Please sign in instead.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/operation-not-allowed': 'Email/password accounts are not enabled. Please contact support.',
        'auth/weak-password': 'Password should be at least 6 characters long.',
        'auth/user-disabled': 'This account has been disabled. Please contact support.',
        'auth/user-not-found': 'No account found with this email. Please sign up first.',
        'auth/wrong-password': 'Incorrect password. Please try again.',
        'auth/invalid-credential': 'Invalid email or password. Please try again.',
        'auth/too-many-requests': 'Too many failed attempts. Please try again later.'
    };

    return errorMessages[errorCode] || 'An error occurred. Please try again.';
}
