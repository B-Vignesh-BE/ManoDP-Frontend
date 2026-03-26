// ---------- MOCK DATA ----------
let users = [
    { id: 1, name: "Dr. Smith", email: "doctor@example.com", password: "doc123", role: "doctor" },
    { id: 2, name: "John Doe", email: "patient@example.com", password: "pat123", role: "patient" },
    { id: 3, name: "Pharma One", email: "pharma@example.com", password: "phar123", role: "pharmacist" },
    { id: 4, name: "Admin User", email: "admin@example.com", password: "admin123", role: "admin" }
];
let prescriptions = [
    { id: 1, patientId: 2, patientName: "John Doe", medicine: "Paracetamol 500mg", dosage: "1 tablet every 6h", instructions: "Take after food", status: "pending", doctorId: 1, doctorName: "Dr. Smith" },
    { id: 2, patientId: 2, patientName: "John Doe", medicine: "Amoxicillin 250mg", dosage: "1 capsule twice daily", instructions: "Complete course", status: "dispensed", doctorId: 1, doctorName: "Dr. Smith" }
];
let healthRecords = [
    { id: 1, patientId: 2, title: "Blood Test", date: "2025-01-15", details: "Normal results" }
];
let reminders = [
    { id: 1, patientId: 2, medicine: "Paracetamol", time: "08:00 AM", days: "Daily" }
];
let pillboxConnected = false;

let currentUser = null;

// DOM elements
const authContainer = document.getElementById('auth-container');
const app = document.getElementById('app');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showRegisterLink = document.getElementById('show-register');
const showLoginLink = document.getElementById('show-login');
const registerBox = document.getElementById('register-box');
const sidebarDiv = document.getElementById('sidebar');
const mainContentDiv = document.getElementById('main-content');

// ---------- Helper Functions ----------
function addRecentActivity(message) {
    // To be implemented per role; we can store in a global log
    console.log(`[Activity] ${new Date().toLocaleTimeString()} - ${message}`);
}

function saveToLocalStorage() {
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('prescriptions', JSON.stringify(prescriptions));
    localStorage.setItem('healthRecords', JSON.stringify(healthRecords));
    localStorage.setItem('reminders', JSON.stringify(reminders));
}

function loadFromLocalStorage() {
    const storedUsers = localStorage.getItem('users');
    if (storedUsers) users = JSON.parse(storedUsers);
    const storedPrescriptions = localStorage.getItem('prescriptions');
    if (storedPrescriptions) prescriptions = JSON.parse(storedPrescriptions);
    const storedHealthRecords = localStorage.getItem('healthRecords');
    if (storedHealthRecords) healthRecords = JSON.parse(storedHealthRecords);
    const storedReminders = localStorage.getItem('reminders');
    if (storedReminders) reminders = JSON.parse(storedReminders);
}
loadFromLocalStorage();

