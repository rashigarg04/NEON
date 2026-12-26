import { Cpu } from 'lucide-react';
import ProductCollection from './ProductCollection';

function ElectronicsProducts(props) {
  return (
    <ProductCollection
      id="electronics-products"
      collectionKey="electronics"
      eyebrow="Section 15 · Electronics & Technology"
      icon={Cpu}
      title="Electronics & Technology Products"
      description="Electronic components, electrical equipment, industrial electronics, semiconductors, and commercial power hardware."
      {...props}
    />
  );
}

export default ElectronicsProducts;
