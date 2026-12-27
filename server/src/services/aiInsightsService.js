import { generateAiCompletion } from './aiGatewayService.js';
import { getSupplierProducts } from './supplierService.js';
import { getProductById } from './productShowcaseService.js';

export async function getSupplierInsights(idOrSlug) {
  const res = await getSupplierProducts(idOrSlug);
  if (!res) return null;

  const { supplier, products } = res;
  const capabilities = supplier.manufacturingCapabilities || [];
  const exportMarkets = supplier.exportMarkets || [];
  const isVerified =
    supplier.verificationStatus === 'verified' &&
    Boolean(supplier.verificationEvidence);

  const missingInfo = [];
  if (!supplier.city) missingInfo.push('City / factory location');
  if (capabilities.length === 0) missingInfo.push('Manufacturing capabilities');
  if (exportMarkets.length === 0) missingInfo.push('Export markets');
  if (!isVerified) missingInfo.push('Completed business verification');
  if (products.length === 0) missingInfo.push('Published product listings');

  const verificationNote = isVerified
    ? `Verified in database (${supplier.verificationEvidence}).`
    : supplier.verificationStatus === 'pending'
      ? 'Verification status in database: Pending review (not yet verified).'
      : 'Verification status in database: Unverified.';

  const aiResult = await generateAiCompletion({
    systemInstruction:
      'Summarize this B2B supplier profile objectively using ONLY the supplied database facts. Never claim a supplier is verified or trustworthy unless verificationStatus is "verified".',
    userPrompt: `Company: ${supplier.companyName}\nCountry: ${supplier.countryOfOperation}\nDB Verification Status: ${supplier.verificationStatus}\nCapabilities: ${capabilities.join(', ') || 'None listed'}\nExport Markets: ${exportMarkets.join(', ') || 'None listed'}\nListed Products Count: ${products.length}\nMissing Info: ${missingInfo.join(', ') || 'None'}`,
    maxTokens: 200,
  });

  const fallbackSummary = `${supplier.companyName} operates from ${
    supplier.city ? `${supplier.city}, ` : ''
  }${supplier.countryOfOperation} with ${products.length} published product${
    products.length === 1 ? '' : 's'
  }${
    capabilities.length > 0
      ? ` and listed capabilities in ${capabilities.slice(0, 3).join(', ')}`
      : ''
  }. ${verificationNote}`;

  return {
    summary: aiResult.text || fallbackSummary,
    capabilityHighlights: capabilities.slice(0, 5),
    missingInfo,
    verificationNote,
    aiUsed: aiResult.aiUsed,
  };
}

export async function getProductInsights(idOrSlug) {
  const res = await getProductById(idOrSlug);
  if (!res) return null;

  const { product } = res;
  const specs = product.technicalSpecifications || [];
  const missingInfo = [];
  if (specs.length === 0) missingInfo.push('Technical specifications');
  if (!product.packagingInformation) missingInfo.push('Packaging information');
  if (product.indicativePrice == null) missingInfo.push('Indicative unit price');
  if (!product.certifications?.length) missingInfo.push('Product certifications');

  const aiResult = await generateAiCompletion({
    systemInstruction:
      'Summarize this B2B product listing objectively using ONLY the supplied specifications and metadata. Do not invent certifications, prices, or performance claims.',
    userPrompt: `Product: ${product.productName}\nCategory: ${product.category}\nOrigin: ${product.countryOfOrigin}\nMOQ: ${product.moq}\nPrice: ${product.formattedPrice || 'Quote on Request'}\nSpecs: ${specs.map((s) => `${s.label}: ${s.value}`).join('; ') || 'None'}\nPackaging: ${product.packagingInformation || 'Not specified'}`,
    maxTokens: 200,
  });

  const fallbackSummary = `${product.productName} (${product.category}) is sourced from ${
    product.countryOfOrigin
  } with an MOQ of ${product.moq}${
    specs.length > 0
      ? `. Key specifications: ${specs
          .slice(0, 3)
          .map((s) => `${s.label}: ${s.value}`)
          .join(', ')}`
      : ''
  }. ${
    product.formattedPrice
      ? `Indicative pricing is ${product.formattedPrice}.`
      : 'Pricing is available on request via formal RFQ.'
  }`;

  return {
    summary: aiResult.text || fallbackSummary,
    specHighlights: specs.map((s) => `${s.label}: ${s.value}`),
    missingInfo,
    aiUsed: aiResult.aiUsed,
  };
}
