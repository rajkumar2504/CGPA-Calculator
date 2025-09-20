// Anna University CGPA Calculator - JavaScript

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeCalculator();
    initializeTheme();
    // Don't auto-load saved data to prevent issues on page refresh
});

// Main initialization function
function initializeCalculator() {
    // Event listeners for calculation type switching
    const calcTypeInputs = document.querySelectorAll('input[name="calcType"]');
    calcTypeInputs.forEach(input => {
        input.addEventListener('change', switchCalculator);
    });
 
    // Button event listeners
    setupButtonListeners();
    
    // Event delegation for dynamic elements
    setupEventDelegation();

    // Keyboard shortcuts
    setupKeyboardShortcuts();

    // Auto-save functionality (optional)
    setupAutoSave();
}

// Setup button event listeners
function setupButtonListeners() {
    const elements = [
        { id: 'add-subject', handler: addSubjectRow },
        { id: 'add-semester', handler: addSemesterRow },
        { id: 'clear-subjects', handler: clearAllSubjects },
        { id: 'clear-semesters', handler: clearAllSemesters },
        { id: 'calculate-gpa', handler: calculateGPA },
        { id: 'calculate-cgpa', handler: calculateCGPA }
    ];

    elements.forEach(({ id, handler }) => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('click', handler);
        }
    });
}

// Setup event delegation for dynamic elements
function setupEventDelegation() {
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('remove-subject')) {
            removeSubjectRow(e.target);
        } else if (e.target.classList.contains('remove-semester')) {
            removeSemesterRow(e.target);
        }
    });

    document.addEventListener('change', function(e) {
        if (e.target.classList.contains('course-type')) {
            autoFillCredits(e.target);
        }
    });

    // Input validation on change
    document.addEventListener('input', function(e) {
        if (e.target.matches('.credits, .semester-credits')) {
            validateCredits(e.target);
        } else if (e.target.classList.contains('semester-gpa')) {
            validateGPA(e.target);
        }
    });
}

// Theme management
function initializeTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;
    
    // Load saved theme or default to light
    const savedTheme = localStorage.getItem('cgpa-theme') || 'light';
    applyTheme(savedTheme);
    
    themeToggle.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        applyTheme(newTheme);
        localStorage.setItem('cgpa-theme', newTheme);
    });
}

function applyTheme(theme) {
    const themeIcon = document.querySelector('.theme-icon');
    if (!themeIcon) return;
    
    document.documentElement.setAttribute('data-theme', theme);
    
    if (theme === 'dark') {
        themeIcon.textContent = '☀️'; // Sun for dark mode
    } else {
        themeIcon.textContent = '🌙'; // Moon for light mode
    }
}

// Notification system
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notif => notif.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Show notification with animation
    requestAnimationFrame(() => {
        notification.classList.add('show');
    });
    
    // Auto-hide notification
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 4000);
}

// Calculator switching
function switchCalculator() {
    const selectedType = document.querySelector('input[name="calcType"]:checked');
    if (!selectedType) return;
    
    const gpaCalculator = document.getElementById('gpa-calculator');
    const cgpaCalculator = document.getElementById('cgpa-calculator');
    
    if (!gpaCalculator || !cgpaCalculator) return;

    if (selectedType.value === 'gpa') {
        gpaCalculator.classList.add('active');
        cgpaCalculator.classList.remove('active');
    } else {
        gpaCalculator.classList.remove('active');
        cgpaCalculator.classList.add('active');
    }

    // Clear previous results
    hideResults();
}

function hideResults() {
    const gpaResult = document.getElementById('gpa-result');
    const cgpaResult = document.getElementById('cgpa-result');
    
    if (gpaResult) gpaResult.classList.remove('show');
    if (cgpaResult) cgpaResult.classList.remove('show');
}

