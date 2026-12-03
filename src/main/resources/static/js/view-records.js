const API_BASE = '/api/v1/hostel-students';

const recordsTableBody = document.getElementById('recordsTableBody');
const recordCount = document.getElementById('recordCount');
const alertBox = document.getElementById('alertBox');

const editModalEl = document.getElementById('editModal');
const editStudentForm = document.getElementById('editStudentForm');
const editStudentId = document.getElementById('editStudentId');
const editStudentName = document.getElementById('editStudentName');
const editRoomNumber = document.getElementById('editRoomNumber');
const editAdmissionDate = document.getElementById('editAdmissionDate');
const editTotalFees = document.getElementById('editTotalFees');
const editFeesPaid = document.getElementById('editFeesPaid');
const editPendingPreview = document.getElementById('editPendingPreview');
const editModalTitle = document.getElementById('editModalTitle');

document.addEventListener('DOMContentLoaded', loadRecords);

function getModal() {
    return bootstrap.Modal.getOrCreateInstance(editModalEl);
}

function updateEditPreview() {
    const total = parseInt(editTotalFees.value, 10) || 0;
    const paid = parseInt(editFeesPaid.value, 10) || 0;
    editPendingPreview.value = Math.max(0, total - paid).toFixed(2);
}

editTotalFees.addEventListener('input', updateEditPreview);
editFeesPaid.addEventListener('input', updateEditPreview);

function showAlert(message, type = 'success') {
    alertBox.textContent = message;
    alertBox.className = `alert alert-${type}`;
    alertBox.classList.remove('d-none');
    setTimeout(() => alertBox.classList.add('d-none'), 4000);
}

async function loadRecords() {
    try {
        const response = await fetch(API_BASE);
        if (!response.ok) {
            throw new Error('Failed to load student records');
        }
        const students = await response.json();
        recordCount.textContent = `${students.length} record${students.length === 1 ? '' : 's'}`;

        if (students.length === 0) {
            recordsTableBody.innerHTML = '<tr><td colspan="8" class="text-center text-muted py-4">No student records found.</td></tr>';
            return;
        }

        recordsTableBody.innerHTML = students.map(s => {
            const pendingVal = Number(s.pendingFees);
            const pendingClass = pendingVal > 0 ? 'pending-highlight' : 'paid-clear';
            return `
                <tr>
                    <td>${s.studentId}</td>
                    <td>${escapeHtml(s.studentName)}</td>
                    <td>${escapeHtml(s.roomNumber)}</td>
                    <td>${s.admissionDate}</td>
                    <td class="text-end">${Number(s.totalFees).toFixed(2)}</td>
                    <td class="text-end">${Number(s.feesPaid).toFixed(2)}</td>
                    <td class="text-end ${pendingClass}">${pendingVal.toFixed(2)}</td>
                    <td class="text-center">
                        <button class="btn btn-sm btn-outline-primary me-1" onclick="openEdit(${s.studentId})">Edit</button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteRecord(${s.studentId})">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

window.openEdit = async function (id) {
    try {
        const response = await fetch(`${API_BASE}/${id}`);
        if (!response.ok) {
            throw new Error('Failed to fetch student details');
        }
        const student = await response.json();
        editStudentId.value = student.studentId;
        editStudentName.value = student.studentName;
        editRoomNumber.value = student.roomNumber;
        editAdmissionDate.value = student.admissionDate;
        editTotalFees.value = Math.trunc(Number(student.totalFees));
        editFeesPaid.value = Math.trunc(Number(student.feesPaid));
        updateEditPreview();

        editModalTitle.textContent = `Edit Student #${student.studentId}`;
        getModal().show();
    } catch (error) {
        showAlert(error.message, 'danger');
    }
};

editStudentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = editStudentId.value;
    const studentName = editStudentName.value.trim();
    const roomNumber = editRoomNumber.value.trim();
    const admissionDate = editAdmissionDate.value;
    const totalFeesRaw = editTotalFees.value.trim();
    const feesPaidRaw = editFeesPaid.value.trim();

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
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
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
            throw new Error(errData.message || 'Failed to update student');
        }

        getModal().hide();
        showAlert('Student record updated successfully.');
        loadRecords();
    } catch (error) {
        showAlert(error.message, 'danger');
    }
});

window.deleteRecord = async function (id) {
    if (!confirm(`Are you sure you want to delete student ID ${id}?`)) {
        return;
    }
    try {
        const response = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.message || 'Failed to delete student');
        }
        showAlert('Student record deleted successfully.');
        loadRecords();
    } catch (error) {
        showAlert(error.message, 'danger');
    }
};