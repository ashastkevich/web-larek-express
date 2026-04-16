import mongoose from 'mongoose';

export interface IImage {
    fileName: string,
    originalName: string
}

export interface IProduct {
    title: string,
    image: IImage,
    category: string,
    description?: string,
    price?: number | null
}

const ImageSchema = new mongoose.Schema<IImage>({
  fileName: {
    type: String,
    required: true,
  },
  originalName: {
    type: String,
    required: true,
  },
});

const ProductSchema = new mongoose.Schema<IProduct>({
  title: {
    type: String,
    required: true,
    minLength: 2,
    maxLength: 30,
  },
  image: ImageSchema,
  category: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  price: {
    type: Number,
    default: null,
  },
});

export const PaymentMethod = {
  Card: 'card',
  Online: 'online',
} as const;

export interface Order {
  payment: typeof PaymentMethod,
  email: string,
  phone: string,
  address: string,
  total: number,
  items: string[]
}

export default mongoose.model<IProduct>('product', ProductSchema);
