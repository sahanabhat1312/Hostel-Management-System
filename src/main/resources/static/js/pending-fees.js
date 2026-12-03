const API_BASE = '/api/v1/hostel-students';

const pendingTableBody = document.getElementById('pendingTableBody');
const reportTitle = document.getElementById('reportTitle');
const recordCount = document.getElementById('recordCount');
const alertBox = document.getElementById('alertBox');

document.addEventListener('DOMContentLoaded', loadAllPendingFees);

function showAlert(message, type = 'warning') {
    alertBox.textContent = message;
    alertBox.className = `alert alert-${type}`;
    alertBox.classList.remove('d-none');
    setTimeout(() => alertBox.classList.add('d-none'), 4000);
}

function renderPendingTable(students, title) {
    reportTitle.textContent = title;
    recordCount.textContent = `${students.length} record${students.length === 1 ? '' : 's'}`;

    if (students.length === 0) {
        pendingTableBody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No pending fee records found.</td></tr>';
        return;
    }

    pendingTableBody.innerHTML = students.map(s => {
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
            </tr>
        `;
    }).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 1. View All Pending Fees Details
async function loadAllPendingFees() {
    try {
        const response = await fetch(`${API_BASE}/reports/pending-fees`);
        if (!response.ok) {
            throw new Error('Failed to load pending fees report');
        }
        const students = await response.json();
        renderPendingTable(students, 'All Students with Pending Fees');
    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

document.getElementById('btnViewAllPending').addEventListener('click', () => {
    document.getElementById('searchStudentId').value = '';
    document.getElementById('dateFrom').value = '';
    document.getElementById('dateTo').value = '';
    loadAllPendingFees();
});

// 2. Search Pending Fees by Student ID
document.getElementById('btnById').addEventListener('click', async () => {
    const id = document.getElementById('searchStudentId').value.trim();
    if (!id) {
        showAlert('Please enter a Student ID.');
        return;
    }
    try {
        const response = await fetch(`${API_BASE}/${id}`);
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.message || `Student ID ${id} not found`);
        }
        const student = await response.json();
        if (Number(student.pendingFees) <= 0) {
            renderPendingTable([], `Pending Fees for Student ID #${id}`);
            showAlert(`Student ID #${id} (${student.studentName}) has no pending fees.`, 'info');
            return;
        }
        renderPendingTable([student], `Pending Fees for Student ID #${id}`);
    } catch (error) {
        showAlert(error.message, 'danger');
    }
});

// 3. Filter Pending Fees by Admission Date Range (From - To)
document.getElementById('btnByDateRange').addEventListener('click', async () => {
    const start = document.getElementById('dateFrom').value;
    const end = document.getElementById('dateTo').value;
    if (!start || !end) {
        showAlert('Please select both From and To dates.');
        return;
    }
    try {
        const params = new URLSearchParams({ start, end });
        const response = await fetch(`${API_BASE}/reports/admissions?${params.toString()}`);
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.message || 'Failed to fetch date range report');
        }
        const students = await response.json();
        const pendingOnly = students.filter(s => Number(s.pendingFees) > 0);
        renderPendingTable(pendingOnly, `Pending Fees (${start} to ${end})`);
    } catch (error) {
        showAlert(error.message, 'danger');
    }
});