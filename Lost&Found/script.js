// --- CENTRAL DATA POOL INITIALIZATION ---
const baseCatalogSeed = [
    { name: "Black Backpack", status: "Lost", location: "Main Library Study Hall", img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=500&q=80" },
    { name: "Samsung Galaxy Phone", status: "Found", location: "Computer Science Building Lounge", img: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=500&q=80" },
    { name: "Official Student ID Card", status: "Found", location: "Central Campus Cafeteria", img: "https://images.unsplash.com/photo-1589369062678-04ffc2020e58?auto=format&fit=crop&w=500&q=80" },
    { name: "Key Ring with Fob", status: "Lost", location: "Main Entry Gate Parking Lot", img: "https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=500&q=80" }
];

if (!localStorage.getItem('items')) localStorage.setItem('items', JSON.stringify(baseCatalogSeed));
if (!localStorage.getItem('users')) localStorage.setItem('users', JSON.stringify([]));

document.addEventListener('DOMContentLoaded', () => {
    // Determine context path to run matching execution blocks cleanly
    const currentPath = window.location.pathname;
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    // --- ENFORCED SECURITY ROUTE GUARDS ---
    if (currentPath.endsWith('main.html') || currentPath.endsWith('report.html')) {
        if (!currentUser) {
            alert("Security Guard Alert: Access denied. Please log into the portal first.");
            window.location.href = 'index.html';
            return;
        }
    }

    if (currentPath.endsWith('index.html') || currentPath.endsWith('register.html') || currentPath === '/' || currentPath === '') {
        if (currentUser) {
            window.location.href = 'main.html';
            return;
        }
    }

    // --- APPLICATION PROFILE INITIALIZATION ---
    if (currentUser && document.getElementById('user-welcome')) {
        document.getElementById('user-welcome').innerText = `👤 Hello, ${currentUser.name}`;
    }

    // --- USER TERMINATION SESSION (LOGOUT) ---
    window.handleLogout = function() {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    };

    // --- PROFILE ACCOUNT CREATION ENGINE (`register.html`) ---
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('reg-name').value.trim();
            const email = document.getElementById('reg-email').value.trim();
            const password = document.getElementById('reg-password').value;

            let users = JSON.parse(localStorage.getItem('users'));
            if (users.some(user => user.email.toLowerCase() === email.toLowerCase())) {
                alert('Security Notice: Email already registered in university network.');
                return;
            }

            users.push({ name, email, password });
            localStorage.setItem('users', JSON.stringify(users));
            alert('Registration verified successfully! Proceeding to entry authentication gateway.');
            window.location.href = 'index.html';
        });
    }

    // --- ID AUTHENTICATION GATEWAY ACCESS ENGINE (`index.html`) ---
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;

            const users = JSON.parse(localStorage.getItem('users'));
            const matchedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

            if (!matchedUser) {
                alert('Authentication Failed: Invalid identity credentials matching our records.');
                return;
            }

            localStorage.setItem('currentUser', JSON.stringify(matchedUser));
            window.location.href = 'main.html';
        });
    }

    // --- DATA CAPTURE AND SUBMISSION ENGINE (`report.html`) ---
    const reportForm = document.getElementById('report-form');
    if (reportForm) {
        // Evaluate dynamic URL parameter injections (e.g., ?type=Found)
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.has('type')) {
            document.getElementById('report-status').value = urlParams.get('type');
        }

        reportForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const status = document.getElementById('report-status').value;
            const name = document.getElementById('report-name').value.trim();
            const location = document.getElementById('report-location').value.trim();
            let img = document.getElementById('report-img').value.trim();

            if (!img) {
                img = "https://images.unsplash.com/photo-1590247813693-5541d1c609fd?auto=format&fit=crop&w=500&q=80";
            }

            const databaseItems = JSON.parse(localStorage.getItem('items'));
            databaseItems.unshift({ name, status, location, img });
            localStorage.setItem('items', JSON.stringify(databaseItems));

            alert('Database Success: Object registered on public network feed.');
            window.location.href = 'main.html';
        });
    }

    // --- DATABASE DISPLAY & FILTER PROCESSING SECTOR (`main.html`) ---
    const itemsGrid = document.getElementById('items-grid');
    if (itemsGrid) {
        renderCatalogGrid();
        recalculateStatisticalCounters();

        document.getElementById('search-bar').addEventListener('input', function(e) {
            renderCatalogGrid(e.target.value);
        });
    }

    function renderCatalogGrid(query = '') {
        const items = JSON.parse(localStorage.getItem('items'));
        itemsGrid.innerHTML = '';

        const matchingElements = items.filter(item => 
            item.name.toLowerCase().includes(query.toLowerCase()) ||
            item.location.toLowerCase().includes(query.toLowerCase())
        );

        if (matchingElements.length === 0) {
            itemsGrid.innerHTML = `<div class="col-12 text-center text-muted py-5"><i class="bi bi-folder-x fs-1"></i><p class="mt-2">No matching item entities detected in our network.</p></div>`;
            return;
        }

        matchingElements.forEach(item => {
            const dynamicBadgeStyle = item.status === 'Lost' ? 'bg-warning text-dark' : 'bg-success';
            itemsGrid.innerHTML += `
                <div class="col-md-3">
                    <div class="card feature-card h-100 border-0 shadow-sm">
                        <img src="${item.img}" class="card-img-top item-img" alt="Object Representation Graphic">
                        <div class="card-body text-center">
                            <h5 class="fw-bold mb-2 text-truncate">${item.name}</h5>
                            <p class="mb-2"><strong>Status:</strong> <span class="badge ${dynamicBadgeStyle}">${item.status}</span></p>
                            <p class="text-muted small mb-0 text-truncate"><i class="bi bi-geo-alt-fill text-danger"></i> ${item.location}</p>
                        </div>
                    </div>
                </div>
            `;
        });
    }

    function recalculateStatisticalCounters() {
        const itemsCount = JSON.parse(localStorage.getItem('items')).length;
        const totalUsers = JSON.parse(localStorage.getItem('users')).length;

        document.getElementById('stat-reported').innerText = `${itemsCount + 496}`;
        document.getElementById('stat-users').innerText = `${totalUsers + 1000}`;
    }
});