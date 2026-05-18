import { Request, Response, NextFunction } from 'express';
import { AppError } from '../util/appError';
export const requirePermission = (perm: string) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const userPerms = req.user?.permissions || [];

        if (!req.user) {
            return next(new AppError("Bạn chưa đăng nhập", 401));
        }

        if (!userPerms.includes(perm)) {
            return next(new AppError("Bạn không có quyền", 403));
        }
        next();
    };
};