// Subject management
function addSubjectRow() {
    const subjectsList = document.getElementById('subjects-list');
    if (!subjectsList) return;
    
    const newRow = createSubjectRow();
    
    // Add with animation
    newRow.style.opacity = '0';
    newRow.style.transform = 'translateY(-20px)';
    subjectsList.appendChild(newRow);
    
    // Trigger animation
    requestAnimationFrame(() => {
        newRow.style.transition = 'all 0.3s ease';
        newRow.style.opacity = '1';
        newRow.style.transform = 'translateY(0)';
    });
    
    showNotification('New course added successfully!', 'success');
}

function createSubjectRow() {
    const newRow = document.createElement('div');
    newRow.className = 'subject-row';
    newRow.innerHTML = `
        <select class="course-type">
            <option value="theory">Theory (3 credits)</option>
            <option value="Mini Project">Mini Project (1 credit)</option>
            <option value="practical">practical (4 credits)</option>
            <option value="project">Project (6 credits)</option>
            <option value="manual">Manual Credit Entry</option>
        </select>
        <input type="number" placeholder="Credits" class="credits" min="1" max="10" step="1" value="3">
        <select class="grade">
            <option value="">Select Grade</option>
            <option value="10">O (10)</option>
            <option value="9">A+ (9)</option>
            <option value="8">A (8)</option>
            <option value="7">B+ (7)</option>
            <option value="6">B (6)</option>
            <option value="5">C (5)</option>
            <option value="0">RA (0)</option>
            <option value="0">SA (0)</option>
            <option value="0">W (0)</option>
        </select>
        <button type="button" class="remove-subject">×</button>
    `;
    return newRow;
}

function removeSubjectRow(button) {
    const row = button.closest('.subject-row');
    const subjectsList = document.getElementById('subjects-list');
    
    if (!row || !subjectsList) return;
    
    // Prevent removing the last row
    if (subjectsList.children.length <= 1) {
        showNotification('At least one course is required!', 'warning');
        return;
    }
    
    // Add exit animation
    row.style.transition = 'all 0.3s ease';
    row.style.opacity = '0';
    row.style.transform = 'translateX(100px)';
    
    setTimeout(() => {
        if (row.parentNode) {
            row.remove();
        }
    }, 300);
    
    showNotification('Course removed successfully!', 'success');
}

function clearAllSubjects() {
    const subjectsList = document.getElementById('subjects-list');
    if (!subjectsList) return;
    
    // Keep only one row and reset it
    const firstRow = subjectsList.querySelector('.subject-row');
    if (firstRow) {
        resetSubjectRow(firstRow);
        
        // Remove all other rows
        const otherRows = subjectsList.querySelectorAll('.subject-row:not(:first-child)');
        otherRows.forEach(row => row.remove());
    }
    
    hideResults();
    showNotification('All subjects cleared!', 'success');
}

function resetSubjectRow(row) {
    row.querySelector('.course-type').value = 'theory';
    row.querySelector('.credits').value = '3';
    row.querySelector('.grade').value = '';
}

// Semester management
function addSemesterRow() {
    const semestersList = document.getElementById('semesters-list');
    if (!semestersList) return;
    
    const newRow = createSemesterRow();
    
    // Add with animation
    newRow.style.opacity = '0';
    newRow.style.transform = 'translateY(-20px)';
    semestersList.appendChild(newRow);
    
    // Trigger animation
    requestAnimationFrame(() => {
        newRow.style.transition = 'all 0.3s ease';
        newRow.style.opacity = '1';
        newRow.style.transform = 'translateY(0)';
    });
    
    showNotification('New semester added successfully!', 'success');
}

function createSemesterRow() {
    const newRow = document.createElement('div');
    newRow.className = 'semester-row';
    newRow.innerHTML = `
        <input type="text" placeholder="Semester Name (e.g., Sem 1)" class="semester-name-input">
        <input type="number" placeholder="GPA" class="semester-gpa" min="0" max="10" step="0.01">
        <input type="number" placeholder="Credits" class="semester-credits" min="1" max="50" step="1">
        <button type="button" class="remove-semester">×</button>
    `;
    return newRow;
}

