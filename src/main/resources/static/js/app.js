const API_BASE = '/api/v1/hostel-students';

const studentModalEl = document.getElementById('studentModal');
const studentForm = document.getElementById('studentForm');
const studentIdInput = document.getElementById('studentId');
const studentNameInput = document.getElementById('studentName');
const roomNumberInput = document.getElementById('roomNumber');
const admissionDateInput = document.getElementById('admissionDate');
const totalFeesInput = document.getElementById('totalFees');
const feesPaidInput = document.getElementById('feesPaid');
const pendingFeesPreview = document.getElementById('pendingFeesPreview');

const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const openAddModalBtn = document.getElementById('openAddModalBtn');
const tableBody = document.getElementById('studentTableBody');
const tableTitle = document.getElementById('tableTitle');
const recordCount = document.getElementById('recordCount');
const alertBox = document.getElementById('alertBox');

let currentDisplayedStudents = [];

function getModalInstance() {
    return bootstrap.Modal.getOrCreateInstance(studentModalEl);
}

function updatePendingPreview() {
    const total = parseInt(totalFeesInput.value, 10) || 0;
    const paid = parseInt(feesPaidInput.value, 10) || 0;
    const pending = Math.max(0, total - paid);
    pendingFeesPreview.value = pending.toFixed(2);
}

totalFeesInput.addEventListener('input', updatePendingPreview);
feesPaidInput.addEventListener('input', updatePendingPreview);

function showAlert(message, type = 'success') {
    alertBox.textContent = message;
    alertBox.className = `alert alert-${type}`;
    alertBox.classList.remove('d-none');
    setTimeout(() => alertBox.classList.add('d-none'), 4000);
}

function resetForm() {
    studentForm.reset();
    studentIdInput.value = '';
    pendingFeesPreview.value = '0.00';
    formTitle.textContent = 'Add Hostel Student';
    submitBtn.textContent = 'Save Student';
}

openAddModalBtn.addEventListener('click', () => {
    resetForm();
    getModalInstance().show();
});

studentModalEl.addEventListener('hidden.bs.modal', resetForm);

async function fetchAndRender(url, title = 'Hostel Students') {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.message || `Request failed (${response.status})`);
        }
        const students = await response.json();
        tableTitle.textContent = title;
        renderTable(students);
    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

function renderTable(students) {
    currentDisplayedStudents = students;
    recordCount.textContent = `${students.length} record${students.length === 1 ? '' : 's'}`;

    if (students.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No records to display.</td></tr>';
        return;
    }

    tableBody.innerHTML = students.map(s => {
        const pendingVal = Number(s.pendingFees);
        const pendingClass = pendingVal > 0 ? 'pending-highlight' : 'paid-clear';
        return `
            <tr>
                <td>${s.studentId}</td>
                <td>${escapeHtml(s.studentName)}</td>
                <td>${escapeHtml(s.roomNumber)}</td>
                <td>${s.admissionDate}</td>
                <td class="text-end">${Number(s.feesPaid).toFixed(2)}</td>
                <td class="text-end ${pendingClass}">${pendingVal.toFixed(2)}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="editStudent(${s.studentId})">Edit</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteStudent(${s.studentId})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Create (POST) or Update (PUT) Student
studentForm.addEventListener('submit', async (e) => {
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

    const payload = {
        studentName,
        roomNumber,
        admissionDate,
        totalFees,
        feesPaid
    };

    const id = studentIdInput.value;
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE}/${id}` : API_BASE;

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.message || 'Failed to save student record');
        }

        const savedStudent = await response.json();
        getModalInstance().hide();
        showAlert(id ? 'Student updated successfully.' : 'Student added successfully.');

        if (id && currentDisplayedStudents.some(s => s.studentId === savedStudent.studentId)) {
            const updatedList = currentDisplayedStudents.map(s =>
                s.studentId === savedStudent.studentId ? savedStudent : s
            );
            renderTable(updatedList);
        } else {
            tableTitle.textContent = id ? 'Updated Student Record' : 'Newly Added Student';
            renderTable([savedStudent]);
        }
    } catch (error) {
        showAlert(error.message, 'danger');
    }
});

// Load single student into modal for editing
window.editStudent = async function (id) {
    try {
        const response = await fetch(`${API_BASE}/${id}`);
        if (!response.ok) {
            throw new Error('Failed to fetch student details');
        }
        const student = await response.json();
        studentIdInput.value = student.studentId;
        studentNameInput.value = student.studentName;
        roomNumberInput.value = student.roomNumber;
        admissionDateInput.value = student.admissionDate;
        totalFeesInput.value = Math.trunc(Number(student.totalFees));
        feesPaidInput.value = Math.trunc(Number(student.feesPaid));
        updatePendingPreview();

        formTitle.textContent = `Edit Student #${student.studentId}`;
        submitBtn.textContent = 'Update Student';
        getModalInstance().show();
    } catch (error) {
        showAlert(error.message, 'danger');
    }
};

// Delete student
window.deleteStudent = async function (id) {
    if (!confirm(`Are you sure you want to delete student ID ${id}?`)) {
        return;
    }
    try {
        const response = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.message || 'Failed to delete student');
        }
        showAlert('Student deleted successfully.');
        const remaining = currentDisplayedStudents.filter(s => s.studentId !== id);
        renderTable(remaining);
    } catch (error) {
        showAlert(error.message, 'danger');
    }
};

// Report 1: Pending Fees
document.getElementById('btnPendingReport').addEventListener('click', () => {
    fetchAndRender(`${API_BASE}/reports/pending-fees`, 'Report: Students with Pending Fees');
});

// Report 2: Room Occupants
document.getElementById('btnRoomReport').addEventListener('click', () => {
    const roomNo = document.getElementById('filterRoom').value.trim();
    if (!roomNo) {
        showAlert('Enter a room number to filter.', 'warning');
        return;
    }
    const params = new URLSearchParams({ roomNo });
    fetchAndRender(`${API_BASE}/reports/room?${params.toString()}`, `Report: Room ${roomNo}`);
});

// Report 3: Admissions Date Range
document.getElementById('btnDateReport').addEventListener('click', () => {
    const start = document.getElementById('filterStart').value;
    const end = document.getElementById('filterEnd').value;
    if (!start || !end) {
        showAlert('Select both start and end dates.', 'warning');
        return;
    }
    const params = new URLSearchParams({ start, end });
    fetchAndRender(`${API_BASE}/reports/admissions?${params.toString()}`, `Report: Admissions (${start} to ${end})`);
});

// Show All records only when clicking "All"
document.getElementById('btnShowAll').addEventListener('click', () => {
    document.getElementById('filterRoom').value = '';
    document.getElementById('filterStart').value = '';
    document.getElementById('filterEnd').value = '';
    fetchAndRender(API_BASE, 'All Hostel Students');
});