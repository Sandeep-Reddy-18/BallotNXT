document.addEventListener('DOMContentLoaded', function() {
    
    const ROWS_PER_PAGE = 10;
    
    // DOM Elements
    const sidebar = document.getElementById('sidebar');
    const sidebarToggleBtn = document.getElementById('sidebar-toggle');
    const sidebarLinks = document.querySelectorAll('.sidebar-nav li[data-section]');
    const contentSections = document.querySelectorAll('.content-section');
    const navPill = document.querySelector('.nav-pill');
    
    const userModal = document.getElementById('user-modal');
    const userForm = document.getElementById('user-form');
    const modalCloseBtn = document.querySelector('.modal-close');
    
    const exportBtn = document.getElementById('export-btn');
    const exportSelect = document.getElementById('export-select');
    const logoutBtn = document.querySelector('.sidebar-footer a');

    const addPoBtn = document.getElementById('header-add-po-btn');
    const addBloBtn = document.getElementById('header-add-blo-btn');
    const addVoterBtn = document.getElementById('header-add-voter-btn');

    let currentDataType = 'dashboard';
    let currentFilterType = null;
    let currentPage = 1;
    let currentData = []; 

    function initializeDashboard() {
        loadStats();
        setTimeout(updatePillPosition, 100);
        if(logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if(confirm("Are you sure you want to log out?")) window.location.href = '/logout';
            });
        }
    }

    function updatePillPosition() {
        const activeLink = document.querySelector('.sidebar-nav li.active');
        if (activeLink && navPill) {
            const topPos = activeLink.offsetTop;
            const height = activeLink.offsetHeight;
            const centeredTop = topPos + (height / 2) - 16; 
            navPill.style.top = `${centeredTop}px`;
        }
    }

    // --- READ-ONLY OPERATIONS ---

    function loadStats() {
        fetch('/api/admin/stats')
        .then(res => res.json())
        .then(response => {
            if(response.success) {
                const s = response.data;
                updateText('total_voter_count', s.total_voter);
                updateText('registered_count', s.registered);
                updateText('unregistered_count', s.unregistered);
                updateText('voted_count', s.voted);
                updateText('not_voted_count', s.not_voted);
                updateText('verified_count', s.verified);
                updateText('unverified_count', s.unverified);
                updateText('senior_citizen_count', s.senior_citizen);
                updateText('young_voter_count', s.young_voter);
                updateText('polling_officer_count', s.polling_officer);
                updateText('blo_count', s.blo);
                updateText('admin_count', s.admin);
                renderChart(s.gender_distribution);
            }
        });
    }

    function updateText(id, val) {
        const el = document.getElementById(id);
        if(el) el.textContent = val;
    }

    function renderTable(dataType, page = 1) {
        currentPage = page;
        const sectionId = `#${dataType}-section`;
        const container = document.querySelector(`${sectionId} .table-container`);
        if(!container) return;

        let apiUrl = `/api/admin/users?type=${dataType}&page=${page}&per_page=${ROWS_PER_PAGE}`;
        if(currentFilterType) apiUrl += `&filter=${currentFilterType}`;

        fetch(apiUrl)
        .then(res => res.json())
        .then(result => {
            if(result.success) {
                currentData = result.data;
                generateTableHTML(container, result.data, dataType, result.pagination);
            } else {
                container.innerHTML = `<p class="error">${result.message}</p>`;
            }
        });
    }

    function generateTableHTML(container, data, dataType, pagination) {
        if(!data || data.length === 0) {
            container.innerHTML = '<p style="text-align:center; padding:20px;">No records found.</p>';
            return;
        }

        let headers = '';
        let rows = '';

        if(dataType === 'voter') {
            headers = `<th>EPIC ID</th><th>Name</th><th>Gender</th><th>DOB</th><th>Contact</th><th>Status</th><th style="text-align:center;">Actions</th>`;
            data.forEach(item => {
                rows += `
                <tr data-id="${item.epic_id}" data-type="voter">
                    <td>${item.epic_id}</td>
                    <td>${item.name}</td>
                    <td>${item.gender}</td>
                    <td>${item.date_of_birth}</td>
                    <td>${item.mobile_number}</td>
                    <td><span class="status-tag ${item.has_voted ? 'status-verified' : 'status-not-verified'}">${item.has_voted ? 'Voted' : 'Not Voted'}</span></td>
                    <td class="action-cell" style="text-align:center;">
                        <button class="icon-btn edit-btn"><i class="fa-solid fa-pencil" style="color:#2970FF; margin-right:10px; cursor:pointer;"></i></button>
                        <button class="icon-btn delete-btn"><i class="fa-solid fa-trash" style="color:#FF4D4D; cursor:pointer;"></i></button>
                    </td>
                </tr>`;
            });
        } else {
            headers = `<th>ECI ID</th><th>Name</th><th>Gender</th><th>Contact</th><th>Role</th><th style="text-align:center;">Actions</th>`;
            data.forEach(item => {
                rows += `
                <tr data-id="${item.eci_id}" data-type="${dataType}">
                    <td>${item.eci_id}</td>
                    <td>${item.name}</td>
                    <td>${item.gender}</td>
                    <td>${item.mobile_number}</td>
                    <td>${dataType.toUpperCase()}</td>
                    <td class="action-cell" style="text-align:center;">
                         <button class="icon-btn edit-btn"><i class="fa-solid fa-pencil" style="color:#2970FF; margin-right:10px; cursor:pointer;"></i></button> 
                        <button class="icon-btn delete-btn"><i class="fa-solid fa-trash" style="color:#FF4D4D; cursor:pointer;"></i></button>
                    </td>
                </tr>`;
            });
        }

        container.innerHTML = `
            <table class="data-table"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>
            ${renderPagination(pagination)}
        `;
    }

    function renderPagination(pagination) {
        if(pagination.total_pages <= 1) return '';
        let html = `<div class="pagination">`;
        html += `<a href="#" class="prev ${pagination.page === 1 ? 'disabled' : ''}" data-page="${pagination.page - 1}">&laquo; Prev</a>`;
        html += `<span style="padding: 8px 12px; font-size:14px; color:#888;">Page ${pagination.page} of ${pagination.total_pages}</span>`;
        html += `<a href="#" class="next ${pagination.page === pagination.total_pages ? 'disabled' : ''}" data-page="${pagination.page + 1}">Next &raquo;</a>`;
        html += `</div>`;
        return html;
    }

    // --- DEMO MODE INTERCEPTION (No Fetch) ---
    
    // Form Submit Handler
    userForm.addEventListener('submit', function(e) {
        e.preventDefault(); // STOP page reload
        e.stopPropagation(); // STOP event bubbling
        
        // --- DEMO MODE INTERCEPTION ---
        const mode = document.getElementById('form-mode').value;
        const msg = (mode === 'add') ? "Record Created Successfully" : "Record Updated Successfully";
        
        alert(`${msg}\n\nNote: For this public demo, database write operations are restricted.`);
        
        hideModal(); 
        
        // DO NOT CALL fetch() here. 
        // DO NOT CALL loadStats() here.
        // Just let the modal close. The old data will remain visible.
    });

    document.body.addEventListener('click', (e) => {
        if(e.target.closest('.delete-btn')) {
            e.preventDefault();
            if(confirm(`Are you sure you want to delete this record?`)) {
                alert("Deletion Simulated.\n\nNote: Database write operations are disabled in this demo environment to preserve data integrity.");
            }
        }
        
        // Normal Nav Handlers
        if(e.target.closest('.pagination a')) {
            e.preventDefault();
            const page = parseInt(e.target.closest('a').dataset.page);
            if(!isNaN(page)) renderTable(currentDataType, page);
        }
        if(e.target.closest('.edit-btn')) {
            e.preventDefault();
            const tr = e.target.closest('tr');
            const id = tr.dataset.id;
            const type = tr.dataset.type;
            const item = currentData.find(d => (d.epic_id === id || d.eci_id === id));
            showModal('edit', type, item);
        }
    });

    // --- MODAL UTILS ---
    function setRequired(ids, isRequired) {
        ids.forEach(id => {
            const el = document.getElementById(id);
            if(el) {
                if(isRequired) el.setAttribute('required', 'true');
                else el.removeAttribute('required');
            }
        });
    }

    window.showModal = function(mode, dataType, data = {}) {
        userForm.reset();
        document.getElementById('form-mode').value = mode;
        userForm.dataset.type = dataType; 
        
        let idToStore = '';
        if(dataType === 'voter') idToStore = data.epic_id;
        else idToStore = data.eci_id;
        document.getElementById('original-id').value = idToStore || '';

        const titleMap = { 'polling-officer': 'Polling Officer', 'blo': 'BLO', 'voter': 'Voter' };
        document.getElementById('modal-title').textContent = `${mode === 'add' ? 'Add' : 'Edit'} ${titleMap[dataType]}`;

        const eciGroup = document.getElementById('eci-id-group');
        const epicGroup = document.getElementById('epic-id-group');
        const addressGroup = document.getElementById('address-group');
        const personalGroups = document.querySelectorAll('.form-group:not(#eci-id-group):not(#epic-id-group)');
        
        const safeVal = (val) => val || '';
        const personalFields = ['user-name', 'user-email', 'user-mobile', 'user-dob', 'user-gender'];

        if (dataType === 'voter') {
            eciGroup.style.display = 'none';
            epicGroup.style.display = 'block';
            addressGroup.style.display = 'block';
            personalGroups.forEach(g => g.style.display = 'block');
            
            setRequired(personalFields, true);
            setRequired(['user-eci-id'], false);

            if(mode === 'edit') {
                document.getElementById('user-epic-id').value = safeVal(data.epic_id);
                document.getElementById('user-name').value = safeVal(data.name);
                document.getElementById('user-email').value = safeVal(data.email);
                document.getElementById('user-mobile').value = safeVal(data.mobile_number);
                document.getElementById('user-dob').value = safeVal(data.date_of_birth);
                document.getElementById('user-gender').value = safeVal(data.gender);
                document.getElementById('user-address').value = safeVal(data.address);
                document.getElementById('user-epic-id').readOnly = true;
            } else {
                document.getElementById('user-epic-id').readOnly = false;
                document.getElementById('user-epic-id').setAttribute('placeholder', '10 chars alphanumeric');
            }
        } else {
            eciGroup.style.display = 'block';
            epicGroup.style.display = 'block';
            setRequired(['user-eci-id'], true);

            if (mode === 'add') {
                personalGroups.forEach(g => g.style.display = 'none'); 
                addressGroup.style.display = 'none';
                setRequired(personalFields, false);
                document.getElementById('user-epic-id').placeholder = "Existing Voter's EPIC (10 chars)";
                document.getElementById('user-eci-id').placeholder = "New Official ID (10 chars)";
                document.getElementById('user-epic-id').readOnly = false;
                document.getElementById('user-eci-id').readOnly = false;
            } else {
                 personalGroups.forEach(g => g.style.display = 'block');
                 addressGroup.style.display = 'none';
                 setRequired(personalFields, true); 
                 document.getElementById('user-eci-id').value = safeVal(data.eci_id);
                 document.getElementById('user-epic-id').value = safeVal(data.epic_id) || "Linked";
                 document.getElementById('user-epic-id').readOnly = true;
                 document.getElementById('user-eci-id').readOnly = true;
                 document.getElementById('user-name').value = safeVal(data.name);
                 document.getElementById('user-email').value = safeVal(data.email);
                 document.getElementById('user-mobile').value = safeVal(data.mobile_number);
                 document.getElementById('user-dob').value = safeVal(data.date_of_birth);
                 document.getElementById('user-gender').value = safeVal(data.gender);
            }
        }
        userModal.classList.add('show');
    };

    window.hideModal = function() { userModal.classList.remove('show'); };

    if(addPoBtn) addPoBtn.addEventListener('click', () => showModal('add', 'polling-officer'));
    if(addBloBtn) addBloBtn.addEventListener('click', () => showModal('add', 'blo'));
    if(addVoterBtn) addVoterBtn.addEventListener('click', () => showModal('add', 'voter'));
    modalCloseBtn.addEventListener('click', hideModal);

    exportBtn.addEventListener('click', () => {
        const type = exportSelect.value;
        fetch(`/api/admin/users?type=${type}&per_page=10000`)
        .then(res => res.json())
        .then(res => {
            if(res.success && res.data.length > 0) {
                const headers = Object.keys(res.data[0]).join(',');
                const rows = res.data.map(obj => Object.values(obj).join(',')).join('\n');
                const csv = headers + '\n' + rows;
                const blob = new Blob([csv], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = `${type}_export.csv`; a.click();
            } else { alert("No data to export"); }
        });
    });

    function renderChart(data) {
        const ctx = document.getElementById('gender-pie-chart');
        if(window.myPieChart) window.myPieChart.destroy();
        window.myPieChart = new Chart(ctx, { type: 'pie', data: { labels: ['Male', 'Female', 'Other'], datasets: [{ data: [data.male, data.female, data.other], backgroundColor: ['#2970FF', '#FF69B4', '#FFA800'] }] }});
    }

    sidebarToggleBtn.addEventListener('click', () => { 
        sidebar.classList.toggle('sidebar-collapsed'); 
        setTimeout(updatePillPosition, 300);
    });
    
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            updatePillPosition();
            const section = link.dataset.section;
            showSection(section);
            if (['polling-officer', 'blo', 'voter'].includes(section)) {
                currentDataType = section;
                renderTable(section, 1);
            }
        });
    });

    function showSection(id) {
        contentSections.forEach(s => s.classList.remove('active'));
        const el = document.getElementById(`${id}-section`);
        if(el) el.classList.add('active');
    }

    initializeDashboard();
});