// ---------- UI Rendering Based on Role ----------
function renderSidebar() {
    let menuItems = [];
    switch(currentUser.role) {
        case 'patient':
            menuItems = [
                { id: 'dashboard', icon: 'tachometer-alt', label: 'Dashboard' },
                { id: 'scanner', icon: 'camera', label: 'AI Medicine Scanner' },
                { id: 'prescriptions', icon: 'prescription-bottle', label: 'My Prescriptions' },
                { id: 'interactions', icon: 'exclamation-triangle', label: 'Drug Interactions' },
                { id: 'pharmacy', icon: 'map-marker-alt', label: 'Pharmacy Locator' },
                { id: 'pillbox', icon: 'clock', label: 'IoT Pillbox' },
                { id: 'health', icon: 'notes-medical', label: 'Health Records' }
            ];
            break;
        case 'doctor':
            menuItems = [
                { id: 'dashboard', icon: 'tachometer-alt', label: 'Dashboard' },
                { id: 'patients', icon: 'users', label: 'My Patients' },
                { id: 'prescribe', icon: 'prescription', label: 'Write Prescription' },
                { id: 'appointments', icon: 'calendar-alt', label: 'Appointments' }
            ];
            break;
        case 'pharmacist':
            menuItems = [
                { id: 'dashboard', icon: 'tachometer-alt', label: 'Dashboard' },
                { id: 'pending-prescriptions', icon: 'prescription-bottle', label: 'Pending Prescriptions' },
                { id: 'dispensed', icon: 'check-circle', label: 'Dispensed History' }
            ];
            break;
        case 'admin':
            menuItems = [
                { id: 'dashboard', icon: 'tachometer-alt', label: 'Dashboard' },
                { id: 'users', icon: 'users', label: 'Manage Users' },
                { id: 'system-logs', icon: 'history', label: 'System Logs' }
            ];
            break;
    }
    // Add logout at the end
    menuItems.push({ id: 'logout', icon: 'sign-out-alt', label: 'Logout' });
    
    let html = `<h2><i class="fas fa-robot"></i> ManoDP</h2><ul>`;
    menuItems.forEach(item => {
        html += `<li data-tab="${item.id}"><i class="fas fa-${item.icon}"></i> <span>${item.label}</span></li>`;
    });
    html += `</ul>`;
    sidebarDiv.innerHTML = html;
    
    // Attach event listeners
    document.querySelectorAll('.sidebar ul li').forEach(li => {
        li.addEventListener('click', () => {
            const tabId = li.getAttribute('data-tab');
            if (tabId === 'logout') {
                logout();
            } else {
                loadTab(tabId);
            }
        });
    });
}

function loadTab(tabId) {
    // Remove active class from all sidebar items
    document.querySelectorAll('.sidebar ul li').forEach(li => li.classList.remove('active'));
    document.querySelector(`.sidebar ul li[data-tab="${tabId}"]`).classList.add('active');
    
    switch(currentUser.role) {
        case 'patient':
            loadPatientTab(tabId);
            break;
        case 'doctor':
            loadDoctorTab(tabId);
            break;
        case 'pharmacist':
            loadPharmacistTab(tabId);
            break;
        case 'admin':
            loadAdminTab(tabId);
            break;
    }
}

// ---------- Patient Views ----------
function loadPatientTab(tabId) {
    switch(tabId) {
        case 'dashboard':
            renderPatientDashboard();
            break;
        case 'scanner':
            renderMedicineScanner();
            break;
        case 'prescriptions':
            renderPatientPrescriptions();
            break;
        case 'interactions':
            renderDrugInteractions();
            break;
        case 'pharmacy':
            renderPharmacyLocator();
            break;
        case 'pillbox':
            renderPillbox();
            break;
        case 'health':
            renderHealthRecords();
            break;
        default:
            mainContentDiv.innerHTML = '<p>Content not found.</p>';
    }
}

