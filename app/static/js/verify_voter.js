// verify_voter.js (For BLO)

const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const verifyBtn = document.getElementById('verify-voter');
const statusEl = document.getElementById('facestatusMessage');
const textField = document.getElementById('textfield');

// 1. Camera Init
navigator.mediaDevices.getUserMedia({ video: true }).then(s => video.srcObject = s);

// 2. Verify Logic
async function captureAndSend() {
    const epicId = textField.value;
    if (!epicId) return alert("Enter EPIC ID");

    statusEl.innerText = "Scanning Face...";
    
    // Capture 1 Image
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = canvas.toDataURL('image/jpeg');

    try {
        const res = await fetch('/api/auth/face-check', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: epicId, image: imageData })
        });
        
        const data = await res.json();
        
        // --- VISUAL FEEDBACK (Checkmark/Cross) ---
        const scannerLine = document.getElementById('scannerLine');
        
        if (data.message.includes("Verified")) {
            statusEl.innerHTML = `<span style="color:#28a745; font-size: 1.2rem;"><i class="fa-solid fa-circle-check"></i> FACE MATCHED (${data.score.toFixed(3)})</span>`;
            scannerLine.style.background = "#28a745"; // Green Scan Line
            scannerLine.style.boxShadow = "0 0 15px #28a745";
        } else {
            statusEl.innerHTML = `<span style="color:#dc3545; font-size: 1.2rem;"><i class="fa-solid fa-circle-xmark"></i> MISMATCH (${data.score.toFixed(3)})</span>`;
            scannerLine.style.background = "#dc3545"; // Red Scan Line
            scannerLine.style.boxShadow = "0 0 15px #dc3545";
        }

    } catch (err) {
        statusEl.innerText = "System Error";
        console.error(err);
    }
}

// 3. Biometric Trigger (App Link)
// This should technically call an endpoint to check if the fingerprint on file matches a live scan
// For the demo, use your existing 'startOfficialLogin' logic but repurposed for "Verification"