function removeSemesterRow(button) {
    const row = button.closest('.semester-row');
    const semestersList = document.getElementById('semesters-list');
    
    if (!row || !semestersList) return;
    
    // Prevent removing the last row
    if (semestersList.children.length <= 1) {
        showNotification('At least one semester is required!', 'warning');
        return;
    }
    
    // Add exit animation
    row.style.transition = 'all 0.3s ease';
    row.style.opacity = '0';
    row.style.transform = 'translateX(100px)';
    
    setTimeout(() => {
        if (row.parentNode) {
            row.remove();
        }
    }, 300);
    
    showNotification('Semester removed successfully!', 'success');
}

function clearAllSemesters() {
    const semestersList = document.getElementById('semesters-list');
    if (!semestersList) return;
    
    // Keep only one row and reset it
    const firstRow = semestersList.querySelector('.semester-row');
    if (firstRow) {
        resetSemesterRow(firstRow);
        
        // Remove all other rows
        const otherRows = semestersList.querySelectorAll('.semester-row:not(:first-child)');
        otherRows.forEach(row => row.remove());
    }
    
    hideResults();
    showNotification('All semesters cleared!', 'success');
}

function resetSemesterRow(row) {
    row.querySelector('.semester-name-input').value = '';
    row.querySelector('.semester-gpa').value = '';
    row.querySelector('.semester-credits').value = '';
}

// Auto-fill credits based on course type
function autoFillCredits(select) {
    const creditsInput = select.closest('.subject-row')?.querySelector('.credits');
    if (!creditsInput) return;
    
    const creditMap = {
        'theory': 3,
        'practical': 1,
        'lab': 2,
        'project': 6,
        'manual': ''
    };
    
    const credits = creditMap[select.value];
    creditsInput.value = credits;
    
    if (select.value === 'manual') {
        creditsInput.focus();
    }
}

// Validation functions
function validateCredits(input) {
    const value = parseFloat(input.value);
    const isValid = !isNaN(value) && value > 0 && value <= 50;
    
    input.style.borderColor = isValid ? 'var(--success-color)' : 'var(--error-color)';
    return isValid;
}

function validateGPA(input) {
    const value = parseFloat(input.value);
    const isValid = !isNaN(value) && value >= 0 && value <= 10;
    
    input.style.borderColor = isValid ? 'var(--success-color)' : 'var(--error-color)';
    return isValid;
}

// GPA Calculation
function calculateGPA() {
    const subjectRows = document.querySelectorAll('#subjects-list .subject-row');
    let totalCredits = 0;
    let weightedSum = 0;
    let gradeDistribution = {};
    let validSubjects = 0;

    // Initialize grade distribution
    const grades = ['O', 'A+', 'A', 'B+', 'B', 'C', 'RA/SA/W'];
    grades.forEach(grade => gradeDistribution[grade] = 0);

    for (const row of subjectRows) {
        const credits = parseFloat(row.querySelector('.credits').value);
        const grade = parseFloat(row.querySelector('.grade').value);

        if (!isNaN(credits) && !isNaN(grade) && credits > 0) {
            totalCredits += credits;
            weightedSum += credits * grade;
            validSubjects++;

            // Count grade distribution
            const gradeText = row.querySelector('.grade option:checked')?.textContent || '';
            const gradeKey = gradeText.split(' ')[0] || 'Unknown';
            
            if (gradeDistribution.hasOwnProperty(gradeKey)) {
                gradeDistribution[gradeKey]++;
            } else if (grade === 0) {
                gradeDistribution['RA/SA/W']++;
            }
        }
    }

    // Validation
    if (validSubjects === 0) {
        showNotification('Please enter valid subjects with credits and grades!', 'error');
        return;
    }

    if (totalCredits === 0) {
        showNotification('Total credits cannot be zero!', 'error');
        return;
    }

    const gpa = (weightedSum / totalCredits).toFixed(2);
    
    // Update result display
    updateElement('gpa-value', gpa);
    updateElement('gpa-total-credits', totalCredits.toString());
    updateElement('gpa-grade-points', weightedSum.toFixed(2));
    
    // Performance analysis
    const performance = getPerformanceAnalysis(parseFloat(gpa));
    updateElement('gpa-performance', performance);
    
    // Grade distribution
    updateGradeDistribution(gradeDistribution);
    
    // Show results with animation
    showResultSection('gpa-result');
    
    showNotification(`Your GPA is ${gpa} - ${performance}!`, 'success');
}

