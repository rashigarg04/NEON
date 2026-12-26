import { Stethoscope } from 'lucide-react';
import ProductCollection from './ProductCollection';

function MedicalProducts(props) {
  return (
    <ProductCollection
      id="medical-products"
      collectionKey="medical"
      eyebrow="Section 17 · Medical & Healthcare"
      icon={Stethoscope}
      title="Medical & Healthcare Products"
      description="Hospital equipment, diagnostic instruments, laboratory devices, healthcare supplies, and medical consumables."
      complianceNote="Medical compliance and regulatory certifications are shown only when verified and recorded in the product database."
      {...props}
    />
  );
}

export default MedicalProducts;
