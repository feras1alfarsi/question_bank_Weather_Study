/**
 * Exam Module - Main Exam Logic
 * Handles exam state, question navigation, and answer submission
 */

const ExamManager = (() => {
    // Exam state
    let state = {
        studentId: null,
        questions: [],
        currentQuestionIndex: 0,
        answers: {}, // { questionId: { selected: 'a', correct: true/false } }
        score: 0,
        startTime: null,
        initialized: false
    };

    /**
     * Initialize exam
     */
    async function init() {
        try {
            console.log('[Exam] Initializing exam manager');

            // Get student ID from URL params or session storage
            state.studentId = getStudentId();
            
            if (!state.studentId) {
                throw new Error('No student ID provided');
            }

            // Check API configuration
            if (!API.isConfigured()) {
                throw new Error('API not configured. Please set your Google Apps Script URL in js/api.js');
            }

            // Load questions
            UI.showLoading('Loading questions...');
            state.questions = await API.getQuestions();

            if (!state.questions || state.questions.length === 0) {
                throw new Error('No questions available');
            }

            // Initialize UI
            UI.updateHeader(state.studentId, 1, state.questions.length, 0);
            
            // Start timer
            state.startTime = Date.now();

            // Render first question
            renderCurrentQuestion();

            // Attach event listeners
            attachEventListeners();

            // Hide loading
            UI.hideLoading();

            // Log exam start
            await API.logEvent('exam_started', {
                studentId: state.studentId,
                totalQuestions: state.questions.length
            });

            state.initialized = true;
            console.log('[Exam] Initialization complete');

        } catch (error) {
            console.error('[Exam] Initialization error:', error);
            UI.hideLoading();
            UI.showError(error.message, 0);
        }
    }

    /**
     * Get student ID from URL or storage
     * @returns {string|null} Student ID
     */
    function getStudentId() {
        // Check URL params
        const urlParams = new URLSearchParams(window.location.search);
        const urlStudentId = urlParams.get('studentId');
        
        if (urlStudentId) {
            sessionStorage.setItem('studentId', urlStudentId);
            return urlStudentId;
        }

        // Check session storage
        return sessionStorage.getItem('studentId');
    }

    /**
     * Attach event listeners
     */
    function attachEventListeners() {
        // Option selection
        document.addEventListener('optionSelected', handleOptionSelected);

        // Navigation buttons
        const prevButton = document.getElementById('prevButton');
        const nextButton = document.getElementById('nextButton');
        const submitButton = document.getElementById('submitExamButton');
        const closeResultsButton = document.getElementById('closeResultsButton');

        if (prevButton) {
            prevButton.addEventListener('click', () => navigateQuestion(-1));
        }

        if (nextButton) {
            nextButton.addEventListener('click', () => navigateQuestion(1));
        }

        if (submitButton) {
            submitButton.addEventListener('click', handleSubmitExam);
        }

        if (closeResultsButton) {
            closeResultsButton.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
        }

        // Keyboard navigation
        document.addEventListener('keydown', handleKeyboardNavigation);
    }

    /**
     * Handle keyboard navigation
     * @param {KeyboardEvent} event - Keyboard event
     */
    function handleKeyboardNavigation(event) {
        if (!state.initialized) return;

        const currentQuestion = getCurrentQuestion();
        const isAnswered = isQuestionAnswered(currentQuestion.id);

        // Allow keyboard shortcuts only if question is not answered
        if (!isAnswered && ['a', 'b', 'c'].includes(event.key.toLowerCase())) {
            handleAnswer(event.key.toLowerCase());
        }

        // Arrow key navigation
        if (event.key === 'ArrowLeft' && state.currentQuestionIndex > 0) {
            navigateQuestion(-1);
        } else if (event.key === 'ArrowRight' && state.currentQuestionIndex < state.questions.length - 1) {
            navigateQuestion(1);
        }
    }

    /**
     * Render current question
     */
    function renderCurrentQuestion() {
        const question = getCurrentQuestion();
        const questionNumber = state.currentQuestionIndex + 1;
        const answer = state.answers[question.id];
        
        UI.renderQuestion(
            question,
            questionNumber,
            !!answer,
            answer?.selected
        );

        updateNavigation();
        UI.scrollToTop();
    }

    /**
     * Get current question
     * @returns {Object} Current question object
     */
    function getCurrentQuestion() {
        return state.questions[state.currentQuestionIndex];
    }

    /**
     * Check if question has been answered
     * @param {string} questionId - Question ID
     * @returns {boolean} Whether question is answered
     */
    function isQuestionAnswered(questionId) {
        return !!state.answers[questionId];
    }

    /**
     * Handle option selection
     * @param {CustomEvent} event - Custom event with selected option
     */
    function handleOptionSelected(event) {
        const { selectedOption } = event.detail;
        handleAnswer(selectedOption);
    }

    /**
     * Handle answer submission
     * @param {string} selectedOption - Selected option (a, b, c)
     */
    async function handleAnswer(selectedOption) {
        const question = getCurrentQuestion();

        // Check if already answered
        if (isQuestionAnswered(question.id)) {
            console.log('[Exam] Question already answered');
            return;
        }

        const isCorrect = selectedOption === question.correct_option;

        // Update state
        state.answers[question.id] = {
            selected: selectedOption,
            correct: isCorrect
        };

        if (isCorrect) {
            state.score++;
        }

        // Update UI
        const questionNumber = state.currentQuestionIndex + 1;
        UI.renderQuestion(question, questionNumber, true, selectedOption);
        UI.updateHeader(state.studentId, questionNumber, state.questions.length, state.score);
        updateNavigation();

        // Submit answer to backend (async, non-blocking)
        API.submitAnswer(
            state.studentId,
            question.id,
            selectedOption,
            isCorrect
        ).catch(err => {
            console.error('[Exam] Failed to log answer:', err);
        });

        // Log event
        API.logEvent('answer_submitted', {
            studentId: state.studentId,
            questionId: question.id,
            selectedOption,
            isCorrect,
            questionNumber: state.currentQuestionIndex + 1
        }).catch(err => {
            console.error('[Exam] Failed to log event:', err);
        });

        console.log(`[Exam] Answer recorded: ${selectedOption}, Correct: ${isCorrect}`);
    }

    /**
     * Navigate between questions
     * @param {number} direction - Direction to navigate (-1 or 1)
     */
    function navigateQuestion(direction) {
        const newIndex = state.currentQuestionIndex + direction;

        if (newIndex < 0 || newIndex >= state.questions.length) {
            console.log('[Exam] Cannot navigate outside question range');
            return;
        }

        state.currentQuestionIndex = newIndex;
        renderCurrentQuestion();

        // Update header
        UI.updateHeader(
            state.studentId,
            state.currentQuestionIndex + 1,
            state.questions.length,
            state.score
        );
    }

    /**
     * Update navigation buttons
     */
    function updateNavigation() {
        const hasPrev = state.currentQuestionIndex > 0;
        const hasNext = state.currentQuestionIndex < state.questions.length - 1;
        const isLast = state.currentQuestionIndex === state.questions.length - 1;

        UI.updateNavigation(hasPrev, hasNext, isLast);
    }

    /**
     * Handle exam submission
     */
    async function handleSubmitExam() {
        try {
            // Confirm submission
            const unansweredCount = countUnansweredQuestions();
            
            if (unansweredCount > 0) {
                const confirmMsg = `You have ${unansweredCount} unanswered question(s). Submit anyway?`;
                if (!confirm(confirmMsg)) {
                    return;
                }
            }

            UI.showLoading('Submitting exam...');

            // Calculate time spent
            const timeSpent = Math.floor((Date.now() - state.startTime) / 1000);

            // Submit to backend
            const result = await API.submitExam(
                state.studentId,
                state.score,
                state.questions.length,
                timeSpent
            );

            // Log exam completion
            await API.logEvent('exam_completed', {
                studentId: state.studentId,
                score: state.score,
                totalQuestions: state.questions.length,
                percentage: result.data?.percentage || Math.round((state.score / state.questions.length) * 100),
                timeSpent
            }).catch(err => {
                console.error('[Exam] Failed to log completion:', err);
            });

            UI.hideLoading();

            // Show results
            const percentage = Math.round((state.score / state.questions.length) * 100);
            UI.showResults({
                score: state.score,
                totalQuestions: state.questions.length,
                percentage,
                status: percentage >= 70 ? 'PASS' : 'FAIL'
            });

            console.log('[Exam] Exam submitted successfully');

        } catch (error) {
            console.error('[Exam] Error submitting exam:', error);
            UI.hideLoading();
            UI.showError('Failed to submit exam. Please try again.', 0);
        }
    }

    /**
     * Count unanswered questions
     * @returns {number} Number of unanswered questions
     */
    function countUnansweredQuestions() {
        return state.questions.filter(q => !state.answers[q.id]).length;
    }

    /**
     * Get exam statistics
     * @returns {Object} Exam statistics
     */
    function getStats() {
        return {
            totalQuestions: state.questions.length,
            answeredQuestions: Object.keys(state.answers).length,
            correctAnswers: state.score,
            incorrectAnswers: Object.keys(state.answers).length - state.score,
            percentage: Math.round((state.score / state.questions.length) * 100),
            timeSpent: state.startTime ? Math.floor((Date.now() - state.startTime) / 1000) : 0
        };
    }

    /**
     * Reset exam (for testing)
     */
    function reset() {
        state = {
            studentId: state.studentId,
            questions: state.questions,
            currentQuestionIndex: 0,
            answers: {},
            score: 0,
            startTime: Date.now(),
            initialized: true
        };

        renderCurrentQuestion();
        UI.updateHeader(state.studentId, 1, state.questions.length, 0);
        console.log('[Exam] Exam reset');
    }

    // Public API
    return {
        init,
        getStats,
        reset
    };
})();

// Initialize exam when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ExamManager.init());
} else {
    ExamManager.init();
}

// Make ExamManager available globally for debugging
window.ExamManager = ExamManager;
