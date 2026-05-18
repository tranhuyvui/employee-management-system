import { Request, Response, NextFunction } from "express";
import { changeFirstPassword, forgotPassword, getCurrentUser, login, refreshAccessToken } from "../service/auth";
import { AppError } from "../util/appError";
import { redisClient } from "../config/redis";

export const loginController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;
        const result = await login(email, password);
        
        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
}
export const getCurrentUserController = async (req: Request, res: Response, next: NextFunction) => {
    try {   
        const employeeId = req.user!.employeeID
        if (!employeeId) {
            throw new AppError("Bạn chưa đăng nhập", 403);
        }
        const logoutKey = await redisClient.get(`logout-user_${employeeId}`);

        if (logoutKey) {
            return res.status(403).json({
                message: 'Quyền tài khoản đã thay đổi, vui lòng đăng nhập lại',
                forceLogout: true
            });
        }
        const result = await getCurrentUser(employeeId)

        return res.status(200).json({
            success: true,
            message: "Success",
            data: result
        });

    } catch (err) {
        next(err);
    }
}


export const refreshAccessTokenController = async (req: Request, res: Response, next: NextFunction) => {
    try {   
        const refreshToken = req.body.refreshToken;

        if (!refreshToken) {
            throw new AppError("Chưa công cấp refreshToken", 400)
        }

        const accessToken = await refreshAccessToken(refreshToken);
        return res.status(200).json({
            success: true,
            message: "Refresh access token thành công",
            data: {

                accessToken
            }
        });

    } catch (err) {
        console.error("Error refreshing access token:", err);
        next(err);

    }
}

export const logoutController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const refreshToken = req.body.refreshToken;

        if (!refreshToken) {
            throw new AppError("Chưa công cấp refreshToken", 400)
        }

        await refreshAccessToken(refreshToken);

        res.status(200).json({
            success: true,
            message: "Logout thành công"
        });
    } catch (err) {
        next(err);
    }
}
export const changeFirstPasswordController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            throw new AppError("Bạn chưa đăng nhập", 401);  
        }
        const employeeId = req.user!.employeeID;

        const { newPassword } = req.body;

        await changeFirstPassword(employeeId, newPassword);

        res.status(200).json({
            success: true,
            message: "Thay đổi mật khẩu thành công"
        });
    } catch (err) {
        next(err);
    }
}















export const forgotPasswordController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email } = req.body;

        await forgotPassword(email);

        res.status(200).json({
            success: true,
            message: "OTP đã được gửi đến email của bạn"
        });
    } catch (error) {
        next(error);
    }
};


// export const resetPasswordController = async (req: Request, res: Response, next: NextFunction) => {
//     try {
//         const { email, otp, newPassword } = req.body;

//         const result = await resetPassword(email, otp, newPassword);

//         res.status(200).json({
//             success: true,
//             data: result
//         });
//     } catch (error) {
//         next(error);
//     }
// };


export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { refreshToken } = req.body;

        const newAccessToken = await refreshAccessToken(refreshToken);

        return res.status(200).json({
            success: true,
            message: "Lấy accessToken thành công",
            data: newAccessToken
        });
    } catch (error) {
        next(error);
    }
};