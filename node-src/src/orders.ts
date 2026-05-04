import cuid from 'cuid';
import * as db from './db';
import { ProductDocument } from './products';

type OrderStatus = 'CREATED' | 'PENDING' | 'COMPLETED';

interface OrderDocument extends db.Document {
  _id: string;
  buyerEmail: string;
  products: string[] | ProductDocument[];
  status: OrderStatus;
}

interface ListOptions {
  offset?: number;
  limit?: number;
  productId?: string;
  status?: OrderStatus;
}

const orderSchema = new db.Schema({
  _id: { type: String, default: cuid },
  buyerEmail: { type: String, required: true },
  products: [{
    type: String,
    ref: 'Product',
    index: true,
    required: true
  }],
  status: {
    type: String,
    index: true,
    default: 'CREATED',
    enum: ['CREATED', 'PENDING', 'COMPLETED']
  }
});

const Order = db.model<OrderDocument>('Order', orderSchema);

async function list(options: ListOptions = {}): Promise<OrderDocument[]> {
  const { offset = 0, limit = 25, productId, status } = options;

  const productQuery = productId ? { products: productId } : {};
  const statusQuery = status ? { status: status } : {};

  const query = {
    ...productQuery,
    ...statusQuery
  };

  return Order.find(query)
    .sort({ _id: 1 })
    .skip(offset)
    .limit(limit) as unknown as OrderDocument[];
}

async function get(_id: string): Promise<OrderDocument | null> {
  return Order.findById(_id).populate('products') as unknown as OrderDocument | null;
}

async function create(fields: Partial<OrderDocument>): Promise<OrderDocument> {
  const order = await Order.create(fields);
  return order.populate('products') as unknown as OrderDocument;
}

export {
  create,
  get,
  list,
  OrderDocument,
  OrderStatus
};