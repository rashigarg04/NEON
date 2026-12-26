import path from 'path';
import { extractEntitiesFromQuery } from './aiSearchService.js';
import { searchProducts } from './productSearchService.js';

/**
 * Safely extract printable text from an uploaded buffer WITHOUT executing files.
 * - `.txt`: full UTF-8 text extraction
 * - `.pdf` / `.docx`: lightweight safe ASCII-run extraction fallback with an
 *   explicit limitation notice recommending dedicated parsers (`pdf-parse` /
 *   `mammoth`) for full compressed binary layout parsing.
 */
function extractSafeText(file) {
  const ext = path.extname(file.originalname || '').toLowerCase();

  if (ext === '.txt' || file.mimetype === 'text/plain') {
    return {
      text: file.buffer.toString('utf8').slice(0, 8000).trim(),
      extractionMethod: 'utf8_text',
      limitation: null,
    };
  }

  // Safe non-executing fallback for binary documents (.pdf / .docx)
  const raw = file.buffer.toString('latin1');
  const runs = raw.match(/[A-Za-z][A-Za-z0-9\s,.\-/]{5,}/g) || [];
  const filteredRuns = runs
    .filter((chunk) => !/^(obj|endobj|stream|endstream|xref|trailer)/i.test(chunk.trim()))
    .slice(0, 60);
  const extractedText = filteredRuns.join(' ').replace(/\s+/g, ' ').slice(0, 1500).trim();

  return {
    text: extractedText,
    extractionMethod: 'basic_text_heuristic',
    limitation:
      ext === '.pdf'
        ? 'PDF was read using a basic safe text heuristic. Install a dedicated PDF parser (e.g., pdf-parse) for accurate extraction of compressed or scanned PDFs.'
        : 'DOCX was read using a basic safe text heuristic. Install a dedicated DOCX parser (e.g., mammoth) for full XML document extraction.',
  };
}

export async function processDocumentSearch(file) {
  const { text, extractionMethod, limitation } = extractSafeText(file);
  const extracted = extractEntitiesFromQuery(text);

  let searchPayload = {
    results: [],
    total: 0,
    dataSource: 'none',
    notice: null,
  };

  if (extracted.keywords.length > 0 || extracted.category) {
    searchPayload = await searchProducts({
      category: extracted.category || '',
      keywords: extracted.keywords.slice(0, 12),
      limit: 12,
    });
  }

  return {
    uploaded: true,
    file: {
      originalName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
    },
    extractionMethod,
    extractedTextPreview: text ? text.slice(0, 400) : '',
    extractedKeywords: extracted.keywords.slice(0, 12),
    detectedCategory: extracted.category,
    limitation,
    ...searchPayload,
  };
}