function renderPatientDashboard() {
    const patientPrescriptions = prescriptions.filter(p => p.patientId === currentUser.id);
    const patientReminders = reminders.filter(r => r.patientId === currentUser.id);
    const interactionsCount = Math.floor(Math.random() * 3);
    mainContentDiv.innerHTML = `
        <h1>Welcome, ${currentUser.name}!</h1>
        <div class="dashboard-cards">
            <div class="card">
                <i class="fas fa-pills"></i>
                <h3>Today's Reminders</h3>
                <p>${patientReminders.length}</p>
                <button id="view-reminders">View Details</button>
            </div>
            <div class="card">
                <i class="fas fa-prescription"></i>
                <h3>Active Prescriptions</h3>
                <p>${patientPrescriptions.filter(p => p.status === 'pending').length}</p>
                <button id="view-prescriptions">View All</button>
            </div>
            <div class="card">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Drug Interaction Alerts</h3>
                <p>${interactionsCount}</p>
                <button id="check-interactions">Check Now</button>
            </div>
            <div class="card">
                <i class="fas fa-microchip"></i>
                <h3>IoT Pillbox Status</h3>
                <p id="pillbox-status">${pillboxConnected ? 'Connected' : 'Disconnected'}</p>
                <button id="connect-pillbox">${pillboxConnected ? 'Disconnect' : 'Connect'}</button>
            </div>
        </div>
        <div class="recent-activities">
            <h3>Recent Activities</h3>
            <ul id="recent-list"></ul>
        </div>
    `;
    document.getElementById('view-reminders')?.addEventListener('click', () => loadTab('pillbox'));
    document.getElementById('view-prescriptions')?.addEventListener('click', () => loadTab('prescriptions'));
    document.getElementById('check-interactions')?.addEventListener('click', () => loadTab('interactions'));
    document.getElementById('connect-pillbox')?.addEventListener('click', () => {
        pillboxConnected = !pillboxConnected;
        renderPatientDashboard();
        addRecentActivity(`Pillbox ${pillboxConnected ? 'connected' : 'disconnected'}`);
    });
    // recent activities placeholder
    const recentList = document.getElementById('recent-list');
    recentList.innerHTML = '<li>Logged in</li>';
}

function renderMedicineScanner() {
    mainContentDiv.innerHTML = `
        <h1><i class="fas fa-camera"></i> AI Medicine Scanner</h1>
        <div class="scanner-container">
            <input type="file" id="medicine-image" accept="image/*">
            <button id="scan-medicine-btn">Identify Medicine</button>
            <div id="scan-result" class="result-box"></div>
        </div>
    `;
    document.getElementById('scan-medicine-btn').addEventListener('click', () => {
        const file = document.getElementById('medicine-image').files[0];
        const resultDiv = document.getElementById('scan-result');
        if (!file) {
            resultDiv.innerHTML = '<p>Please select an image first.</p>';
            return;
        }
        resultDiv.innerHTML = '<p>Scanning...</p>';
        setTimeout(() => {
            const mockMeds = ['Paracetamol 500mg', 'Amoxicillin 250mg', 'Ibuprofen 200mg'];
            const identified = mockMeds[Math.floor(Math.random() * mockMeds.length)];
            resultDiv.innerHTML = `
                <strong>Identified:</strong> ${identified}<br>
                <strong>Uses:</strong> Pain relief / Antibiotic / Anti-inflammatory<br>
                <strong>Dosage:</strong> As prescribed<br>
                <strong>Side Effects:</strong> Nausea, dizziness
            `;
            addRecentActivity(`Scanned medicine: ${identified}`);
        }, 1500);
    });
}

function renderPatientPrescriptions() {
    const myPrescriptions = prescriptions.filter(p => p.patientId === currentUser.id);
    let html = `<h1>My Prescriptions</h1><div class="list-container">`;
    if (myPrescriptions.length === 0) html += '<p>No prescriptions found.</p>';
    else {
        myPrescriptions.forEach(p => {
            html += `
                <div class="list-item">
                    <div>
                        <strong>${p.medicine}</strong><br>
                        Dosage: ${p.dosage}<br>
                        Instructions: ${p.instructions}<br>
                        Prescribed by: ${p.doctorName}<br>
                        Status: <span class="status-${p.status}">${p.status}</span>
                    </div>
                </div>
            `;
        });
    }
    html += `</div>`;
    mainContentDiv.innerHTML = html;
}

