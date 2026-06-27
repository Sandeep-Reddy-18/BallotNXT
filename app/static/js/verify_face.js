const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('statusMessage');

navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    video.srcObject = stream;
  })
  .catch(err => {
    statusEl.textContent = "Error accessing camera: " + err.message + ". Please ensure camera is enabled and allowed.";
    console.error("Camera access error:", err);
  });

function captureAndSend() {
  const userId = document.getElementById('userId').value;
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