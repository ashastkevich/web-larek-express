import { NextFunction, Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';
import fs from 'fs';
import path from 'path';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';
import BasicError from '../errors/basic-error';
import Product from '../models/product';

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title, image, category, description, price,
    } = req.body;
    if (!title || !image || !category) {
      return next(new BadRequestError('Переданы некорректные данные в методы создания товара'));
    }
    const extension = path.extname(image.originalName);
    const fileNameWithoutExt = path.parse(image.fileName).name;
    const newFileName = `${fileNameWithoutExt}${extension}`;
    const oldFilePath = path.resolve(process.cwd(), `.${image.fileName}`);
    const newFilePath = path.join(__dirname, '../public/images', newFileName);

    await fs.promises.rename(oldFilePath, newFilePath);
    const createdProduct = await Product.create({
      title,
      image: {
        originalName: image.originalName,
        fileName: `/images/${newFileName}`,
      },
      category,
      description,
      price,
    });

    return res.status(201).send(createdProduct);
  } catch (error) {
    if (error instanceof Error && error.message.includes('E11000')) {
      return next(new ConflictError('Ошибка при создании товара с уже существующим полем title'));
    }
    if (error instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(error.message));
    }
    return next(new BasicError('Ошибка сервера', 500));
  }
};

export const getProducts = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const products = await Product.find({});
    return res.status(200).send({ items: products, total: products.length });
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(error.message));
    }
    return next(new BasicError('Ошибка сервера', 500));
  }
};

export const editProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    const updateData = req.body;
    if (updateData.image && updateData.image.originalName && updateData.image.fileName) {
      const extension = path.extname(updateData.image.originalName);
      const fileNameWithoutExt = path.parse(updateData.image.fileName).name;
      const newFileName = `${fileNameWithoutExt}${extension}`;
      const oldFilePath = path.resolve(process.cwd(), `.${updateData.image.fileName}`);
      const newFilePath = path.join(__dirname, '../public/images', newFileName);

      await fs.promises.rename(oldFilePath, newFilePath);
      updateData.image = {
        originalName: updateData.image.originalName,
        fileName: `/images/${newFileName}`,
      };
    }
    const updatedProduct = await Product.findByIdAndUpdate(productId, updateData, { new: true });
    if (!updatedProduct) {
      return next(new BadRequestError('Товар не найден'));
    }
    return res.status(200).send(updatedProduct);
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(error.message));
    }
    return next(new BasicError('Ошибка сервера', 500));
  }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    const deletedProduct = await Product.findByIdAndDelete(productId);
    if (!deletedProduct) {
      return next(new BadRequestError('Товар не найден'));
    }
    return res.status(200).send(deletedProduct);
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(error.message));
    }
    return next(new BasicError('Ошибка сервера', 500));
  }
};

export const uploadFile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return next(new BadRequestError('Файл не был загружен'));
    }
    const filePath = `/uploads/${req.file.filename}`;
    return res.status(200).send({ fileName: filePath, originalName: req.file.originalname });
  } catch (error) {
    return next(new BasicError('Ошибка сервера', 500));
  }
};
