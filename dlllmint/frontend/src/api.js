/**
 * API SERVICE LAYER - Single Model Architecture
 * Single source of truth for all backend communication
 *
 * Architecture:
 *   1. Disease Service → /predict  (EfficientNetB0: returns disease name OR "other" for non-coconut)
 *   2. Disease Service → /chat     (AI advisor for detected diseases)
 *
 * "other" class from the model maps to the purple "Not a Coconut" UI flow.
 */

// Disease/EfficientNetB0 service URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Log configuration in dev
if (import.meta.env.DEV) {
  console.log('========================================');
  console.log('🔗 API Configuration Loaded');
  console.log('🔗 Disease Service:', API_BASE_URL);
  console.log('🔗 Environment:', import.meta.env.MODE);
  console.log('========================================');
}

/**
 * Detects disease from uploaded leaf image using EfficientNetB0.
 * If the model returns "other", it means the image is not a coconut —
 * this triggers the purple UI via isNotCoconut: true.
 *
 * @param {File} imageFile - The image file to analyze
 * @returns {Promise<{disease_name: string, isNotCoconut: boolean, isUnknown: boolean}>}
 */
export const detectDisease = async (imageFile) => {
  try {
    if (import.meta.env.DEV) {
      console.log('🚀 Starting detection (EfficientNetB0)...');
    }

    const diseaseFormData = new FormData();
    diseaseFormData.append('file', imageFile);

    const diseaseResponse = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      body: diseaseFormData
    });

    if (!diseaseResponse.ok) {
      const errorData = await diseaseResponse.json().catch(() => ({ detail: 'Backend Unreachable' }));
      throw new Error(errorData.detail || 'Prediction failed');
    }

    const diseaseResult = await diseaseResponse.json();

    if (import.meta.env.DEV) {
      console.log('✅ Model Result:', diseaseResult);
    }

    // ========== NOT COCONUT: model returned "other" → purple UI ==========
    const isNotCoconut = diseaseResult.disease_name &&
      diseaseResult.disease_name.toLowerCase() === 'other';

    if (isNotCoconut) {
      if (import.meta.env.DEV) {
        console.log('🛑 Not a coconut (model returned "other")');
      }
      return {
        disease_name: 'not_coconut',
        isNotCoconut: true,
        isUnknown: false,
        isValid: false,
        classified_as: 'other'
      };
    }

    // ========== UNKNOWN: model could not identify the disease ==========
    const isUnknown = diseaseResult.disease_name &&
      (diseaseResult.disease_name.toLowerCase() === 'unknown' ||
        diseaseResult.disease_name.toLowerCase() === 'unknown disease');

    return {
      ...diseaseResult,
      isNotCoconut: false,
      isUnknown: isUnknown,
      isValid: !isUnknown,
    };

  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('❌ Detection error:', error);
    }
    throw error;
  }
};

/**
 * Sends question to AI advisor about detected disease
 * NOTE: Should NOT be called if disease is "unknown" or "not_coconut"
 */
export const askAdvisor = async (diseaseName, question, language) => {
  // Safety check: Don't call advisor for unknown/not-coconut
  if (diseaseName.toLowerCase() === 'unknown' ||
    diseaseName.toLowerCase() === 'unknown disease' ||
    diseaseName.toLowerCase() === 'not_coconut') {
    console.warn('⚠️ Attempted to call advisor for invalid disease - blocked');
    return { answer: 'Please upload a clearer photo of a coconut leaf for diagnosis.' };
  }

  const endpoint = `${API_BASE_URL}/chat`;

  if (import.meta.env.DEV) {
    console.log('📤 Sending chat request to:', endpoint);
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        disease_name: diseaseName,
        question: question,
        language: language === 'tamil' ? 'ta' : 'en'
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Advisor Offline' }));
      throw new Error(errorData.detail || 'Chat failed');
    }

    const data = await response.json();

    if (import.meta.env.DEV) {
      console.log('✅ Chat result:', data);
    }

    return data;

  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('❌ Chat error:', error);
    }
    throw error;
  }
};

/**
 * Health check endpoint (disease service)
 */
export const checkHealth = async () => {
  const endpoint = `${API_BASE_URL}/health`;

  try {
    const response = await fetch(endpoint);

    if (!response.ok) {
      throw new Error('Health check failed');
    }

    const data = await response.json();

    if (import.meta.env.DEV) {
      console.log('✅ Backend health:', data);
    }

    return data;

  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('❌ Health check failed:', error);
    }
    throw error;
  }
};

// Auto-check connection on load (dev only)
if (import.meta.env.DEV) {
  checkHealth()
    .then(() => console.log('✅ Disease service connection successful!'))
    .catch(() => console.error('❌ Disease service connection failed! Ensure backend is running.'));
}