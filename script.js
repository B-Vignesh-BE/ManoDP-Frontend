// ---------- MOCK DATA ----------
let users = [
    { id: 1, name: "Dr. Smith", email: "doctor@example.com", password: "doc123", role: "doctor" },
    { id: 2, name: "John Doe", email: "patient@example.com", password: "pat123", role: "patient" },
    { id: 3, name: "Pharma One", email: "pharma@example.com", password: "phar123", role: "pharmacist" },
    { id: 4, name: "Admin User", email: "admin@example.com", password: "admin123", role: "admin" }
];

// Updated prescription structure
let prescriptions = [
    { id: 1, patientId: 2, patientName: "John Doe", doctorId: 1, doctorName: "Dr. Smith",
      medicineName: "Paracetamol", strength: "500mg", dosageForm: "tablet",
      frequency: "every 6 hours", duration: "5 days", quantity: "20 tablets",
      refills: "0", instructions: "Take after food", status: "pending",
      prescribedDate: "2025-03-20" },
    { id: 2, patientId: 2, patientName: "John Doe", doctorId: 1, doctorName: "Dr. Smith",
      medicineName: "Amoxicillin", strength: "250mg", dosageForm: "capsule",
      frequency: "twice daily", duration: "7 days", quantity: "14 capsules",
      refills: "0", instructions: "Complete the course", status: "dispensed",
      prescribedDate: "2025-03-18" }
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

// Migration for old prescriptions (if they lack new fields)
prescriptions = prescriptions.map(p => ({
    id: p.id,
    patientId: p.patientId,
    patientName: p.patientName,
    doctorId: p.doctorId,
    doctorName: p.doctorName,
    medicineName: p.medicine || p.medicineName || "Unknown",
    strength: p.strength || "",
    dosageForm: p.dosageForm || "",
    frequency: p.frequency || "",
    duration: p.duration || "",
    quantity: p.quantity || "",
    refills: p.refills || "0",
    instructions: p.instructions || "",
    status: p.status,
    prescribedDate: p.prescribedDate || new Date().toISOString().slice(0,10)
}));
saveToLocalStorage();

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
    menuItems.push({ id: 'logout', icon: 'sign-out-alt', label: 'Logout' });
    
    let html = `<h2><i class="fas fa-robot"></i> ManoDP</h2><ul>`;
    menuItems.forEach(item => {
        html += `<li data-tab="${item.id}"><i class="fas fa-${item.icon}"></i> <span>${item.label}</span></li>`;
    });
    html += `</ul>`;
    sidebarDiv.innerHTML = html;
    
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
    document.querySelectorAll('.sidebar ul li').forEach(li => li.classList.remove('active'));
    document.querySelector(`.sidebar ul li[data-tab="${tabId}"]`).classList.add('active');
    
    switch(currentUser.role) {
        case 'patient': loadPatientTab(tabId); break;
        case 'doctor': loadDoctorTab(tabId); break;
        case 'pharmacist': loadPharmacistTab(tabId); break;
        case 'admin': loadAdminTab(tabId); break;
    }
}

