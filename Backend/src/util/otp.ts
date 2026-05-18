import nodemailer from 'nodemailer';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { redisClient } from '../config/redis'; // Đảm bảo đường dẫn này đúng với file redis.ts của bạn
import { AppError } from './appError';

dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const generateOTP = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

const hashData = (data: string): string => {
    return crypto.createHash('sha256').update(data).digest('hex');
};

export const sendEmail = async (email: string) => {
    try {
        const otp = generateOTP();
        const hashedOtp = hashData(otp);

        await redisClient.setEx(`otp:${email}`, 300, hashedOtp);

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Mã xác thực OTP của bạn',
            html: `
                <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee;">
                    <h3>Mã xác thực của bạn là:</h3>
                    <h1 style="color: #4A90E2;">${otp}</h1>
                    <p>Mã này có hiệu lực trong vòng 5 phút.</p>
                </div>
            `,
        };

        await transporter.sendMail(mailOptions);
    } catch (error) {
        console.error('Error sending OTP email:', error);
        throw new AppError('Không thể gửi email OTP', 500);
    }
};

export const verify = async (email: string, otp: string) => {
    try {
        const hashedOtp = await redisClient.get(`otp:${email}`);
        
        if (!hashedOtp) {
            throw new AppError('OTP không tồn tại hoặc đã hết hạn', 400);
        }

        const hashedOtpInput = hashData(otp);
        
        if (hashedOtp !== hashedOtpInput) {
            throw new AppError('OTP không hợp lệ', 400);
        }

        const verifyToken = crypto.randomBytes(32).toString('hex');
        
        await redisClient.setEx(`verifyToken:${verifyToken}`, 3600, email);
        
        await redisClient.del(`otp:${email}`);

        return { 
            message: "OTP hợp lệ", 
            verifyToken: verifyToken 
        };
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }
        console.error('Lỗi khi xác minh OTP:', error);
        throw new AppError('Đã xảy ra lỗi khi xác minh OTP', 500);
    }
};