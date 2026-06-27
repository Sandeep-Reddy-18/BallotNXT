const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('statusMessage');

// Request camera access
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    video.srcObject = stream;
  })
  .catch(err => {
    statusEl.textContent = "Error accessing camera: " + err.message + ". Please ensure camera is enabled and allowed.";
    console.error("Camera access error:", err);
  });

function startMultiCapture() {
  const userId = document.getElementById('userId').value;
  if (!userId) {
    alert("Please enter an ID first.");
    return;
  }

  const totalCaptures = 5;
  const delayBetween = 500; // 0.5 seconds
  let capturedImages = [];
  
  let count = 0;

//   progressBar.style.display = "block";
//   progressBar.value = 0;
//   progressBar.max = totalCaptures;
  statusEl.textContent = "Get ready... Please move your head slightly.";

  const interval = setInterval(() => {
    if (count >= totalCaptures) {
      clearInterval(interval);
      statusEl.textContent = "Processing images...";
      sendImages(userId, capturedImages);
      return;
    }
    
    // Update status for the user
    statusEl.textContent = `Capturing image ${count + 1} of ${totalCaptures}...`;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    if (canvas.width > 0 && canvas.height > 0) {
      const imageData = canvas.toDataURL('image/jpeg');
      capturedImages.push(imageData);
    } else {
      console.warn("Canvas is empty, skipping image capture.");
    }
    
    // progressBar.value = count + 1;
    count++;
  }, delayBetween);
}

function sendImages(userId, images) {
  console.log(userId);
  console.log(images);

  fetch('/api/auth/face-register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ user_id: userId, images: images })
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
    statusEl.textContent = data.message || "Registration completed.";
    // progressBar.style.display = "none";
  })
  .catch(error => {
    console.error("Error during registration:", error);
    statusEl.textContent = "Error: " + error.message;
    // progressBar.style.display = "none";
  });
}