function renderDrugInteractions() {
    const myMeds = prescriptions.filter(p => p.patientId === currentUser.id).map(p => p.medicine);
    let html = `<h1>Drug Interaction Checker</h1><p>Select medicines to check for harmful interactions:</p><div id="interaction-medicines-list" class="checkbox-group"></div><button id="check-interaction-btn">Check Interactions</button><div id="interaction-result" class="result-box"></div>`;
    mainContentDiv.innerHTML = html;
    const container = document.getElementById('interaction-medicines-list');
    myMeds.forEach(med => {
        container.innerHTML += `<label><input type="checkbox" value="${med}"> ${med}</label>`;
    });
    document.getElementById('check-interaction-btn').addEventListener('click', () => {
        const selected = Array.from(document.querySelectorAll('#interaction-medicines-list input:checked')).map(cb => cb.value);
        const resultDiv = document.getElementById('interaction-result');
        if (selected.length < 2) {
            resultDiv.innerHTML = '<p>Select at least two medicines.</p>';
            return;
        }
        // Mock interaction
        const hasInteraction = selected.includes('Amoxicillin 250mg') && selected.includes('Paracetamol 500mg');
        resultDiv.innerHTML = hasInteraction ? '<p><strong>Warning:</strong> Potential interaction detected. Consult your doctor.</p>' : '<p>No known interactions.</p>';
        addRecentActivity('Checked drug interactions');
    });
}

function renderPharmacyLocator() {
    mainContentDiv.innerHTML = `
        <h1>Nearby Pharmacies & Hospitals</h1>
        <div id="map" style="height: 400px; width: 100%; margin-bottom: 20px;"></div>
        <div id="places-list" class="list-container"></div>
    `;
    // Reinitialize map if Google Maps loaded
    if (typeof google !== 'undefined' && window.initMap) {
        initMap();
    } else {
        window.initMap = function() {
            const defaultLocation = { lat: 13.0827, lng: 80.2707 };
            const map = new google.maps.Map(document.getElementById('map'), { center: defaultLocation, zoom: 14 });
            const request = { location: defaultLocation, radius: 2000, type: ['pharmacy'] };
            const service = new google.maps.places.PlacesService(map);
            service.nearbySearch(request, (results, status) => {
                const placesList = document.getElementById('places-list');
                placesList.innerHTML = '';
                if (status === google.maps.places.PlacesServiceStatus.OK) {
                    results.forEach(place => {
                        new google.maps.Marker({ position: place.geometry.location, map: map, title: place.name });
                        placesList.innerHTML += `<div class="list-item"><strong>${place.name}</strong><br>${place.vicinity}</div>`;
                    });
                } else {
                    placesList.innerHTML = '<p>No pharmacies found.</p>';
                }
            });
        };
        if (typeof google !== 'undefined') initMap();
    }
}

function renderPillbox() {
    const patientReminders = reminders.filter(r => r.patientId === currentUser.id);
    let html = `
        <h1>IoT Smart Pillbox</h1>
        <div class="pillbox-status">
            <p>Connection Status: <span id="pillbox-connection">${pillboxConnected ? 'Connected' : 'Not Connected'}</span></p>
            <button id="pair-pillbox">${pillboxConnected ? 'Disconnect' : 'Pair Device'}</button>
        </div>
        <div class="reminder-schedule">
            <h3>Set Reminders</h3>
            <div id="reminder-list"></div>
            <button id="add-reminder-btn">+ Add Reminder</button>
        </div>
    `;
    mainContentDiv.innerHTML = html;
    document.getElementById('pair-pillbox').addEventListener('click', () => {
        pillboxConnected = !pillboxConnected;
        renderPillbox();
        addRecentActivity(`Pillbox ${pillboxConnected ? 'connected' : 'disconnected'}`);
    });
    document.getElementById('add-reminder-btn').addEventListener('click', () => {
        const medicine = prompt('Medicine name:');
        if (!medicine) return;
        const time = prompt('Time (e.g., 08:00 AM):');
        if (!time) return;
        const days = prompt('Days (e.g., Daily, Mon/Wed/Fri):');
        const newId = reminders.length ? Math.max(...reminders.map(r => r.id)) + 1 : 1;
        reminders.push({ id: newId, patientId: currentUser.id, medicine, time, days });
        saveToLocalStorage();
        renderPillbox();
        addRecentActivity(`Added reminder for ${medicine} at ${time}`);
    });
    const reminderListDiv = document.getElementById('reminder-list');
    if (patientReminders.length === 0) reminderListDiv.innerHTML = '<p>No reminders set.</p>';
    else {
        patientReminders.forEach(rem => {
            const div = document.createElement('div');
            div.className = 'list-item';
            div.innerHTML = `
                <div>
                    <strong>${rem.medicine}</strong> at ${rem.time}<br>
                    ${rem.days}
                </div>
                <button class="delete-reminder" data-id="${rem.id}">Delete</button>
            `;
            reminderListDiv.appendChild(div);
        });
        document.querySelectorAll('.delete-reminder').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.getAttribute('data-id'));
                const index = reminders.findIndex(r => r.id === id);
                if (index !== -1) reminders.splice(index, 1);
                saveToLocalStorage();
                renderPillbox();
                addRecentActivity('Deleted reminder');
            });
        });
    }
}

