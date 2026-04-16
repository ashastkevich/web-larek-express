import { NextFunction, Request, Response } from 'express';
import { faker } from '@faker-js/faker';
import { Error as MongooseError } from 'mongoose';
import BadRequestError from '../errors/bad-request-error';
import Product, { Order } from '../models/product';
import BasicError from '../errors/basic-error';

const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order: Order = req.body;
    if (!order.address
      || !order.email
      || !order.items
      || !order.payment
      || !order.phone
      || !order.total) {
      return next(new BadRequestError('Переданы некорректные данные в методы создания заказа'));
    }
    const productList = await Product.find({
      _id: { $in: order.items },
      price: { $exists: true, $ne: null },
    });
    if (productList.length !== order.items.length) {
      return next(new BadRequestError('Невалидный состав заказа'));
    }
    let calculatedTotal = 0;
    productList.forEach((product) => {
      if (product.price) {
        calculatedTotal += product.price;
      } else {
        calculatedTotal += 0;
      }
    });
    if (order.total !== calculatedTotal) {
      return next(new BadRequestError('Указанная сумма заказа не совпадает с общей суммой товаров'));
    }
    return res.status(201).send({ id: faker.string.uuid(), total: order.total });
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(error.message));
    }
    return next(new BasicError('Ошибка сервера', 500));
  }
};

export default createOrder;
