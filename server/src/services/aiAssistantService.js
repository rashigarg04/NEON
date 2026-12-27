import { extractEntitiesFromQuery } from './aiSearchService.js';
import { generateAiCompletion } from './aiGatewayService.js';
import { listCategories } from './categoryService.js';
import { loadPublishedProducts } from '../utils/productNormalizer.js';

function getNavigationHints(lowerQuery) {
  const links = [];
  if (/(quote|rfq|enquir|message)/.test(lowerQuery)) {
    links.push({ label: 'My Enquiries & Messaging', to: '/enquiries' });
  }
  if (/(order|ship|track|deliver)/.test(lowerQuery)) {
    links.push({ label: 'Order Management', to: '/orders' });
  }
  if (/(supplier|manufacturer|verif)/.test(lowerQuery)) {
    links.push({ label: 'Suppliers Directory', to: '/suppliers' });
  }
  if (/(product|catalog|browse|filter|compar)/.test(lowerQuery) || links.length === 0) {
    links.push({ label: 'Browse All Products', to: '/products' });
  }
  return links.slice(0, 3);
}

export async function runMarketplaceAssistant(rawMessage) {
  const message = String(rawMessage || '').trim();
  const lower = message.toLowerCase();
  const extracted = extractEntitiesFromQuery(message);

  const [{ items }, { categories }] = await Promise.all([
    loadPublishedProducts(),
    listCategories(),
  ]);

  // Match real published products using extracted category & keywords
  const scored = items
    .map((p) => {
      let score = 0;
      const pool = [
        p.productName,
        p.category,
        p.subcategory,
        p.description,
        p.countryOfOrigin,
        ...(p.keywords || []),
        ...(p.technicalSpecifications || []).map((s) => `${s.label} ${s.value}`),
      ]
        .join(' ')
        .toLowerCase();

      if (extracted.category && p.category.toLowerCase().includes(extracted.category.toLowerCase())) {
        score += 4;
      }
      if (extracted.location && p.countryOfOrigin.toLowerCase().includes(extracted.location.toLowerCase())) {
        score += 3;
      }
      for (const kw of extracted.keywords) {
        if (pool.includes(kw)) score += 2;
      }
      return { product: p, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const matchedProducts = scored.map(({ product }) => ({
    id: product.id,
    slug: product.slug,
    productName: product.productName,
    category: product.category,
    countryOfOrigin: product.countryOfOrigin,
    moq: product.moq,
    indicativePrice: product.formattedPrice || 'Quote on Request',
    availabilityStatus: product.availabilityStatus,
    technicalSpecifications: product.technicalSpecifications.slice(0, 3),
  }));

  const suggestedCategories = categories
    .filter((c) => {
      if (extracted.category && c.name.toLowerCase().includes(extracted.category.toLowerCase())) {
        return true;
      }
      return extracted.keywords.some((kw) => c.name.toLowerCase().includes(kw));
    })
    .slice(0, 3)
    .map((c) => ({ name: c.name, slug: c.slug }));

  const navigationLinks = getNavigationHints(lower);

  const catalogContext = matchedProducts.length
    ? matchedProducts
        .map(
          (p) =>
            `- ${p.productName} (${p.category}, Origin: ${p.countryOfOrigin}, MOQ: ${p.moq}, Price: ${p.indicativePrice}, Specs: ${p.technicalSpecifications
              .map((s) => `${s.label}: ${s.value}`)
              .join('; ')})`
        )
        .join('\n')
    : 'No matching published products were found in the current catalog.';

  const aiResult = await generateAiCompletion({
    systemInstruction:
      'You are the NEON B2B Export-Import Marketplace Assistant. Answer concisely using ONLY the provided catalog context. Never invent prices, suppliers, certifications, or availability. If data is missing, say so clearly.',
    userPrompt: `Buyer Question: ${message}\n\nAvailable Matching Catalog Items:\n${catalogContext}\n\nSuggested Categories: ${
      suggestedCategories.map((c) => c.name).join(', ') || 'None'
    }`,
    maxTokens: 320,
  });

  let reply = aiResult.text;
  if (!reply) {
    if (matchedProducts.length > 0) {
      const top = matchedProducts[0];
      const specSummary = top.technicalSpecifications
        .map((s) => `${s.label}: ${s.value}`)
        .join(', ');
      reply = `I found ${matchedProducts.length} matching listing${
        matchedProducts.length === 1 ? '' : 's'
      } in the NEON catalog. Top match: ${top.productName} (${top.category}, Origin: ${
        top.countryOfOrigin
      }, MOQ: ${top.moq}, Pricing: ${top.indicativePrice})${
        specSummary ? ` — Key specs: ${specSummary}.` : '.'
      } Open any item below for full details or to request a formal quote.`;
    } else if (/(quote|rfq|enquir|order|supplier|verif)/.test(lower)) {
      reply =
        'You can request quotes from any product page, track responses and messages under Enquiries, and convert accepted enquiries into order requests under Orders.';
    } else {
      reply =
        'I could not find exact matching products in the current catalog for that query. Try searching by product type (e.g., water pumps, solar inverters, patient monitors) or browsing our 16 global categories.';
    }
  }

  return {
    reply,
    aiUsed: aiResult.aiUsed,
    provider: aiResult.provider,
    fallbackReason: aiResult.fallbackReason,
    products: matchedProducts,
    suggestedCategories,
    navigationLinks,
  };
}