function renderHealthRecords() {
    const myRecords = healthRecords.filter(r => r.patientId === currentUser.id);
    let html = `<h1>Health Records</h1><button id="add-record-btn">+ Add Record</button><div id="health-records-list" class="list-container"></div>`;
    mainContentDiv.innerHTML = html;
    const container = document.getElementById('health-records-list');
    if (myRecords.length === 0) container.innerHTML = '<p>No records found.</p>';
    else {
        myRecords.forEach(rec => {
            const div = document.createElement('div');
            div.className = 'list-item';
            div.innerHTML = `
                <div>
                    <strong>${rec.title}</strong><br>
                    Date: ${rec.date}<br>
                    Details: ${rec.details}
                </div>
                <button class="delete-record" data-id="${rec.id}">Delete</button>
            `;
            container.appendChild(div);
        });
        document.querySelectorAll('.delete-record').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.getAttribute('data-id'));
                const index = healthRecords.findIndex(r => r.id === id);
                if (index !== -1) healthRecords.splice(index, 1);
                saveToLocalStorage();
                renderHealthRecords();
                addRecentActivity('Deleted health record');
            });
        });
    }
    document.getElementById('add-record-btn').addEventListener('click', () => {
        const title = prompt('Record title:');
        if (!title) return;
        const date = prompt('Date (YYYY-MM-DD):');
        const details = prompt('Details:');
        const newId = healthRecords.length ? Math.max(...healthRecords.map(r => r.id)) + 1 : 1;
        healthRecords.push({ id: newId, patientId: currentUser.id, title, date, details });
        saveToLocalStorage();
        renderHealthRecords();
        addRecentActivity(`Added health record: ${title}`);
    });
}

// ---------- Doctor Views ----------
function loadDoctorTab(tabId) {
    switch(tabId) {
        case 'dashboard':
            renderDoctorDashboard();
            break;
        case 'patients':
            renderPatientsList();
            break;
        case 'prescribe':
            renderPrescribeForm();
            break;
        case 'appointments':
            renderAppointments();
            break;
        default:
            mainContentDiv.innerHTML = '<p>Content not found.</p>';
    }
}

function renderDoctorDashboard() {
    const myPrescriptions = prescriptions.filter(p => p.doctorId === currentUser.id);
    const pendingCount = myPrescriptions.filter(p => p.status === 'pending').length;
    const patientIds = [...new Set(myPrescriptions.map(p => p.patientId))];
    mainContentDiv.innerHTML = `
        <h1>Welcome, Dr. ${currentUser.name}</h1>
        <div class="dashboard-cards">
            <div class="card"><i class="fas fa-users"></i><h3>Total Patients</h3><p>${patientIds.length}</p></div>
            <div class="card"><i class="fas fa-prescription"></i><h3>Prescriptions Written</h3><p>${myPrescriptions.length}</p></div>
            <div class="card"><i class="fas fa-clock"></i><h3>Pending to be Dispensed</h3><p>${pendingCount}</p></div>
        </div>
        <div class="recent-activities"><h3>Recent Activity</h3><ul><li>Logged in</li></ul></div>
    `;
}

