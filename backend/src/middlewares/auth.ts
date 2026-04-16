// middlewares/auth.ts
import { NextFunction, Request, Response } from 'express';
import dotenv from 'dotenv';
import jwt, { JwtPayload } from 'jsonwebtoken';
// import jwt from 'jsonwebtoken';
import AuthError from '../errors/auth-error';

export interface SessionRequest extends Request {
    user?: JwtPayload;
}

dotenv.config();
const { JWT_ACCESS_SECRET } = process.env;

export default (req: SessionRequest, _res: Response, next: NextFunction) => {
  const { authorization } = req.headers;
  // console.log('Authorization header:', authorization);
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new AuthError('Необходима авторизация auth'));
  }

  const token = authorization.replace('Bearer ', '');
  // console.log('Extracted token:', token);
  let payload: JwtPayload;

  try {
    payload = jwt.verify(token, JWT_ACCESS_SECRET!) as JwtPayload;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return next(new AuthError('Токен истек, необходима повторная авторизация'));
    }
    if (err instanceof jwt.JsonWebTokenError) {
      return next(new AuthError('Невалидный токен'));
    }
    return next(new AuthError('Ошибка авторизации'));
  }

  req.user = payload; // записываем пейлоад в объект запроса

  return next(); // пропускаем запрос дальше
};
