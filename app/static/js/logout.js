function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
}

const csrfToken = getCookie('csrf_access_token');

fetch('/api/auth/logout', {
    method: 'POST',
    headers: {
        'X-CSRF-TOKEN': csrfToken
    }
})
.then(response => response.json())
.then(data => {
    if (data.success) {
        window.location.href = '/login';
    } else {
        alert('Logout failed. Please try again.');
    }
})
.catch(error => {
    console.error('Logout Error:', error);
    alert('An error occurred during logout.');
});