function renderPatientsList() {
    const myPatients = prescriptions.filter(p => p.doctorId === currentUser.id).map(p => ({ id: p.patientId, name: p.patientName })).filter((v,i,a)=>a.findIndex(t=>t.id===v.id)===i);
    let html = `<h1>My Patients</h1><div class="list-container">`;
    if (myPatients.length === 0) html += '<p>No patients yet.</p>';
    else {
        myPatients.forEach(patient => {
            html += `
                <div class="list-item">
                    <div><strong>${patient.name}</strong></div>
                    <button class="view-patient-prescriptions" data-id="${patient.id}">View Prescriptions</button>
                </div>
            `;
        });
    }
    html += `</div>`;
    mainContentDiv.innerHTML = html;
    document.querySelectorAll('.view-patient-prescriptions').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const patientId = parseInt(e.target.getAttribute('data-id'));
            const patientPrescriptions = prescriptions.filter(p => p.patientId === patientId);
            let modalHtml = `<div class="modal" id="patient-prescriptions-modal"><div class="modal-content"><h3>Prescriptions</h3><ul>`;
            patientPrescriptions.forEach(p => {
                modalHtml += `<li>${p.medicine} - ${p.dosage} (${p.status})</li>`;
            });
            modalHtml += `</ul><button id="close-modal">Close</button></div></div>`;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modal = document.getElementById('patient-prescriptions-modal');
            modal.style.display = 'flex';
            document.getElementById('close-modal').addEventListener('click', () => modal.remove());
        });
    });
}

function renderPrescribeForm() {
    const patients = users.filter(u => u.role === 'patient');
    mainContentDiv.innerHTML = `
        <h1>Write Prescription</h1>
        <div class="card">
            <select id="patient-select">
                <option value="">Select Patient</option>
                ${patients.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
            </select>
            <input type="text" id="medicine" placeholder="Medicine Name">
            <input type="text" id="dosage" placeholder="Dosage">
            <textarea id="instructions" placeholder="Instructions"></textarea>
            <button id="submit-prescription">Submit</button>
        </div>
        <div id="prescribe-result"></div>
    `;
    document.getElementById('submit-prescription').addEventListener('click', () => {
        const patientId = parseInt(document.getElementById('patient-select').value);
        const medicine = document.getElementById('medicine').value;
        const dosage = document.getElementById('dosage').value;
        const instructions = document.getElementById('instructions').value;
        if (!patientId || !medicine || !dosage) {
            document.getElementById('prescribe-result').innerHTML = '<p style="color:red">Please fill all fields.</p>';
            return;
        }
        const patient = users.find(u => u.id === patientId);
        const newId = prescriptions.length ? Math.max(...prescriptions.map(p => p.id)) + 1 : 1;
        prescriptions.push({
            id: newId,
            patientId,
            patientName: patient.name,
            medicine,
            dosage,
            instructions,
            status: 'pending',
            doctorId: currentUser.id,
            doctorName: currentUser.name
        });
        saveToLocalStorage();
        document.getElementById('prescribe-result').innerHTML = '<p style="color:green">Prescription added successfully!</p>';
        addRecentActivity(`Prescribed ${medicine} to ${patient.name}`);
        setTimeout(() => loadTab('dashboard'), 1500);
    });
}

function renderAppointments() {
    mainContentDiv.innerHTML = `<h1>Appointments</h1><p>This feature is under development.</p>`;
}

// ---------- Pharmacist Views ----------
function loadPharmacistTab(tabId) {
    switch(tabId) {
        case 'dashboard':
            renderPharmacistDashboard();
            break;
        case 'pending-prescriptions':
            renderPendingPrescriptions();
            break;
        case 'dispensed':
            renderDispensedHistory();
            break;
        default:
            mainContentDiv.innerHTML = '<p>Content not found.</p>';
    }
}

