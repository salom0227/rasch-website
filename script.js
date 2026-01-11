// Global variables
let allStudents = [];
let allItems = [];

// DOM Elements
const fileInput = document.getElementById('fileInput');
const fileName = document.getElementById('fileName');
const uploadBtn = document.getElementById('uploadBtn');
const loading = document.getElementById('loading');
const results = document.getElementById('results');

// Filter elements
const searchStudent = document.getElementById('searchStudent');
const gradeFilter = document.getElementById('gradeFilter');
const clearFilters = document.getElementById('clearFilters');
const searchItem = document.getElementById('searchItem');

// Table elements
const studentsTableBody = document.getElementById('studentsTableBody');
const itemsTableBody = document.getElementById('itemsTableBody');
const studentCount = document.getElementById('studentCount');
const itemCount = document.getElementById('itemCount');
const noStudentsFound = document.getElementById('noStudentsFound');
const noItemsFound = document.getElementById('noItemsFound');

// Event Listeners
fileInput.addEventListener('change', handleFileSelect);
uploadBtn.addEventListener('click', handleUpload);
searchStudent.addEventListener('input', filterStudents);
gradeFilter.addEventListener('change', filterStudents);
clearFilters.addEventListener('click', clearAllFilters);
searchItem.addEventListener('input', filterItems);

// File selection handler
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        fileName.textContent = file.name;
        uploadBtn.disabled = false;
    } else {
        fileName.textContent = 'Fayl tanlash';
        uploadBtn.disabled = true;
    }
}

// Upload handler
async function handleUpload() {
    const file = fileInput.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    uploadBtn.disabled = true;
    loading.style.display = 'flex';

    try {
        const response = await fetch('https://api.neoinsurance.uz/api/rasch-model/excel-import', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Server xatosi');
        }

        const data = await response.json();
        displayResults(data);

    } catch (error) {
        console.error('Xato:', error);
        alert('Xatolik yuz berdi: ' + error.message);
    } finally {
        loading.style.display = 'none';
        uploadBtn.disabled = false;
    }
}

// Display results
function displayResults(data) {
    allStudents = data.students || [];
    allItems = data.items || [];

    results.style.display = 'block';
    
    // Display students
    renderStudentsTable(allStudents);
    
    // Display items
    renderItemsTable(allItems);

    // Update counts
    studentCount.textContent = `${allStudents.length} ta`;
    itemCount.textContent = `${allItems.length} ta`;
}

// Render students table
function renderStudentsTable(students) {
    if (students.length === 0) {
        studentsTableBody.innerHTML = '';
        noStudentsFound.style.display = 'block';
        return;
    }

    noStudentsFound.style.display = 'none';
    
    studentsTableBody.innerHTML = students.map((student, index) => `
        <tr>
            <td style="text-align: center;">${index + 1}</td>
            <td><strong>${escapeHtml(student.name)}</strong></td>
            <td>${getAbilityBadge(student.ability)}</td>
            <td>${student.z_score.toFixed(2)}</td>
            <td><strong>${student.t_score.toFixed(2)}</strong></td>
            <td>${getGradeBadge(student.grade)}</td>
        </tr>
    `).join('');
}

// Render items table
function renderItemsTable(items) {
    if (items.length === 0) {
        itemsTableBody.innerHTML = '';
        noItemsFound.style.display = 'block';
        return;
    }

    noItemsFound.style.display = 'none';
    
    itemsTableBody.innerHTML = items.map((item, index) => `
        <tr>
            <td style="text-align: center;">${index + 1}</td>
            <td><strong>${escapeHtml(item.item)}</strong></td>
            <td>${getDifficultyBadge(item.difficulty)}</td>
            <td>${item.correct_count}</td>
            <td>${getPercentBadge(item.correct_percent)}</td>
        </tr>
    `).join('');
}

// Filter students
function filterStudents() {
    const searchTerm = searchStudent.value.toLowerCase();
    const gradeValue = gradeFilter.value;

    const filtered = allStudents.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm);
        const matchesGrade = !gradeValue || student.grade === gradeValue;
        return matchesSearch && matchesGrade;
    });

    renderStudentsTable(filtered);
}

// Filter items
function filterItems() {
    const searchTerm = searchItem.value.toLowerCase();

    const filtered = allItems.filter(item => {
        return item.item.toLowerCase().includes(searchTerm);
    });

    renderItemsTable(filtered);
}

// Clear all filters
function clearAllFilters() {
    searchStudent.value = '';
    gradeFilter.value = '';
    searchItem.value = '';
    
    renderStudentsTable(allStudents);
    renderItemsTable(allItems);
}

