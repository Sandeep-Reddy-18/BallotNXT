document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements ---
    const officialBtn = document.getElementById('official-btn');
    const voterBtn = document.getElementById('voter-btn');
    const passwordField = document.getElementById('password-field');
    const passwordLabel = document.getElementById('password-label');
    const textlabel = document.getElementById('textlabel');
    const textField = document.getElementById('text');
    const passfield = document.getElementById('password');
    const form = document.querySelector('form');
    const statusMessage = document.getElementById('statusMessage');
    const simulateBtn = document.getElementById('simulate-btn');
    
    let currentRole = 'voter'; // Default state

    // --- 1. UI HELPERS (Styles & Toggles) ---

    function showGlassToast(title, message, color="green") {
        const container = document.getElementById('toastContainer');
        // Create container if it doesn't exist (safety check)
        if (!container) {
            console.error("Toast container missing in HTML");
            return;
        }

        const toast = document.createElement('div');
        toast.className = 'toast glass';
        toast.id = 'glassToast';
        
        if (color === "red") {
            toast.style.backgroundColor = 'rgba(255, 0, 0, 0.6)';
        } else {
            toast.style.backgroundColor = 'rgba(0, 255, 0, 0.6)';
        }

        toast.innerHTML = `
          <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
          </div>
          <button class="toast-close" onclick="this.parentElement.remove()">&cross;</button>
        `;
      
        container.appendChild(toast);
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 200);
        }, 5000);
    }

    function setActive(role) {
        currentRole = role;

        if (role === 'official') {
            officialBtn.classList.add('active');
            voterBtn.classList.remove('active');
            passfield.removeAttribute('required');
            textlabel.innerText = 'ECI ID*';
            textField.setAttribute('placeholder', 'Enter your ECI ID*');
            passwordField.style.display = 'none';
            passwordLabel.style.display = 'none';
        } else {
            voterBtn.classList.add('active');
            officialBtn.classList.remove('active');
            passfield.setAttribute('required', 'true');
            textlabel.innerText = 'EPIC ID*';
            textField.setAttribute('placeholder', 'Enter your EPIC ID*');
            passwordField.style.display = 'block';
            passwordLabel.style.display = 'block';
        }
    }

    function redirectToDashboard(department) {
        console.log("Redirecting to:", department);
        switch(department) {
            case 'Admin':
                window.location.href = '/admin/dashboard';
                break;
            case 'BLO':
                window.location.href = '/blo/verify';
                break;
            case 'PO':
                window.location.href = '/po/add-biometrics';
                break;
            case 'Voter':
                window.location.href = '/voter/dashboard';
                break;
            default:
                showGlassToast('Error', 'Login Successful, but no Dashboard assigned.', 'red');
        }
    }

    // --- 2. OFFICIAL LOGIN (Biometric/QR) ---

    function startOfficialLogin() {
        if(!textField.value) {
            showGlassToast('Input Required', 'Please enter your ECI ID.', 'red');
            return;
        }

        const payload = {
            user_type : "employee",
            user_id: textField.value
        };

        statusMessage.textContent = 'Initiating transaction...';

        fetch('/api/auth/get-transaction-id', { 
            method: 'POST', 
            headers: { 'Content-Type':'application/json'}, 
            body:JSON.stringify(payload) 
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const transactionId = data.transaction_id;
                statusMessage.innerHTML = 'Scan QR Code or Open App...<br><span style="font-size:0.8em; opacity:0.7">Waiting for biometric scan...</span>';
                
                // Deep link trigger (if on mobile)
                window.location.href = `ballotnxt://login?transaction_id=${transactionId}`;
                
                showGlassToast('Transaction Started', 'Please scan fingerprint.', 'green');
                pollForLoginStatus(transactionId);
            } else {
                statusMessage.textContent = 'Error: ' + data.message;
                showGlassToast('Error', data.message, 'red');
            }
        })
        .catch(err => showGlassToast('Network Error', err.message, 'red'));
    }

    function pollForLoginStatus(transactionId) {
        const intervalId = setInterval(() => {
            fetch(`/api/auth/transaction-status/${transactionId}`)
                .then(response => response.json())
                .then(data => {
                    if (data.status === 'success') {
                        clearInterval(intervalId);
                        showGlassToast('Login Success', 'Biometrics Verified. Redirecting...', 'green');
                        statusMessage.textContent = 'Success! Redirecting...';
                        setTimeout(() => {
                            redirectToDashboard(data.department);
                        }, 2000); 
                    } else if (data.status === 'failed') {
                        clearInterval(intervalId);
                        showGlassToast('Login Failed', `Error: ${data.message}`, 'red');
                        statusMessage.textContent = 'Login Failed.';
                    }
                });
        }, 3000); // Poll every 3 seconds
    }

    // --- 3. VOTER LOGIN (Password) ---

    function startVoterLogin() {
        const epicId = textField.value;
        const password = passfield.value;

        if(!epicId || !password) {
            showGlassToast('Missing Info', 'Please enter EPIC ID and Password.', 'red');
            return;
        }

        const payload = {
            epic_id: epicId,
            password: password
        };

        fetch('/api/auth/voter-login', {
            method: 'POST',
            headers: { 'Content-Type':'application/json' },
            body: JSON.stringify(payload)
        })
        .then(response => response.json())
        .then(data => {
            if(data.success) {
                showGlassToast('Login Success', 'Redirecting...', 'green');
                redirectToDashboard('Voter');
            }
            else {
                showGlassToast('Login Failed', data.message || 'Invalid Credentials', 'red');
            }
        })
        .catch(err => showGlassToast('Network Error', 'Could not connect to server.', 'red'));
    }

    // --- 4. DEMO / SIMULATE LOGIN (Bypass) ---

    function startDemoLogin() {
        const userId = textField.value;

        if (!userId) {
            showGlassToast('Input Required', 'Please enter an ID to simulate.', 'red');
            return;
        }

        // Map UI role to backend user_type
        // 'official' in UI -> 'employee' in backend
        const type = (currentRole === 'official') ? 'employee' : 'voter';

        const payload = {
            user_type: type,
            user_id: userId
        };

        if(statusMessage) {
            statusMessage.style.display = 'block';
            statusMessage.textContent = 'Simulating Login...';
        }

        fetch('/api/auth/demo-login', { 
            method: 'POST', 
            headers: { 'Content-Type':'application/json'}, 
            body: JSON.stringify(payload) 
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showGlassToast('Demo Success', 'Bypassing security...', 'green');
                setTimeout(() => {
                    redirectToDashboard(data.department);
                }, 1000);
            } else {
                showGlassToast('Demo Failed', data.message, 'red');
                if(statusMessage) statusMessage.textContent = data.message;
            }
        })
        .catch(err => {
            console.error(err);
            showGlassToast('Error', 'Server connection failed', 'red');
        });
    }

    // --- 5. EVENT LISTENERS ---

    officialBtn.addEventListener('click', () => setActive('official'));
    voterBtn.addEventListener('click', () => setActive('voter'));

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (currentRole === 'official') {
            startOfficialLogin();
        } else {
            startVoterLogin();
        }
    });

    if(simulateBtn) {
        simulateBtn.addEventListener('click', (event) => {
            event.preventDefault();
            startDemoLogin();
        });
    }

    // Initialize UI
    setActive(currentRole);
});

document.addEventListener('DOMContentLoaded', function() {
    // Get the modal
    var modal = document.getElementById("infoModal");

    // Get the button that opens the modal
    var btn = document.getElementById("info-icon");

    // Get the <span> element that closes the modal
    var span = document.getElementsByClassName("close-btn")[0];

    // When the user clicks the icon, open the modal 
    btn.onclick = function() {
      modal.style.display = "block";
    }

    // When the user clicks on <span> (x), close the modal
    span.onclick = function() {
      modal.style.display = "none";
    }

    // When the user clicks anywhere outside of the modal, close it
    window.onclick = function(event) {
      if (event.target == modal) {
        modal.style.display = "none";
      }
    }
});