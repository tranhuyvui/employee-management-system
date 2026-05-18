import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../util/appError';

export const validateLogin = [
    body('email')
        .notEmpty().withMessage('Email không được để trống')
        .isEmail().withMessage('Email không hợp lệ'),

    body('password')
        .notEmpty().withMessage('Password không được để trống')
        .isLength({ min: 6 }).withMessage('Password tối thiểu 6 ký tự')
];