// CGPA Calculation
function calculateCGPA() {
    const semesterRows = document.querySelectorAll('#semesters-list .semester-row');
    let totalCredits = 0;
    let weightedSum = 0;
    let validSemesters = 0;
    let semesterData = [];

    for (let i = 0; i < semesterRows.length; i++) {
        const row = semesterRows[i];
        const semesterName = row.querySelector('.semester-name-input').value || `Semester ${i + 1}`;
        const gpa = parseFloat(row.querySelector('.semester-gpa').value);
        const credits = parseFloat(row.querySelector('.semester-credits').value);

        if (!isNaN(gpa) && !isNaN(credits) && credits > 0 && gpa >= 0 && gpa <= 10) {
            totalCredits += credits;
            weightedSum += gpa * credits;
            validSemesters++;
            
            semesterData.push({
                name: semesterName,
                gpa: gpa.toFixed(2),
                credits: credits,
                points: (gpa * credits).toFixed(2)
            });
        }
    }

    // Validation
    if (validSemesters === 0) {
        showNotification('Please enter valid GPA and credits for at least one semester!', 'error');
        return;
    }

    if (totalCredits === 0) {
        showNotification('Total credits cannot be zero!', 'error');
        return;
    }

    const cgpa = (weightedSum / totalCredits).toFixed(2);
    
    // Update result display
    updateElement('cgpa-value', cgpa);
    updateElement('cgpa-total-credits', totalCredits.toString());
    updateElement('cgpa-total-points', weightedSum.toFixed(2));
    
    // Performance analysis
    const performance = getPerformanceAnalysis(parseFloat(cgpa));
    updateElement('cgpa-performance', performance);
    
    // Semester summary
    updateSemesterSummary(semesterData);
    
    // Show results with animation
    showResultSection('cgpa-result');
    
    showNotification(`Your CGPA is ${cgpa} - ${performance}!`, 'success');
}

// Helper functions
function updateElement(id, content) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = content;
    }
}

function showResultSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('show');
    }
}

function getPerformanceAnalysis(score) {
    if (score >= 9.5) return 'Outstanding Performance 🏆';
    if (score >= 8.5) return 'Excellent Performance ⭐';
    if (score >= 7.5) return 'Very Good Performance 👍';
    if (score >= 6.5) return 'Good Performance 👌';
    if (score >= 5.0) return 'Average Performance 📈';
    return 'Needs Improvement 💪';
}

function updateGradeDistribution(gradeDistribution) {
    const gradeDistDiv = document.getElementById('gpa-grade-distribution');
    if (!gradeDistDiv) return;
    
    let distributionHTML = '<h5>Grade Distribution</h5>';
    
    Object.entries(gradeDistribution).forEach(([grade, count]) => {
        if (count > 0) {
            distributionHTML += `<span class="grade-count">${grade}: ${count}</span>`;
        }
    });
    
    gradeDistDiv.innerHTML = distributionHTML;
}

