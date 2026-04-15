import { NextFunction, Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';
import bcrypt from 'bcrypt';
import jwt, { JwtPayload } from 'jsonwebtoken';
import dotenv from 'dotenv';
import ms from 'ms';
import User from '../models/user';
import BasicError from '../errors/basic-error';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';
import AuthError from '../errors/auth-error';
import { SessionRequest } from '../middlewares/auth';

dotenv.config();
const {
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  AUTH_ACCESS_TOKEN_EXPIRY,
  AUTH_REFRESH_TOKEN_EXPIRY,
} = process.env;

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      email, password,
    } = req.body;
    if (!email || !password) {
      return next(new BadRequestError('Переданы некорректные данные в метод создания пользователя'));
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: hash,
      tokens: [],
    });
    const accessToken = jwt.sign(
      { _id: user._id },
      JWT_ACCESS_SECRET!,
      { expiresIn: AUTH_ACCESS_TOKEN_EXPIRY! as jwt.SignOptions['expiresIn'] },
    );
    const refreshToken = jwt.sign(
      { _id: user._id },
      JWT_REFRESH_SECRET!,
      { expiresIn: AUTH_REFRESH_TOKEN_EXPIRY! as jwt.SignOptions['expiresIn'] },
    );

    user.tokens.push({ token: refreshToken });
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: ms(AUTH_REFRESH_TOKEN_EXPIRY as ms.StringValue || '7d'),
    });
    return res.status(201).send({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
      accessToken,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('E11000')) {
      return next(new ConflictError('Ошибка при создании пользователя с уже существующим полем email'));
    }
    if (error instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(error.message));
    }
    return next(new BasicError('Ошибка сервера', 500));
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password').select('+tokens');
    if (!user) {
      return next(new AuthError('Неправильная почта или пароль'));
    }
    const matched = await bcrypt.compare(password, user.password);
    if (!matched) {
      return next(new AuthError('Неправильная почта или пароль'));
    }
    const accessToken = jwt.sign(
      { _id: user._id },
      JWT_ACCESS_SECRET!,
      { expiresIn: AUTH_ACCESS_TOKEN_EXPIRY! as jwt.SignOptions['expiresIn'] },
    );
    const refreshToken = jwt.sign(
      { _id: user._id },
      JWT_REFRESH_SECRET!,
      { expiresIn: AUTH_REFRESH_TOKEN_EXPIRY! as jwt.SignOptions['expiresIn'] },
    );

    user.tokens.push({ token: refreshToken });
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: ms(AUTH_REFRESH_TOKEN_EXPIRY as ms.StringValue || '7d'),
    });
    return res.status(200).send({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
      accessToken,
    });
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(error.message));
    }
    return next(new BasicError('Ошибка сервера', 500));
  }
};

export const getCurrentUser = async (req: SessionRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return next(new AuthError('Необходима авторизация getCurrentUser'));
    }
    const user = await User.findById(userId);
    if (!user) {
      return next(new AuthError('Пользователь не найден'));
    }
    return res.status(200).send({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
    });
  } catch (error) {
    return next(new BasicError('Ошибка сервера', 500));
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.cookies;
    if (refreshToken) {
      const user = await User.findOne({ 'tokens.token': refreshToken });
      if (user) {
        user.tokens = user.tokens.filter((t) => t.token !== refreshToken);
        await user.save();
      }
    }
    res.clearCookie('refreshToken', {
      httpOnly: true,
      sameSite: 'lax',
    });
    return res.status(200).send({
      success: true,
      message: 'Выход выполнен успешно',
    });
  } catch (error) {
    return next(new BasicError('Ошибка сервера', 500));
  }
};

export const refreshAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
      return next(new AuthError('Необходима авторизация'));
    }
    let payload: JwtPayload;
    try {
      payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET!) as JwtPayload;
    } catch (err) {
      return next(new AuthError('Необходима авторизация'));
    }
    const user = await User.findOne({ _id: payload._id, 'tokens.token': refreshToken }).select('+tokens');
    if (!user) {
      return next(new AuthError('Пользователь не найден'));
    }
    const newAccessToken = jwt.sign(
      { _id: user._id },
      JWT_ACCESS_SECRET!,
      { expiresIn: AUTH_ACCESS_TOKEN_EXPIRY! as jwt.SignOptions['expiresIn'] },
    );
    return res.status(200).send({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
      accessToken: newAccessToken,
    });
  } catch (error) {
    return next(new BasicError('Ошибка сервера', 500));
  }
};
