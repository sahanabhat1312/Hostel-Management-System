const API_BASE = '/api/v1/hostel-students';

const addStudentForm = document.getElementById('addStudentForm');
const studentNameInput = document.getElementById('studentName');
const roomNumberInput = document.getElementById('roomNumber');
const admissionDateInput = document.getElementById('admissionDate');
const totalFeesInput = document.getElementById('totalFees');
const feesPaidInput = document.getElementById('feesPaid');
const pendingFeesPreview = document.getElementById('pendingFeesPreview');
const alertBox = document.getElementById('alertBox');

function updatePendingPreview() {
    const total = parseInt(totalFeesInput.value, 10) || 0;
    const paid = parseInt(feesPaidInput.value, 10) || 0;
    const pending = Math.max(0, total - paid);
    pendingFeesPreview.value = pending.toFixed(2);
}

totalFeesInput.addEventListener('input', updatePendingPreview);
feesPaidInput.addEventListener('input', updatePendingPreview);

document.getElementById('resetBtn').addEventListener('click', () => {
    pendingFeesPreview.value = '0.00';
});

function showAlert(message, type = 'success') {
    alertBox.textContent = message;
    alertBox.className = `alert alert-${type}`;
    alertBox.classList.remove('d-none');
    setTimeout(() => alertBox.classList.add('d-none'), 4000);
}

addStudentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const studentName = studentNameInput.value.trim();
    const roomNumber = roomNumberInput.value.trim();
    const admissionDate = admissionDateInput.value;
    const totalFeesRaw = totalFeesInput.value.trim();
    const feesPaidRaw = feesPaidInput.value.trim();

    if (!studentName || !roomNumber || !admissionDate || !totalFeesRaw || !feesPaidRaw) {
        showAlert('All fields are required.', 'danger');
        return;
    }
    if (!/^[A-Za-z ]{1,100}$/.test(studentName)) {
        showAlert('Student name must contain letters (A-Z) and spaces only.', 'danger');
        return;
    }
    if (!/^[0-9]{1,10}$/.test(roomNumber)) {
        showAlert('Room number must contain digits (0-9) only.', 'danger');
        return;
    }
    if (!/^[0-9]+$/.test(totalFeesRaw) || !/^[0-9]+$/.test(feesPaidRaw)) {
        showAlert('Total fees and fees paid must contain digits (0-9) only.', 'danger');
        return;
    }

    const totalFees = parseInt(totalFeesRaw, 10);
    const feesPaid = parseInt(feesPaidRaw, 10);

    if (feesPaid > totalFees) {
        showAlert('Fees paid cannot exceed total fees.', 'danger');
        return;
    }

    try {
        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                studentName,
                roomNumber,
                admissionDate,
                totalFees,
                feesPaid
            })
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.message || 'Failed to add student record');
        }

        const saved = await response.json();
        showAlert(`Student "${saved.studentName}" (ID: ${saved.studentId}) stored successfully!`);
        addStudentForm.reset();
        pendingFeesPreview.value = '0.00';
    } catch (error) {
        showAlert(error.message, 'danger');
    }
});