import { ShoppingBag } from 'lucide-react';
import ProductCollection from './ProductCollection';

function ConsumerProducts(props) {
  return (
    <ProductCollection
      id="consumer-products"
      collectionKey="consumer"
      eyebrow="Section 18 · Consumer & Lifestyle"
      icon={ShoppingBag}
      title="Consumer & Lifestyle Products"
      description="Clothing and garments, footwear, commercial furniture, home and kitchen goods, personal care, and general merchandise."
      {...props}
    />
  );
}

export default ConsumerProducts;
