import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { TokenPayload } from '../interface/auth';
import { AppError } from '../util/appError';


export const authMiddleware = ( req: Request, res: Response, next: NextFunction) => {
    try {
        const header = req.headers.authorization;
        if (!header?.startsWith('Bearer ')) {
            return next(new AppError('Bạn chưa đăng nhập (thiếu token)', 401));
        }
        const token = header.split(' ')[1];
        if (!token) {
            return next(new AppError('Token không hợp lệ', 401));
        }

        const decoded = jwt.verify( token, process.env.JWT_SECRET!) as TokenPayload;

        req.user = {
            employeeID: decoded.employeeId,
            departmentID: decoded.departmentId,
            role: decoded.role,
            permissions: decoded.permissions || []
        };

        next();
    } catch (err: any) {
        return next(new AppError('Token hết hạn hoặc không hợp lệ', 401));
    }
};

export const allowRoles = (...roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {

        if (!req.user) {
            return next(new AppError("Bạn chưa đăng nhập", 401));
        }
        if (!roles.includes(req.user.role)) {
            return next(new AppError("Bạn không có quyền truy cập chức năng này", 403));
        }

        next();
    };
};

export const allowPermissions = (  perms: string[], mode: 'AND' | 'OR' = 'OR') => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new AppError("Bạn chưa đăng nhập", 401));
        }

        const userPerms = req.user.permissions || [];

        const hasPerm = mode === 'AND'
            ? perms.every(p => userPerms.includes(p))
            : perms.some(p => userPerms.includes(p));

        if (!hasPerm) {
            return next(new AppError("Bạn không có quyền thực hiện thao tác này", 403));
        }

        next();
    };
};