import { Request, Response, NextFunction } from 'express';
import BasicError from '../errors/basic-error';

const errorHandler = (
  error: Error | BasicError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const statusCode = error instanceof BasicError ? error.statusCode : 500;
  const message = error.message || 'Ошибка сервера';
  return res.status(statusCode).json({ message });
};

export default errorHandler;
