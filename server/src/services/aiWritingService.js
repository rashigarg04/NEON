import { generateAiCompletion } from './aiGatewayService.js';

const clean = (val, max = 300) =>
  typeof val === 'string' ? val.trim().slice(0, max) : '';

export async function generateProductDescriptionDraft({
  productName,
  category,
  countryOfOrigin,
  specifications = '',
}) {
  const name = clean(productName, 150);
  const cat = clean(category, 100);
  const origin = clean(countryOfOrigin, 80);
  const specs = clean(specifications, 1000);

  const specLines = specs
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const aiResult = await generateAiCompletion({
    systemInstruction:
      'You are a B2B technical copywriter for an international export-import marketplace. Write a clear, professional, factual product description using ONLY the supplied details. Do not invent certifications, prices, or warranties.',
    userPrompt: `Product Name: ${name}\nCategory: ${cat || 'General'}\nCountry of Origin: ${origin || 'Not specified'}\nSpecifications:\n${specs || 'None provided'}`,
    maxTokens: 280,
  });

  const fallbackDescription = [
    `${name} is a commercial-grade B2B offering${cat ? ` in the ${cat} category` : ''}${origin ? `, manufactured in ${origin}` : ''}.`,
    specLines.length > 0
      ? `Key technical parameters include ${specLines.slice(0, 4).join('; ')}.`
      : 'Technical specifications and export packaging details can be confirmed upon formal RFQ.',
    'Available for international wholesale procurement and custom quotation requests.',
  ].join(' ');

  const summary = `${name}${origin ? ` (${origin})` : ''}${cat ? ` — ${cat}` : ''}`;
  const keywords = [
    ...new Set(
      [name, cat, origin, ...specLines.map((s) => s.split(':')[0])]
        .join(' ')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3)
    ),
  ].slice(0, 8);

  const highlights = [
    origin ? `Origin: ${origin}` : null,
    cat ? `Category: ${cat}` : null,
    ...specLines.slice(0, 3),
  ].filter(Boolean);

  return {
    description: aiResult.text || fallbackDescription,
    summary,
    keywords,
    highlights,
    aiUsed: aiResult.aiUsed,
    fallbackReason: aiResult.fallbackReason,
  };
}

export async function generateEnquiryDraft({
  mode = 'enquiry',
  productName = '',
  quantity = '',
  unit = 'Units',
  destinationMarket = '',
  currentText = '',
}) {
  const product = clean(productName, 150) || 'the listed product';
  const qty = quantity ? `${quantity} ${clean(unit, 30) || 'Units'}` : '';
  const dest = clean(destinationMarket, 100);
  const originalText = clean(currentText, 2000);

  const missingFields = [];
  if (mode === 'enquiry') {
    if (!qty) missingFields.push('Requested quantity');
    if (!dest) missingFields.push('Destination country/port');
    if (!/fob|cif|exw|ddp|incoterm/i.test(originalText)) {
      missingFields.push('Preferred Incoterms (e.g., FOB / CIF)');
    }
    if (!/cert|iso|ce|pack/i.test(originalText)) {
      missingFields.push('Packaging or compliance requirements');
    }
  }

  const aiResult = await generateAiCompletion({
    systemInstruction:
      mode === 'reply'
        ? 'You are a B2B export sales coordinator. Draft a polite, concise supplier response to a buyer enquiry. Never invent prices or delivery dates not present in the input.'
        : 'You are a B2B procurement specialist. Draft a clear, professional buyer RFQ enquiry message using the provided details. Preserve the user intent without inventing specs.',
    userPrompt: `Mode: ${mode}\nProduct: ${product}\nQuantity: ${qty || 'Not specified'}\nDestination: ${dest || 'Not specified'}\nOriginal User Draft: ${originalText || 'None'}`,
    maxTokens: 220,
  });

  let fallbackDraft = '';
  if (mode === 'reply') {
    fallbackDraft = `Thank you for your enquiry regarding ${product}. We have reviewed your requirements${
      qty ? ` for ${qty}` : ''
    }${dest ? ` with delivery to ${dest}` : ''}. Please confirm your preferred Incoterms (FOB/CIF) and target delivery schedule so we can share a formal quotation and lead time.${
      originalText ? `\n\nAdditional note: ${originalText}` : ''
    }`;
  } else {
    fallbackDraft = `Hello, we are interested in sourcing ${product}${
      qty ? ` (estimated quantity: ${qty})` : ''
    }${dest ? ` for delivery to ${dest}` : ''}. Please share your unit quotation, minimum order quantity, production lead time, export packaging details, and available Incoterms (FOB/CIF).${
      originalText ? `\n\nSpecific requirements: ${originalText}` : ''
    }`;
  }

  return {
    draft: aiResult.text || fallbackDraft,
    originalText,
    missingFields,
    aiUsed: aiResult.aiUsed,
    fallbackReason: aiResult.fallbackReason,
  };
}