function renderPharmacistDashboard() {
    const pending = prescriptions.filter(p => p.status === 'pending').length;
    const dispensed = prescriptions.filter(p => p.status === 'dispensed').length;
    mainContentDiv.innerHTML = `
        <h1>Welcome, ${currentUser.name}</h1>
        <div class="dashboard-cards">
            <div class="card"><i class="fas fa-prescription"></i><h3>Pending Prescriptions</h3><p>${pending}</p></div>
            <div class="card"><i class="fas fa-check-circle"></i><h3>Dispensed Today</h3><p>${dispensed}</p></div>
        </div>
    `;
}

function renderPendingPrescriptions() {
    const pending = prescriptions.filter(p => p.status === 'pending');
    let html = `<h1>Pending Prescriptions</h1><div class="list-container">`;
    if (pending.length === 0) html += '<p>No pending prescriptions.</p>';
    else {
        pending.forEach(p => {
            html += `
                <div class="list-item">
                    <div>
                        <strong>${p.medicine}</strong> - ${p.dosage}<br>
                        Patient: ${p.patientName}<br>
                        Prescribed by: ${p.doctorName}<br>
                        Instructions: ${p.instructions}
                    </div>
                    <button class="dispense-prescription" data-id="${p.id}">Dispense</button>
                </div>
            `;
        });
    }
    html += `</div>`;
    mainContentDiv.innerHTML = html;
    document.querySelectorAll('.dispense-prescription').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.getAttribute('data-id'));
            const prescription = prescriptions.find(p => p.id === id);
            if (prescription) {
                prescription.status = 'dispensed';
                saveToLocalStorage();
                renderPendingPrescriptions();
                addRecentActivity(`Dispensed ${prescription.medicine} for ${prescription.patientName}`);
            }
        });
    });
}

function renderDispensedHistory() {
    const dispensed = prescriptions.filter(p => p.status === 'dispensed');
    let html = `<h1>Dispensed Prescriptions</h1><div class="list-container">`;
    if (dispensed.length === 0) html += '<p>No dispensed prescriptions.</p>';
    else {
        dispensed.forEach(p => {
            html += `
                <div class="list-item">
                    <div>
                        <strong>${p.medicine}</strong> - ${p.dosage}<br>
                        Patient: ${p.patientName}<br>
                        Prescribed by: ${p.doctorName}<br>
                        Dispensed on: ${new Date().toLocaleDateString()}
                    </div>
                </div>
            `;
        });
    }
    html += `</div>`;
    mainContentDiv.innerHTML = html;
}

// ---------- Admin Views ----------
function loadAdminTab(tabId) {
    switch(tabId) {
        case 'dashboard':
            renderAdminDashboard();
            break;
        case 'users':
            renderUserManagement();
            break;
        case 'system-logs':
            renderSystemLogs();
            break;
        default:
            mainContentDiv.innerHTML = '<p>Content not found.</p>';
    }
}

function renderAdminDashboard() {
    const patientCount = users.filter(u => u.role === 'patient').length;
    const doctorCount = users.filter(u => u.role === 'doctor').length;
    const pharmacistCount = users.filter(u => u.role === 'pharmacist').length;
    mainContentDiv.innerHTML = `
        <h1>Admin Dashboard</h1>
        <div class="dashboard-cards">
            <div class="card"><i class="fas fa-user"></i><h3>Patients</h3><p>${patientCount}</p></div>
            <div class="card"><i class="fas fa-user-md"></i><h3>Doctors</h3><p>${doctorCount}</p></div>
            <div class="card"><i class="fas fa-prescription"></i><h3>Pharmacists</h3><p>${pharmacistCount}</p></div>
            <div class="card"><i class="fas fa-prescription"></i><h3>Total Prescriptions</h3><p>${prescriptions.length}</p></div>
        </div>
    `;
}

