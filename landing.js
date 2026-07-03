/**
 * Landing Page Module
 * Handles landing page interactions and theme switching
 */

const Landing = (() => {
    // State
    let state = {
        theme: 'dark' // default theme
    };

    /**
     * Initialize landing page
     */
    function init() {
        console.log('[Landing] Initializing landing page');

        // Load saved theme
        loadTheme();

        // Attach event listeners
        attachEventListeners();

        // Apply initial theme
        applyTheme(state.theme);
    }

    /**
     * Load theme from localStorage
     */
    function loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            state.theme = savedTheme;
        }
    }

    /**
     * Save theme to localStorage
     */
    function saveTheme() {
        localStorage.setItem('theme', state.theme);
    }

    /**
     * Apply theme to document
     * @param {string} theme - Theme name ('light' or 'dark')
     */
    function applyTheme(theme) {
        document.body.setAttribute('data-theme', theme);
        state.theme = theme;
        saveTheme();
        
        // Update theme toggle button if it exists
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
            themeToggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
        }
    }

    /**
     * Toggle between light and dark themes
     */
    function toggleTheme() {
        const newTheme = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
        console.log(`[Landing] Theme switched to ${newTheme}`);
    }

    /**
     * Attach event listeners
     */
    function attachEventListeners() {
        // Start Exam button
        const startExamBtn = document.getElementById('startExamBtn');
        if (startExamBtn) {
            startExamBtn.addEventListener('click', handleStartExam);
        }

        // Begin Exam button (after student ID input)
        const beginExamBtn = document.getElementById('beginExamBtn');
        if (beginExamBtn) {
            beginExamBtn.addEventListener('click', handleBeginExam);
        }

        // Student ID input - submit on Enter key
        const studentIdInput = document.getElementById('studentIdInput');
        if (studentIdInput) {
            studentIdInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    handleBeginExam();
                }
            });
        }

        // Theme toggle button
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', toggleTheme);
        }
    }

    /**
     * Handle Start Exam button click
     */
    function handleStartExam() {
        const startBtn = document.getElementById('startExamBtn');
        const studentIdSection = document.getElementById('studentIdSection');

        if (startBtn && studentIdSection) {
            // Hide start button, show student ID input
            startBtn.style.display = 'none';
            studentIdSection.classList.remove('hidden');
            
            // Focus on input
            const studentIdInput = document.getElementById('studentIdInput');
            if (studentIdInput) {
                setTimeout(() => studentIdInput.focus(), 100);
            }
        }
    }

    /**
     * Handle Begin Exam button click
     */
    function handleBeginExam() {
        const studentIdInput = document.getElementById('studentIdInput');
        
        if (!studentIdInput) {
            return;
        }

        const studentId = studentIdInput.value.trim();

        // Validate student ID
        if (!studentId) {
            showError('Please enter a student ID');
            studentIdInput.focus();
            return;
        }

        if (studentId.length < 3) {
            showError('Student ID must be at least 3 characters');
            studentIdInput.focus();
            return;
        }

        // Sanitize student ID (alphanumeric, hyphens, underscores only)
        const sanitizedId = studentId.replace(/[^a-zA-Z0-9-_]/g, '');
        if (sanitizedId !== studentId) {
            showError('Student ID can only contain letters, numbers, hyphens, and underscores');
            studentIdInput.focus();
            return;
        }

        console.log(`[Landing] Starting exam for student: ${sanitizedId}`);

        // Store student ID in session storage
        sessionStorage.setItem('studentId', sanitizedId);

        // Redirect to exam page
        window.location.href = `exam.html?studentId=${encodeURIComponent(sanitizedId)}`;
    }

    /**
     * Show error message
     * @param {string} message - Error message
     */
    function showError(message) {
        // Create or update error element
        let errorElement = document.getElementById('landingError');
        
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.id = 'landingError';
            errorElement.className = 'landing-error';
            
            const studentIdSection = document.getElementById('studentIdSection');
            if (studentIdSection) {
                studentIdSection.insertAdjacentElement('afterend', errorElement);
            }
        }

        errorElement.textContent = message;
        errorElement.style.display = 'block';

        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorElement.style.display = 'none';
        }, 5000);
    }

    // Public API
    return {
        init,
        toggleTheme
    };
})();

// Initialize landing page when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Landing.init());
} else {
    Landing.init();
}

// Make Landing available globally
window.Landing = Landing;
