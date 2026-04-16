import mongoose from 'mongoose';
import { Request, Response, NextFunction } from 'express';
import BadRequestError from '../errors/bad-request-error';

const validateObjId = (paramName: string = 'id') => (req: Request, _res: Response, next: NextFunction) => {
  const id = req.params[paramName];
  if (!mongoose.isValidObjectId(id)) {
    return next(new BadRequestError('Неверный формат Id'));
  }
  return next();
};

export default validateObjId;
