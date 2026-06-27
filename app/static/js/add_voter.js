
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
}

const epicIdInput = document.getElementById('epicIdInput');
const nameInput = document.getElementById('nameInput');
const dateOfBirthInput = document.getElementById('dateOfBirthInput');
const genderInput = document.getElementById('genderInput');
const mobileNumberInput = document.getElementById('mobileNumberInput');
const addressInput = document.getElementById('addressInput');
const biometricInput = document.getElementById('biometricInput');
const faceInput = document.getElementById('faceInput');
const submitButton = document.getElementById('submitButton');
const statusMessage = document.getElementById('statusMessage');

submitButton.addEventListener('click', () => {
    const epicId = epicIdInput.value;
    const name = nameInput.value;
    const dateOfBirth = dateOfBirthInput.value;
    const gender = genderInput.value;
    const mobileNumber = mobileNumberInput.value;
    const address = addressInput.value;
    const biometric = biometricInput.value;
    const face = faceInput.value;

    

    const payload = {
        epicId:epicId,
        name:name,
        dateOfBirth:dateOfBirth,
        gender:gender,
        mobileNumber:mobileNumber,
        address:address,
        biometric:biometric,
        face:face
    }
    const csrfToken = getCookie('csrf_access_token');
    const accessToken = localStorage.getItem('accessToken');
    
    console.log('FFFFFFFFFFFFFFFFF');

    fetch('/api/voters/add_new', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken
        },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if(response.status == 401) {
            alert('Session expired.');
            window.location.href = '/login_new';
            throw new Error('Session expired...')
        }
        return response.json();
    })
    .then(data => {
        if(data.success) {
            statusMessage.textContent = `Success. ${data.message}`;
            epicIdInput.value = ''
            nameInput.value = ''
            dateOfBirthInput.value = ''
            genderInput.value = ''
            mobileNumberInput.value = ''
            addressInput.value = ''
            biometricInput.value = ''
            faceInput.value = ''
        }
        else {
            statusMessage.textContent = `Failed: ${data.message}`
        }
    })
})