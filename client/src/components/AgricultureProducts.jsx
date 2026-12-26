import { Sprout } from 'lucide-react';
import ProductCollection from './ProductCollection';

function AgricultureProducts(props) {
  return (
    <ProductCollection
      id="agriculture-products"
      collectionKey="agriculture"
      eyebrow="Section 14 · Agriculture & Food"
      icon={Sprout}
      title="Agricultural & Food Products"
      description="Grains, cereals, fresh produce, spices, farming equipment, and processed food products with origin and packaging details."
      complianceNote="Certifications and food safety clearances are displayed only when supported by verified product records."
      {...props}
    />
  );
}

export default AgricultureProducts;
