import { Cog } from 'lucide-react';
import ProductCollection from './ProductCollection';

function IndustrialProducts(props) {
  return (
    <ProductCollection
      id="industrial-products"
      collectionKey="industrial"
      eyebrow="Section 13 · Industrial & Commercial"
      icon={Cog}
      title="Industrial & Commercial Products"
      description="Industrial machinery, manufacturing equipment, industrial tools, raw materials, and commercial warehouse hardware."
      {...props}
    />
  );
}

export default IndustrialProducts;
