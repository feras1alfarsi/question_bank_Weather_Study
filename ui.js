/**
 * UI Module - User Interface Management
 * Handles all DOM manipulation and UI updates
 */

const UI = (() => {
    // DOM element cache
    const elements = {};

    /**
     * Initialize UI module
     */
    function init() {
        cacheElements();
        initTheme();
        console.log('[UI] Module initialized');
    }

    /**
     * Initialize theme from localStorage
     */
    function initTheme() {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.body.setAttribute('data-theme', savedTheme);
        
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
            themeToggle.addEventListener('click', toggleTheme);
        }
    }

    /**
     * Toggle theme
     */
    function toggleTheme() {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        }
    }

    /**
     * Cache DOM elements
     */
    function cacheElements() {
        elements.loadingScreen = document.getElementById('loadingScreen');
        elements.examContent = document.getElementById('examContent');
        elements.studentIdDisplay = document.getElementById('currentStudentId');
        elements.questionCounter = document.getElementById('currentQuestion');
        elements.totalQuestions = document.getElementById('totalQuestions');
        elements.scoreDisplay = document.getElementById('currentScore');
        elements.prevButton = document.getElementById('prevButton');
        elements.nextButton = document.getElementById('nextButton');
        elements.submitExamButton = document.getElementById('submitExamButton');
        elements.resultsModal = document.getElementById('resultsModal');
        elements.errorMessage = document.getElementById('errorMessage');
        elements.errorText = document.getElementById('errorText');
    }

    /**
     * Show loading screen
     * @param {string} message - Optional loading message
     */
    function showLoading(message = 'Loading...') {
        if (elements.loadingScreen) {
            const loadingText = elements.loadingScreen.querySelector('.loading-text');
            if (loadingText) {
                loadingText.textContent = message;
            }
            elements.loadingScreen.classList.remove('hidden');
        }
    }

    /**
     * Hide loading screen
     */
    function hideLoading() {
        if (elements.loadingScreen) {
            elements.loadingScreen.classList.add('hidden');
        }
    }

    /**
     * Update header information
     * @param {string} studentId - Student ID
     * @param {number} current - Current question number
     * @param {number} total - Total questions
     * @param {number} score - Current score
     */
    function updateHeader(studentId, current, total, score) {
        if (elements.studentIdDisplay) {
            elements.studentIdDisplay.textContent = studentId;
        }
        if (elements.questionCounter) {
            elements.questionCounter.textContent = current;
        }
        if (elements.totalQuestions) {
            elements.totalQuestions.textContent = total;
        }
        if (elements.scoreDisplay) {
            elements.scoreDisplay.textContent = score;
        }
    }

    /**
     * Render a question
     * @param {Object} question - Question object
     * @param {number} questionNumber - Question number (1-indexed)
     * @param {boolean} answered - Whether question has been answered
     * @param {string} userAnswer - User's selected answer (if answered)
     */
    function renderQuestion(question, questionNumber, answered = false, userAnswer = null) {
        if (!elements.examContent) return;

        const questionHTML = `
            <div class="question-block">
                <div class="question-header">
                    <div class="question-number">${questionNumber}</div>
                    <h2 class="question-text">${escapeHtml(question.question_text)}</h2>
                </div>
                
                ${question.question_image_url ? `
                    <div class="question-image">
                        <img src="${escapeHtml(question.question_image_url)}" 
                             alt="Question ${questionNumber} diagram" 
                             loading="lazy" />
                    </div>
                ` : ''}
                
                <div class="options-container" id="optionsContainer">
                    ${renderOption('a', question.option_a, answered, userAnswer, question.correct_option)}
                    ${renderOption('b', question.option_b, answered, userAnswer, question.correct_option)}
                    ${renderOption('c', question.option_c, answered, userAnswer, question.correct_option)}
                </div>
                
                ${answered ? renderExplanation(question) : ''}
            </div>
        `;

        elements.examContent.innerHTML = questionHTML;

        // Add event listeners if not answered
        if (!answered) {
            attachOptionListeners();
        }
    }

    /**
     * Render a single option button
     * @param {string} optionLetter - Option letter (a, b, c)
     * @param {string} optionText - Option text
     * @param {boolean} answered - Whether question has been answered
     * @param {string} userAnswer - User's selected answer
     * @param {string} correctAnswer - Correct answer
     * @returns {string} HTML string
     */
    function renderOption(optionLetter, optionText, answered, userAnswer, correctAnswer) {
        let classes = 'option-button';
        let icon = '';
        let disabled = '';

        if (answered) {
            disabled = 'disabled';
            classes += ' disabled';

            if (optionLetter === correctAnswer) {
                classes += ' correct';
                icon = '<span class="option-icon">✓</span>';
            } else if (optionLetter === userAnswer) {
                classes += ' incorrect';
                icon = '<span class="option-icon">✗</span>';
            }
        }

        return `
            <button class="${classes}" 
                    data-option="${optionLetter}" 
                    ${disabled}>
                <span class="option-label">${optionLetter.toUpperCase()}</span>
                <span class="option-text">${escapeHtml(optionText)}</span>
                ${icon}
            </button>
        `;
    }

    /**
     * Render explanation section
     * @param {Object} question - Question object
     * @returns {string} HTML string
     */
    function renderExplanation(question) {
        if (!question.explanation_text && !question.explanation_media_url) {
            return '';
        }

        const mediaHTML = question.explanation_media_url ? 
            renderExplanationMedia(question.explanation_media_url) : '';

        return `
            <div class="explanation-section">
                <div class="explanation-header" onclick="UI.toggleExplanation()">
                    <h3 class="explanation-title">Explanation</h3>
                    <span class="explanation-toggle">▼</span>
                </div>
                <div class="explanation-content" id="explanationContent">
                    ${question.explanation_text ? `<p>${escapeHtml(question.explanation_text)}</p>` : ''}
                    ${mediaHTML}
                </div>
            </div>
        `;
    }

    /**
     * Render explanation media (image or video)
     * @param {string} mediaUrl - Media URL
     * @returns {string} HTML string
     */
    function renderExplanationMedia(mediaUrl) {
        if (!mediaUrl) return '';

        // Check if it's a YouTube URL
        const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
        const youtubeMatch = mediaUrl.match(youtubeRegex);

        if (youtubeMatch) {
            const videoId = youtubeMatch[1];
            return `
                <div class="explanation-media">
                    <iframe src="https://www.youtube.com/embed/${videoId}" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowfullscreen>
                    </iframe>
                </div>
            `;
        }

        // Otherwise treat as image
        return `
            <div class="explanation-media">
                <img src="${escapeHtml(mediaUrl)}" alt="Explanation diagram" loading="lazy" />
            </div>
        `;
    }

    /**
     * Attach event listeners to option buttons
     */
    function attachOptionListeners() {
        const optionButtons = document.querySelectorAll('.option-button:not(.disabled)');
        optionButtons.forEach(button => {
            button.addEventListener('click', handleOptionClick);
        });
    }

    /**
     * Handle option button click
     * @param {Event} event - Click event
     */
    function handleOptionClick(event) {
        const button = event.currentTarget;
        const selectedOption = button.dataset.option;
        
        // Dispatch custom event
        const customEvent = new CustomEvent('optionSelected', {
            detail: { selectedOption }
        });
        document.dispatchEvent(customEvent);
    }

    /**
     * Toggle explanation visibility
     */
    function toggleExplanation() {
        const content = document.getElementById('explanationContent');
        const toggle = document.querySelector('.explanation-toggle');
        
        if (content && toggle) {
            content.classList.toggle('collapsed');
            toggle.textContent = content.classList.contains('collapsed') ? '▶' : '▼';
        }
    }

    /**
     * Update navigation buttons
     * @param {boolean} hasPrev - Whether previous button should be enabled
     * @param {boolean} hasNext - Whether next button should be enabled
     * @param {boolean} isLast - Whether this is the last question
     */
    function updateNavigation(hasPrev, hasNext, isLast) {
        if (elements.prevButton) {
            elements.prevButton.disabled = !hasPrev;
        }

        if (isLast) {
            elements.nextButton?.classList.add('hidden');
            elements.submitExamButton?.classList.remove('hidden');
        } else {
            elements.nextButton?.classList.remove('hidden');
            elements.submitExamButton?.classList.add('hidden');
            if (elements.nextButton) {
                elements.nextButton.disabled = !hasNext;
            }
        }
    }

    /**
     * Show results modal
     * @param {Object} results - Exam results
     */
    function showResults(results) {
        const { score, totalQuestions, percentage, status } = results;

        document.getElementById('finalScore').textContent = score;
        document.getElementById('finalPercentage').textContent = `${percentage}%`;
        document.getElementById('correctCount').textContent = score;
        document.getElementById('totalCount').textContent = totalQuestions;
        
        const statusElement = document.getElementById('passFailStatus');
        statusElement.textContent = status;
        statusElement.style.color = status === 'PASS' ? 'var(--success)' : 'var(--error)';

        elements.resultsModal?.classList.remove('hidden');
    }

    /**
     * Hide results modal
     */
    function hideResults() {
        elements.resultsModal?.classList.add('hidden');
    }

    /**
     * Show error message
     * @param {string} message - Error message
     * @param {number} duration - Display duration in ms
     */
    function showError(message, duration = 5000) {
        if (elements.errorText) {
            elements.errorText.textContent = message;
        }
        elements.errorMessage?.classList.remove('hidden');

        if (duration > 0) {
            setTimeout(() => {
                hideError();
            }, duration);
        }
    }

    /**
     * Hide error message
     */
    function hideError() {
        elements.errorMessage?.classList.add('hidden');
    }

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Scroll to top of page
     */
    function scrollToTop() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Public API
    return {
        init,
        showLoading,
        hideLoading,
        updateHeader,
        renderQuestion,
        updateNavigation,
        showResults,
        hideResults,
        showError,
        hideError,
        scrollToTop,
        toggleExplanation
    };
})();

// Initialize UI when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => UI.init());
} else {
    UI.init();
}

// Make UI available globally
window.UI = UI;