// ---------- Patient Views ----------
function loadPatientTab(tabId) {
    switch(tabId) {
        case 'dashboard': renderPatientDashboard(); break;
        case 'scanner': renderMedicineScanner(); break;
        case 'prescriptions': renderPatientPrescriptions(); break;
        case 'interactions': renderDrugInteractions(); break;
        case 'pharmacy': renderPharmacyLocator(); break;
        case 'pillbox': renderPillbox(); break;
        case 'health': renderHealthRecords(); break;
        default: mainContentDiv.innerHTML = '<p>Content not found.</p>';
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
                        <strong>${p.medicineName} ${p.strength}</strong> (${p.dosageForm})<br>
                        <strong>Dosage:</strong> ${p.frequency}<br>
                        <strong>Duration:</strong> ${p.duration}<br>
                        <strong>Quantity:</strong> ${p.quantity}<br>
                        <strong>Refills:</strong> ${p.refills}<br>
                        <strong>Instructions:</strong> ${p.instructions || 'None'}<br>
                        Prescribed by: ${p.doctorName}<br>
                        Date: ${p.prescribedDate}<br>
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
    const myMeds = prescriptions.filter(p => p.patientId === currentUser.id).map(p => p.medicineName);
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
        const hasInteraction = selected.includes('Amoxicillin') && selected.includes('Paracetamol');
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
        case 'dashboard': renderDoctorDashboard(); break;
        case 'patients': renderPatientsList(); break;
        case 'prescribe': renderPrescribeForm(); break;
        case 'appointments': renderAppointments(); break;
        default: mainContentDiv.innerHTML = '<p>Content not found.</p>';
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
                modalHtml += `<li>${p.medicineName} ${p.strength} - ${p.frequency} (${p.status})</li>`;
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
    const formHtml = `
        <h1>Write Prescription</h1>
        <div class="prescribe-form">
            <div class="prescribe-card" style="max-width: 800px;">
                <select id="patient-select">
                    <option value="">Select Patient</option>
                    ${patients.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
                </select>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <input type="text" id="medicine-name" placeholder="Medicine Name *" required>
                    <input type="text" id="strength" placeholder="Strength (e.g., 500mg)" required>
                    <input type="text" id="dosage-form" placeholder="Dosage Form (tablet/capsule/syrup)" required>
                    <input type="text" id="frequency" placeholder="Frequency (e.g., twice daily)" required>
                    <input type="text" id="duration" placeholder="Duration (e.g., 7 days)" required>
                    <input type="text" id="quantity" placeholder="Quantity (e.g., 14 tablets)" required>
                    <input type="text" id="refills" placeholder="Refills (e.g., 0, 1, 2)" value="0">
                </div>

                <textarea id="instructions" placeholder="Additional Instructions (optional)" rows="3"></textarea>
                <button id="submit-prescription">Submit Prescription</button>
            </div>
            <div id="prescribe-result"></div>
        </div>
    `;
    mainContentDiv.innerHTML = formHtml;

    document.getElementById('submit-prescription').addEventListener('click', () => {
        const patientId = parseInt(document.getElementById('patient-select').value);
        const medicineName = document.getElementById('medicine-name').value.trim();
        const strength = document.getElementById('strength').value.trim();
        const dosageForm = document.getElementById('dosage-form').value.trim();
        const frequency = document.getElementById('frequency').value.trim();
        const duration = document.getElementById('duration').value.trim();
        const quantity = document.getElementById('quantity').value.trim();
        const refills = document.getElementById('refills').value.trim();
        const instructions = document.getElementById('instructions').value.trim();

        if (!patientId || !medicineName || !strength || !dosageForm || !frequency || !duration || !quantity) {
            document.getElementById('prescribe-result').innerHTML = '<p style="color:red">Please fill all required fields.</p>';
            return;
        }

        const patient = users.find(u => u.id === patientId);
        const newId = prescriptions.length ? Math.max(...prescriptions.map(p => p.id)) + 1 : 1;
        const today = new Date().toISOString().slice(0,10);

        prescriptions.push({
            id: newId,
            patientId,
            patientName: patient.name,
            doctorId: currentUser.id,
            doctorName: currentUser.name,
            medicineName,
            strength,
            dosageForm,
            frequency,
            duration,
            quantity,
            refills: refills || "0",
            instructions,
            status: 'pending',
            prescribedDate: today
        });

        saveToLocalStorage();
        document.getElementById('prescribe-result').innerHTML = '<p style="color:green">✅ Prescription added successfully!</p>';
        addRecentActivity(`Prescribed ${medicineName} ${strength} to ${patient.name}`);
        setTimeout(() => loadTab('dashboard'), 1500);
    });
}

function renderAppointments() {
    mainContentDiv.innerHTML = `<h1>Appointments</h1><p>This feature is under development.</p>`;
}

// ---------- Pharmacist Views ----------
function loadPharmacistTab(tabId) {
    switch(tabId) {
        case 'dashboard': renderPharmacistDashboard(); break;
        case 'pending-prescriptions': renderPendingPrescriptions(); break;
        case 'dispensed': renderDispensedHistory(); break;
        default: mainContentDiv.innerHTML = '<p>Content not found.</p>';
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
                        <strong>${p.medicineName} ${p.strength}</strong> (${p.dosageForm})<br>
                        <strong>Patient:</strong> ${p.patientName}<br>
                        <strong>Prescribed by:</strong> ${p.doctorName}<br>
                        <strong>Dosage:</strong> ${p.frequency}<br>
                        <strong>Duration:</strong> ${p.duration}<br>
                        <strong>Quantity:</strong> ${p.quantity}<br>
                        <strong>Refills:</strong> ${p.refills}<br>
                        <strong>Instructions:</strong> ${p.instructions || 'None'}<br>
                        <strong>Date:</strong> ${p.prescribedDate}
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
                addRecentActivity(`Dispensed ${prescription.medicineName} for ${prescription.patientName}`);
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
                        <strong>${p.medicineName} ${p.strength}</strong> (${p.dosageForm})<br>
                        <strong>Patient:</strong> ${p.patientName}<br>
                        <strong>Prescribed by:</strong> ${p.doctorName}<br>
                        <strong>Dosage:</strong> ${p.frequency}<br>
                        <strong>Duration:</strong> ${p.duration}<br>
                        <strong>Quantity:</strong> ${p.quantity}<br>
                        <strong>Refills:</strong> ${p.refills}<br>
                        <strong>Instructions:</strong> ${p.instructions || 'None'}<br>
                        <strong>Dispensed on:</strong> ${new Date().toLocaleDateString()}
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
        case 'dashboard': renderAdminDashboard(); break;
        case 'users': renderUserManagement(); break;
        case 'system-logs': renderSystemLogs(); break;
        default: mainContentDiv.innerHTML = '<p>Content not found.</p>';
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

// ---------- Authentication (Role-based) ----------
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

function logout() {
    currentUser = null;
    app.style.display = 'none';
    authContainer.style.display = 'flex';
}

// Login form event listener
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

// Register form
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

// ---------- Home Page Interactions ----------
const homePage = document.getElementById('home-page');
const authContainerElem = document.getElementById('auth-container');
const backToHomeLinks = document.querySelectorAll('#back-to-home, #back-to-home-reg');

// Helper to show home page and hide auth/app
function showHomePage() {
    homePage.style.display = 'block';
    authContainerElem.style.display = 'none';
    app.style.display = 'none';
    currentUser = null; // ensure logged out
}

// Helper to show auth container (and optionally switch to login or register)
function showAuth(showRegister = false) {
    homePage.style.display = 'none';
    authContainerElem.style.display = 'flex';
    app.style.display = 'none';
    if (showRegister) {
        // Trigger register view
        document.querySelector('.auth-box').style.display = 'none';
        registerBox.style.display = 'block';
    } else {
        document.querySelector('.auth-box').style.display = 'block';
        registerBox.style.display = 'none';
    }
}

// Home page buttons
document.getElementById('home-get-started').addEventListener('click', () => showAuth(false));
document.getElementById('home-login').addEventListener('click', () => showAuth(false));
document.getElementById('home-register').addEventListener('click', () => showAuth(true));

// Back to home links inside auth container
backToHomeLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        showHomePage();
    });
});