function updateSemesterSummary(semesterData) {
    const summaryDiv = document.getElementById('semester-summary');
    if (!summaryDiv) return;
    
    let summaryHTML = '<h5>Semester Breakdown</h5>';
    
    semesterData.forEach(semester => {
        summaryHTML += `
            <div class="semester-item">
                <strong>${semester.name}:</strong> 
                GPA ${semester.gpa} × ${semester.credits} credits = ${semester.points} points
            </div>
        `;
    });
    
    summaryDiv.innerHTML = summaryHTML;
}

// Keyboard shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + Enter to calculate
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            const activeCalculator = document.querySelector('.calculator-content.active');
            if (activeCalculator) {
                if (activeCalculator.id === 'gpa-calculator') {
                    calculateGPA();
                } else {
                    calculateCGPA();
                }
            }
        }
        
        // Ctrl/Cmd + Plus to add new row
        if ((e.ctrlKey || e.metaKey) && e.key === '=') {
            e.preventDefault();
            const activeCalculator = document.querySelector('.calculator-content.active');
            if (activeCalculator) {
                if (activeCalculator.id === 'gpa-calculator') {
                    addSubjectRow();
                } else {
                    addSemesterRow();
                }
            }
        }
    });
}

// Auto-save functionality
function setupAutoSave() {
    let saveTimeout;
    
    document.addEventListener('input', function(e) {
        if (e.target.matches('.course-type, .credits, .grade, .semester-name-input, .semester-gpa, .semester-credits, #semester-name')) {
            clearTimeout(saveTimeout);
            saveTimeout = setTimeout(() => {
                saveFormData();
            }, 2000); // Save after 2 seconds of inactivity
        }
    });
}

// Data persistence functions
function saveFormData() {
    try {
        const formData = {
            gpaData: collectGPAData(),
            cgpaData: collectCGPAData(),
            semesterName: document.getElementById('semester-name')?.value || '',
            calculationType: document.querySelector('input[name="calcType"]:checked')?.value || 'gpa'
        };
        
        localStorage.setItem('cgpa-calculator-data', JSON.stringify(formData));
    } catch (error) {
        console.warn('Could not save form data:', error);
    }
}

function collectGPAData() {
    const data = [];
    const subjectRows = document.querySelectorAll('#subjects-list .subject-row');
    
    subjectRows.forEach(row => {
        const courseType = row.querySelector('.course-type')?.value || 'theory';
        const credits = row.querySelector('.credits')?.value || '';
        const grade = row.querySelector('.grade')?.value || '';
        
        data.push({ courseType, credits, grade });
    });
    
    return data;
}

function collectCGPAData() {
    const data = [];
    const semesterRows = document.querySelectorAll('#semesters-list .semester-row');
    
    semesterRows.forEach(row => {
        const name = row.querySelector('.semester-name-input')?.value || '';
        const gpa = row.querySelector('.semester-gpa')?.value || '';
        const credits = row.querySelector('.semester-credits')?.value || '';
        
        data.push({ name, gpa, credits });
    });
    
    return data;
}

function loadFormData() {
    try {
        const savedData = localStorage.getItem('cgpa-calculator-data');
        if (!savedData) return;
        
        const formData = JSON.parse(savedData);
        
        // Load calculation type
        if (formData.calculationType) {
            const calcTypeInput = document.querySelector(`input[name="calcType"][value="${formData.calculationType}"]`);
            if (calcTypeInput) {
                calcTypeInput.checked = true;
                switchCalculator();
            }
        }
        
        // Load semester name
        if (formData.semesterName) {
            const semesterNameInput = document.getElementById('semester-name');
            if (semesterNameInput) {
                semesterNameInput.value = formData.semesterName;
            }
        }
        
        // Load GPA data
        if (formData.gpaData && formData.gpaData.length > 0) {
            loadGPAData(formData.gpaData);
        }
        
        // Load CGPA data
        if (formData.cgpaData && formData.cgpaData.length > 0) {
            loadCGPAData(formData.cgpaData);
        }
        
    } catch (error) {
        console.warn('Could not load saved data:', error);
        // Clear corrupted data
        localStorage.removeItem('cgpa-calculator-data');
    }
}