// Get ability badge
function getAbilityBadge(ability) {
    let colorClass = '';
    
    if (ability > 2) {
        colorClass = 'badge-ability-high';
    } else if (ability > 1) {
        colorClass = 'badge-ability-good';
    } else if (ability > 0) {
        colorClass = 'badge-ability-medium';
    } else if (ability > -1) {
        colorClass = 'badge-ability-low';
    } else {
        colorClass = 'badge-ability-verylow';
    }
    
    return `<span class="badge ${colorClass}">${ability.toFixed(3)}</span>`;
}

// Get grade badge
function getGradeBadge(grade) {
    const gradeMap = {
        'A+': 'badge-grade-aplus',
        'A': 'badge-grade-a',
        'B+': 'badge-grade-bplus',
        'B': 'badge-grade-b',
        'C+': 'badge-grade-cplus',
        'C': 'badge-grade-c',
        'NC': 'badge-grade-nc'
    };
    
    const colorClass = gradeMap[grade] || 'badge-grade-nc';
    return `<span class="badge ${colorClass}">${escapeHtml(grade)}</span>`;
}

// Get difficulty badge
function getDifficultyBadge(difficulty) {
    let colorClass = '';
    
    if (difficulty > 1) {
        colorClass = 'badge-difficulty-hard';
    } else if (difficulty > 0) {
        colorClass = 'badge-difficulty-medium';
    } else if (difficulty > -1) {
        colorClass = 'badge-difficulty-easy';
    } else {
        colorClass = 'badge-difficulty-veryeasy';
    }
    
    return `<span class="badge ${colorClass}">${difficulty.toFixed(3)}</span>`;
}

// Get percent badge
function getPercentBadge(percent) {
    return `<span class="badge badge-percent">${percent.toFixed(1)}%</span>`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Demo data for testing (remove in production)
function loadDemoData() {
    const demoData = {
        "students": [
            {"name": "STUDENT1", "ability": 4.618, "z_score": 3.37, "t_score": 83.68, "grade": "A+"},
            {"name": "STUDENT2", "ability": 3.886, "z_score": 2.74, "t_score": 77.41, "grade": "A+"},
            {"name": "STUDENT3", "ability": 3.441, "z_score": 2.36, "t_score": 73.59, "grade": "A+"},
            {"name": "STUDENT4", "ability": 2.851, "z_score": 1.85, "t_score": 68.53, "grade": "A"},
            {"name": "STUDENT5", "ability": 2.433, "z_score": 1.49, "t_score": 64.94, "grade": "B+"},
            {"name": "STUDENT6", "ability": 1.81, "z_score": 0.96, "t_score": 59.6, "grade": "B"},
            {"name": "STUDENT7", "ability": 1.318, "z_score": 0.54, "t_score": 55.38, "grade": "B"},
            {"name": "STUDENT8", "ability": 0.682, "z_score": -0.01, "t_score": 49.92, "grade": "C"},
            {"name": "STUDENT9", "ability": 0.187, "z_score": -0.43, "t_score": 45.68, "grade": "NC"},
            {"name": "STUDENT10", "ability": -0.514, "z_score": -1.03, "t_score": 39.66, "grade": "NC"}
        ],
        "items": [
            {"item": "Q1", "difficulty": -1.96, "correct_count": 449, "correct_percent": 89.8},
            {"item": "Q2", "difficulty": -2.417, "correct_count": 465, "correct_percent": 93.0},
            {"item": "Q3", "difficulty": -2.258, "correct_count": 460, "correct_percent": 92.0},
            {"item": "Q4", "difficulty": -1.911, "correct_count": 447, "correct_percent": 89.4},
            {"item": "Q5", "difficulty": -2.088, "correct_count": 454, "correct_percent": 90.8},
            {"item": "Q50", "difficulty": 1.841, "correct_count": 143, "correct_percent": 28.6},
            {"item": "Q51", "difficulty": 1.593, "correct_count": 164, "correct_percent": 32.8},
            {"item": "Q52", "difficulty": 1.952, "correct_count": 134, "correct_percent": 26.8},
            {"item": "Q53", "difficulty": 1.841, "correct_count": 143, "correct_percent": 28.6},
            {"item": "Q54", "difficulty": 1.853, "correct_count": 142, "correct_percent": 28.4},
            {"item": "Q55", "difficulty": 2.069, "correct_count": 125, "correct_percent": 25.0}
        ],
        "converged": true
    };
    
    displayResults(demoData);
}

// Uncomment this line to test with demo data
// loadDemoData();