import { celebrate, Joi, Segments } from 'celebrate';
import {
  Order, PaymentMethod, IImage, IProduct,
} from '../models/product';

const orderSchema = Joi.object<Order>({
  payment: Joi.string().valid(PaymentMethod.Card, PaymentMethod.Online).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().required(),
  address: Joi.string().required(),
  total: Joi.number().required(),
  items: Joi.array().required(),
});

const imageSchema = Joi.object<IImage>({
  fileName: Joi.string().required(),
  originalName: Joi.string().required(),
});

const productSchema = Joi.object<IProduct>({
  title: Joi.string().min(2).max(30).required(),
  image: imageSchema.required(),
  category: Joi.string().required(),
  description: Joi.string().optional(),
  price: Joi.number().allow(null).optional(),
});

export const validateOrder = celebrate({
  [Segments.BODY]: orderSchema,
});

export const validateProduct = celebrate({
  [Segments.BODY]: productSchema,
});