// Override logout to return to home page
const originalLogout = logout;
logout = function() {
    originalLogout();
    showHomePage();
};

// If user is already logged in (e.g., from localStorage) but we want home page first,
// we need to ensure home page is shown initially and app hidden.
// The existing script sets app hidden and auth visible by default. Let's override.
// After page load, we want home page visible.
window.addEventListener('DOMContentLoaded', () => {
    // Initially hide auth and app, show home
    homePage.style.display = 'block';
    authContainerElem.style.display = 'none';
    app.style.display = 'none';
    // Clear any stale currentUser from previous session if you want fresh start
    // currentUser = null; // optional
});

// Particle background
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

function createParticles() {
    particles = [];
    const particleCount = 80;
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 2 + 1,
            speedX: (Math.random() - 0.5) * 0.5,
            speedY: (Math.random() - 0.5) * 0.5,
            color: `rgba(0, 255, 255, ${Math.random() * 0.3 + 0.1})`
        });
    }
}

function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
    });
    requestAnimationFrame(drawParticles);
}

window.addEventListener('resize', () => {
    resizeCanvas();
    createParticles();
});
resizeCanvas();
createParticles();
drawParticles();

function showHomePage() {
    homePage.style.opacity = 0;
    setTimeout(() => {
        homePage.style.display = 'block';
        authContainerElem.style.display = 'none';
        app.style.display = 'none';
        setTimeout(() => homePage.style.opacity = 1, 20);
    }, 150);
}
// similarly for other transitions
document.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', function(e) {
        const x = e.clientX - e.target.offsetLeft;
        const y = e.clientY - e.target.offsetTop;
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });
});