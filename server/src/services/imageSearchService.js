import { env } from '../config/env.js';

/**
 * Image-Based Product Search Service
 * ----------------------------------
 * Safely handles validated image uploads kept in memory (never written to disk
 * or executed). When an external vision/image-recognition API key is configured
 * (`IMAGE_RECOGNITION_API_KEY`), wire the provider call inside this service.
 *
 * Until a real vision service is configured, this honestly reports that no
 * AI image recognition was performed while confirming upload validation.
 */
export async function processImageSearch(file) {
  const fileInfo = {
    originalName: file.originalname,
    mimeType: file.mimetype,
    sizeBytes: file.size,
  };

  if (!env.imageRecognitionApiKey) {
    return {
      uploaded: true,
      file: fileInfo,
      aiRecognitionUsed: false,
      status: 'upload_received_no_vision_service',
      detectedLabels: [],
      results: [],
      notice:
        'Image uploaded and validated successfully. No AI image recognition service is currently configured (IMAGE_RECOGNITION_API_KEY is empty), so visual matching was not executed.',
    };
  }

  return {
    uploaded: true,
    file: fileInfo,
    aiRecognitionUsed: false,
    status: 'vision_provider_integration_pending',
    detectedLabels: [],
    results: [],
    notice:
      'Image upload validated. External vision provider integration can be connected in processImageSearch().',
  };
}
