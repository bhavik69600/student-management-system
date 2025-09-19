const apiBaseUrl = 'http://localhost:5000/api/students';

const studentForm = document.getElementById('student-form');
const studentIdInput = document.getElementById('student-id');
const rollNoInput = document.getElementById('rollNo');
const nameInput = document.getElementById('name');
const divisionInput = document.getElementById('division');
const phoneNumberInput = document.getElementById('phoneNumber');
const emailInput = document.getElementById('email');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const studentTableBody = document.querySelector('#student-table tbody');
const searchInput = document.getElementById('search');
const formTitle = document.getElementById('form-title');

let students = [];
let isEditing = false;

async function fetchStudents() {
  try {
    const res = await fetch(apiBaseUrl);
    students = await res.json();
    displayStudents(students);
  } catch (error) {
    alert('Failed to fetch students');
  }
}

function displayStudents(studentsToDisplay) {
  studentTableBody.innerHTML = '';
  if (studentsToDisplay.length === 0) {
    studentTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No students found</td></tr>';
    return;
  }
  studentsToDisplay.forEach(student => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${student.rollNo}</td>
      <td>${student.name}</td>
      <td>${student.division}</td>
      <td>${student.phoneNumber}</td>
      <td>${student.email}</td>
      <td class="actions">
        <button class="edit-btn" data-id="${student._id}">Edit</button>
        <button class="delete-btn" data-id="${student._id}">Delete</button>
      </td>
    `;
    studentTableBody.appendChild(tr);
  });
}

function clearForm() {
  studentIdInput.value = '';
  rollNoInput.value = '';
  nameInput.value = '';
  divisionInput.value = '';
  phoneNumberInput.value = '';
  emailInput.value = '';
  isEditing = false;
  submitBtn.textContent = 'Add Student';
  formTitle.textContent = 'Add New Student';
  cancelBtn.classList.add('hidden');
}

studentForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const studentData = {
    rollNo: rollNoInput.value.trim(),
    name: nameInput.value.trim(),
    division: divisionInput.value.trim(),
    phoneNumber: phoneNumberInput.value.trim(),
    email: emailInput.value.trim(),
  };

  if (isEditing) {
    // Update student
    try {
      const res = await fetch(`${apiBaseUrl}/${studentIdInput.value}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentData),
      });
      if (!res.ok) throw new Error('Failed to update student');
      await fetchStudents();
      clearForm();
    } catch (error) {
      alert(error.message);
    }
  } else {
    // Add new student
    try {
      const res = await fetch(apiBaseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentData),
      });
      if (!res.ok) throw new Error('Failed to add student');
      await fetchStudents();
      clearForm();
    } catch (error) {
      alert(error.message);
    }
  }
});

studentTableBody.addEventListener('click', async (e) => {
  if (e.target.classList.contains('edit-btn')) {
    const id = e.target.dataset.id;
    const student = students.find(s => s._id === id);
    if (student) {
      studentIdInput.value = student._id;
      rollNoInput.value = student.rollNo;
      nameInput.value = student.name;
      divisionInput.value = student.division;
      phoneNumberInput.value = student.phoneNumber;
      emailInput.value = student.email;
      isEditing = true;
      submitBtn.textContent = 'Update Student';
      formTitle.textContent = 'Edit Student';
      cancelBtn.classList.remove('hidden');
    }
  } else if (e.target.classList.contains('delete-btn')) {
    const id = e.target.dataset.id;
    if (confirm('Are you sure you want to delete this student?')) {
      try {
        const res = await fetch(`${apiBaseUrl}/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete student');
        await fetchStudents();
      } catch (error) {
        alert(error.message);
      }
    }
  }
});

cancelBtn.addEventListener('click', () => {
  clearForm();
});

searchInput.addEventListener('input', () => {
  const query = searchInput.value.toLowerCase();
  const filteredStudents = students.filter(student =>
    student.rollNo.toLowerCase().includes(query) ||
    student.name.toLowerCase().includes(query) ||
    student.division.toLowerCase().includes(query) ||
    student.email.toLowerCase().includes(query)
  );
  displayStudents(filteredStudents);
});

// Initial fetch
fetchStudents();
