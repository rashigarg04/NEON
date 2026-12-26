import { Car } from 'lucide-react';
import ProductCollection from './ProductCollection';

function AutomotiveProducts(props) {
  return (
    <ProductCollection
      id="automotive-products"
      collectionKey="automotive"
      eyebrow="Section 16 · Automotive & Transportation"
      icon={Car}
      title="Automotive & Transportation Products"
      description="Passenger and commercial vehicle systems, automotive spare parts, braking assemblies, tyres, batteries, and engine components."
      {...props}
    />
  );
}

export default AutomotiveProducts;
