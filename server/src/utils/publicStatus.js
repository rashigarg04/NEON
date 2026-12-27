// What visitors may see. Rejections stay private, and "verified" needs evidence.
export function publicStatus(supplier) {
  const status = supplier?.verificationStatus;
  if (status === 'verified' && supplier.verificationEvidence) return 'verified';
  return status === 'pending' || status === 'under_review' ? 'pending' : 'unverified';
}