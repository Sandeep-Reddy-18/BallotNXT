const textField = document.getElementById('textfield');
const biostatusMessage = document.getElementById('biostatusMessage');
const bioButton = document.getElementById('bioButton');

const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('facestatusMessage');

let bio=0;
let face=0;

navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    video.srcObject = stream;
  })
  .catch(err => {
    statusEl.textContent = "Error accessing camera: " + err.message + ". Please ensure camera is enabled and allowed.";
    console.error("Camera access error:", err);
  });

function captureAndSend() {
  const userId = textField.value;
  if (!userId) {
    alert("Please enter an ID.");
    return;
  }
  
  statusEl.textContent = "Capturing and verifying...";

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  let imageData = '';
  if (canvas.width > 0 && canvas.height > 0) {
    imageData = canvas.toDataURL('image/jpeg');
  } else {
    statusEl.textContent = "Cannot capture image: Canvas is empty.";
    console.error("Canvas is empty during capture.");
    return;
  }

  fetch('/api/auth/face-check', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ user_id: userId, image: imageData })
  })
  .then(response => {
    if (!response.ok) {
      return response.json().then(errorData => {
        throw new Error(errorData.message || `Server error: ${response.status}`);
      });
    }
    return response.json();
  })
  .then(data => {
    // --- CHANGED: Displaying the score from the backend for more detail ---
    let message = data.message || "Check complete.";
    if (data.score !== undefined) {
        face=1;
      // The score is the distance; smaller is better.
      message += ` (Similarity Score: ${data.score.toFixed(3)})`;
    }
    statusEl.textContent = message;
  })
  .catch(error => {
    console.error("Error during check:", error);
    statusEl.textContent = "Error: " + error.message;
  });
}

function startOfficialLogin() {
    const payload = {
        user_type : "voter",
        user_id: textField.value
    }
    fetch('/api/auth/get-transaction-id', { method: 'POST', headers: { 'Content-Type':'application/json'}, body:JSON.stringify(payload) })
        .then(response => response.json())
        .then(data => {
            console.log()
            if (data.success) {
                const transactionId = data.transaction_id;
                biostatusMessage.textContent = 'Please follow instructions in the BallotNXT app...';

                window.location.href = `ballotnxt://login?transaction_id=${transactionId}`;
                
                pollForLoginStatus(transactionId);
            } else {
                biostatusMessage.textContent = 'Error: Could not start login process.';
            }
        });
}

function pollForLoginStatus(transactionId) {
    const intervalId = setInterval(() => {
        fetch(`/api/auth/transaction-status/${transactionId}`)
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    clearInterval(intervalId);
                    biostatusMessage.textContent = 'Finger matched';
                    showGlassToast('Finder meatched', 'green');
                    bio=1;
                    // biostatusMessage.className = 'success';
                    setTimeout(() => {
                        // redirectToDashboard(data.department);
                    }, 3000); 
                    // redirectToDashboard(data.department);
                } else if (data.status === 'failed') {
                    clearInterval(intervalId);
                    showGlassToast(' Failed', `Error: ${data.message}`, 'red');
                    biostatusMessage.textContent = ` failed: ${data.message}`;
                    // statusMessage.className = 'error';
                }
            });
    }, 3000); //Every 3 seconds
}

function showGlassToast(title, message, color="green") {
        const container = document.getElementsByTagName('body')[0];
        const toast = document.createElement('div');
        toast.className = 'toast glass';
        toast.id = 'glassToast';
        if (color === "red"){
          toast.style.backgroundColor = 'rgba(255, 0, 0, 0.6)';
        }
        else{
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

bioButton.addEventListener('click', () => {
    startOfficialLogin();
})

const veri = document.getElementById('verify-voter');
veri.addEventListener('click', () =>{
    console.log(face);
    console.log(bio);
    if(!face || !bio) {
        alert('Biometrics and Face ID must match.');
    }
    else {
        const payload = {
            user_id:textField.value
        }
        fetch('/api/voters/vee', { method: 'POST', headers: { 'Content-Type':'application/json'}, body:JSON.stringify(payload) })
        .then(response => response.json())
        .then(data => {
            console.log(data);
        })
    }
})