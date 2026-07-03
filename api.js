/**
 * API Module - Google Apps Script Communication Layer
 * Handles all communication with the Google Apps Script backend
 */

const API = (() => {
    // Configuration
    const CONFIG = {
        // Replace this with your deployed Google Apps Script Web App URL
        BASE_URL: 'https://script.google.com/macros/s/AKfycbxfrcJaycWn5yJwkLDpU4_yA4jhIbzPU8SYqI2YjsYMIW8_hjG25FaTsCUD8sYq6QcZ/exec',
        TIMEOUT: 30000, // 30 seconds
        RETRY_ATTEMPTS: 3,
        RETRY_DELAY: 1000 // 1 second
    };

    /**
     * Make a POST request to Google Apps Script
     * @param {string} endpoint - API endpoint name
     * @param {Object} data - Request payload
     * @returns {Promise<Object>} Response data
     */
    async function makeRequest(endpoint, data = {}, attempt = 1) {
        try {
            console.log(`[API] Making request to ${endpoint}:`, data);

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), CONFIG.TIMEOUT);

            const response = await fetch(CONFIG.BASE_URL, {
                method: 'POST',
                mode: 'cors', 
                headers: {
                    // FIX: Using text/plain avoids the CORS preflight check 
                    // which is currently blocking your requests.
                    'Content-Type': 'text/plain;charset=utf-8',
                },
                body: JSON.stringify({
                    action: endpoint,
                    ...data
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            console.log(`[API] Response from ${endpoint}:`, result);

            if (result.status === 'error') {
                throw new Error(result.message || 'Unknown error from server');
            }

            return result;

        } catch (error) {
            console.error(`[API] Request error (attempt ${attempt}):`, error);

            // Retry logic
            if (attempt < CONFIG.RETRY_ATTEMPTS && !error.message.includes('aborted')) {
                console.log(`[API] Retrying in ${CONFIG.RETRY_DELAY}ms...`);
                await sleep(CONFIG.RETRY_DELAY);
                return makeRequest(endpoint, data, attempt + 1);
            }

            throw error;
        }
    }

    /**
     * Get all questions from the backend
     * @returns {Promise<Array>} Array of question objects
     */
    async function getQuestions() {
        try {
            const response = await makeRequest('getQuestions');
            
            if (!response.data || !Array.isArray(response.data)) {
                throw new Error('Invalid questions data received');
            }

            // Validate question structure
            const validatedQuestions = response.data.map((q, index) => {
                if (!q.id || !q.question_text || !q.option_a || !q.option_b || !q.option_c || !q.correct_option) {
                    console.warn(`[API] Question at index ${index} has missing required fields`, q);
                }
                
                return {
                    id: q.id || `q_${index}`,
                    question_text: q.question_text || '',
                    option_a: q.option_a || '',
                    option_b: q.option_b || '',
                    option_c: q.option_c || '',
                    correct_option: q.correct_option || 'a',
                    explanation_text: q.explanation_text || '',
                    explanation_media_url: q.explanation_media_url || '',
                    question_image_url: q.question_image_url || '',
                    order: q.order || index + 1
                };
            });

            // Sort by order field
            validatedQuestions.sort((a, b) => a.order - b.order);

            console.log(`[API] Loaded ${validatedQuestions.length} questions`);
            return validatedQuestions;

        } catch (error) {
            console.error('[API] Error getting questions:', error);
            throw new Error('Failed to load questions. Please check your connection and try again.');
        }
    }

    /**
     * Submit answer for a single question
     * @param {string} studentId - Student identifier
     * @param {string} questionId - Question identifier
     * @param {string} selectedAnswer - Selected option (a, b, or c)
     * @param {boolean} isCorrect - Whether the answer is correct
     * @returns {Promise<Object>} Submission result
     */
    async function submitAnswer(studentId, questionId, selectedAnswer, isCorrect) {
        try {
            const data = {
                studentId,
                questionId,
                selectedAnswer,
                isCorrect,
                timestamp: new Date().toISOString()
            };

            const response = await makeRequest('submitAnswer', data);
            return response;

        } catch (error) {
            console.error('[API] Error submitting answer:', error);
            // Don't throw - we still want the exam to continue even if logging fails
            return { status: 'warning', message: 'Answer logged locally but not saved to server' };
        }
    }

    /**
     * Submit final exam results
     * @param {string} studentId - Student identifier
     * @param {number} score - Final score
     * @param {number} totalQuestions - Total number of questions
     * @param {number} timeSpent - Time spent in seconds
     * @returns {Promise<Object>} Submission result
     */
    async function submitExam(studentId, score, totalQuestions, timeSpent = 0) {
        try {
            const percentage = Math.round((score / totalQuestions) * 100);
            
            const data = {
                studentId,
                score,
                totalQuestions,
                percentage,
                timeSpent,
                examDate: new Date().toISOString(),
                status: percentage >= 70 ? 'PASS' : 'FAIL' // 70% passing threshold
            };

            const response = await makeRequest('submitExam', data);
            return response;

        } catch (error) {
            console.error('[API] Error submitting exam:', error);
            throw new Error('Failed to submit exam results. Please try again.');
        }
    }

    /**
     * Log event to Google Sheets
     * @param {string} eventType - Type of event
     * @param {Object} eventData - Event data
     * @returns {Promise<Object>} Log result
     */
    async function logEvent(eventType, eventData) {
        try {
            const data = {
                eventType,
                eventData,
                timestamp: new Date().toISOString()
            };

            const response = await makeRequest('logEvent', data);
            return response;

        } catch (error) {
            console.error('[API] Error logging event:', error);
            // Don't throw - logging failures shouldn't break functionality
            return { status: 'warning', message: 'Event not logged' };
        }
    }

    /**
     * Utility: Sleep function
     * @param {number} ms - Milliseconds to sleep
     */
    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Validate API configuration
     * @returns {boolean} Whether configuration is valid
     */
    function isConfigured() {
        return CONFIG.BASE_URL && !CONFIG.BASE_URL.includes('YOUR_APPS_SCRIPT');
    }

    // Public API
    return {
        getQuestions,
        submitAnswer,
        submitExam,
        logEvent,
        isConfigured,
        
        // Expose config for debugging
        get config() {
            return { ...CONFIG };
        },
        
        // Allow configuration update
        configure(newConfig) {
            Object.assign(CONFIG, newConfig);
            console.log('[API] Configuration updated:', CONFIG);
        }
    };
})();

// Make API available globally
window.API = API;