function renderUserManagement() {
    let html = `<h1>Manage Users</h1><button id="add-user-btn">+ Add User</button><div class="list-container" id="users-list"></div>`;
    mainContentDiv.innerHTML = html;
    function refreshUsersList() {
        const container = document.getElementById('users-list');
        container.innerHTML = '';
        users.forEach(user => {
            const div = document.createElement('div');
            div.className = 'list-item';
            div.innerHTML = `
                <div><strong>${user.name}</strong> (${user.role})<br>${user.email}</div>
                <button class="delete-user" data-id="${user.id}">Delete</button>
            `;
            container.appendChild(div);
        });
        document.querySelectorAll('.delete-user').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.getAttribute('data-id'));
                if (id === currentUser.id) {
                    alert('Cannot delete yourself.');
                    return;
                }
                users = users.filter(u => u.id !== id);
                // Also delete related prescriptions etc. (optional)
                saveToLocalStorage();
                refreshUsersList();
                addRecentActivity(`Deleted user ${id}`);
            });
        });
    }
    refreshUsersList();
    document.getElementById('add-user-btn').addEventListener('click', () => {
        const name = prompt('Full Name:');
        if (!name) return;
        const email = prompt('Email:');
        if (!email) return;
        const password = prompt('Password:');
        const role = prompt('Role (patient/doctor/pharmacist/admin):');
        if (!['patient','doctor','pharmacist','admin'].includes(role)) {
            alert('Invalid role.');
            return;
        }
        const newId = users.length ? Math.max(...users.map(u => u.id)) + 1 : 5;
        users.push({ id: newId, name, email, password, role });
        saveToLocalStorage();
        refreshUsersList();
        addRecentActivity(`Added new user: ${name} (${role})`);
    });
}

function renderSystemLogs() {
    mainContentDiv.innerHTML = `<h1>System Logs</h1><div class="list-container"><p>Logs would appear here.</p></div>`;
}

// ---------- Authentication ----------
function login(email, password) {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        currentUser = user;
        authContainer.style.display = 'none';
        app.style.display = 'flex';
        renderSidebar();
        loadTab('dashboard');
        addRecentActivity('Logged in');
    } else {
        alert('Invalid credentials');
    }
}

function logout() {
    currentUser = null;
    app.style.display = 'none';
    authContainer.style.display = 'flex';
}

// Event listeners for auth
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    login(email, password);
});

registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const role = document.getElementById('reg-role').value;
    if (!name || !email || !password || !role) {
        alert('Please fill all fields');
        return;
    }
    if (users.find(u => u.email === email)) {
        alert('Email already registered');
        return;
    }
    const newId = users.length ? Math.max(...users.map(u => u.id)) + 1 : 5;
    users.push({ id: newId, name, email, password, role });
    saveToLocalStorage();
    alert('Registration successful! Please login.');
    registerBox.style.display = 'none';
    document.querySelector('.auth-box').style.display = 'block';
});

showRegisterLink.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector('.auth-box').style.display = 'none';
    registerBox.style.display = 'block';
});

showLoginLink.addEventListener('click', (e) => {
    e.preventDefault();
    registerBox.style.display = 'none';
    document.querySelector('.auth-box').style.display = 'block';
});

// Google Maps init placeholder
function initMap() {
    // Will be called when map tab is loaded if API is ready
}
// Updated login function with role check
function login(email, password, selectedRole) {
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
        alert('Invalid email or password');
        return false;
    }
    if (user.role !== selectedRole) {
        alert(`You are registered as a ${user.role}. Please select the correct role.`);
        return false;
    }
    currentUser = user;
    authContainer.style.display = 'none';
    app.style.display = 'flex';
    renderSidebar();
    loadTab('dashboard');
    addRecentActivity('Logged in');
    return true;
}

// Login form submit event listener
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const selectedRole = document.getElementById('login-role').value;
    if (!selectedRole) {
        alert('Please select your role');
        return;
    }
    login(email, password, selectedRole);
});