function loadGPAData(gpaData) {
    const subjectsList = document.getElementById('subjects-list');
    if (!subjectsList) return;
    
    subjectsList.innerHTML = '';
    
    gpaData.forEach(data => {
        const row = createSubjectRow();
        subjectsList.appendChild(row);
        
        row.querySelector('.course-type').value = data.courseType || 'theory';
        row.querySelector('.credits').value = data.credits || '';
        row.querySelector('.grade').value = data.grade || '';
    });
}

function loadCGPAData(cgpaData) {
    const semestersList = document.getElementById('semesters-list');
    if (!semestersList) return;
    
    semestersList.innerHTML = '';
    
    cgpaData.forEach(data => {
        const row = createSemesterRow();
        semestersList.appendChild(row);
        
        row.querySelector('.semester-name-input').value = data.name || '';
        row.querySelector('.semester-gpa').value = data.gpa || '';
        row.querySelector('.semester-credits').value = data.credits || '';
    });
}

// Manual load/save functions for user control
function manualSave() {
    saveFormData();
    showNotification('Data saved successfully!', 'success');
}

function manualLoad() {
    loadFormData();
    showNotification('Data loaded successfully!', 'success');
}

function clearSavedData() {
    localStorage.removeItem('cgpa-calculator-data');
    showNotification('Saved data cleared!', 'success');
}

// Export functionality
function exportResults() {
    const activeCalculator = document.querySelector('.calculator-content.active');
    const resultSection = activeCalculator?.querySelector('.result-section.show');
    
    if (!resultSection) {
        showNotification('No results to export! Calculate first.', 'warning');
        return;
    }
    
    const type = activeCalculator.id === 'gpa-calculator' ? 'GPA' : 'CGPA';
    const valueElement = activeCalculator.id === 'gpa-calculator' ? 
        document.getElementById('gpa-value') :
        document.getElementById('cgpa-value');
    
    const value = valueElement?.textContent || '0.00';
    
    const exportData = {
        type: type,
        value: value,
        calculatedOn: new Date().toISOString(),
        university: 'Anna University',
        details: getExportDetails(activeCalculator.id)
    };
    
    downloadJSON(exportData, `anna-university-${type.toLowerCase()}-results.json`);
    showNotification(`${type} results exported successfully!`, 'success');
}

function getExportDetails(calculatorId) {
    if (calculatorId === 'gpa-calculator') {
        return {
            totalCredits: document.getElementById('gpa-total-credits')?.textContent || '0',
            gradePoints: document.getElementById('gpa-grade-points')?.textContent || '0.00',
            performance: document.getElementById('gpa-performance')?.textContent || ''
        };
    } else {
        return {
            totalCredits: document.getElementById('cgpa-total-credits')?.textContent || '0',
            totalPoints: document.getElementById('cgpa-total-points')?.textContent || '0.00',
            performance: document.getElementById('cgpa-performance')?.textContent || ''
        };
    }
}

function downloadJSON(data, filename) {
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Error handling
window.addEventListener('error', function(e) {
    console.error('Application error:', e);
    showNotification('An error occurred. Please refresh the page.', 'error');
});

// Utility function to reset the calculator
function resetCalculator() {
    // Clear all inputs
    clearAllSubjects();
    clearAllSemesters();
    
    // Reset semester name
    const semesterNameInput = document.getElementById('semester-name');
    if (semesterNameInput) {
        semesterNameInput.value = '';
    }
    
    // Hide results
    hideResults();
    
    // Clear saved data
    clearSavedData();
    
    showNotification('Calculator reset successfully!', 'success');
}

// Make functions available globally if needed
window.CGPA_Calculator = {
    exportResults,
    manualSave,
    manualLoad,
    clearSavedData,
    resetCalculator
};