import { getPool } from "../config/db";
import { generateToken } from "../util/token";
import bcrypt from 'bcrypt';
import { AppError } from "../util/appError";
import { sendEmail } from "../util/otp";
import { redisClient } from "../config/redis";
import jwt from 'jsonwebtoken'
import crypto from 'crypto';


export const login = async (email: string, password: string) => {
    const pool = getPool();
    const result = await pool.request()
        .input('Email', email)
        .execute('sp_Auth_Login');

    const user = result.recordset[0];
    if (!user) {
        throw new AppError('Email không tồn tại', 404);
    }
    if (user.Status === 'Inactive') {
        throw new AppError('Tài khoản đã bị khóa', 403);
    }
    const inputHash = crypto
        .createHash('sha256')
        .update(password)
        .digest();

    const dbHash = user.PasswordHash as Buffer;

    const isMatch =
        inputHash.length === dbHash.length &&
        crypto.timingSafeEqual(inputHash, dbHash);

    if (!isMatch) {
        throw new AppError('Mật khẩu không đúng', 401);
    }

    const permissions = await getPermissionsByEmployeeId(user.EmployeeID);
    const { accessToken, refreshToken } = createTokens(user, permissions);

    await redisClient.set(
        `refreshToken:${refreshToken}`,
        String(user.EmployeeID),
        { EX: 15 * 24 * 60 * 60 }
    );
    await redisClient.del(`logout-user_${user.EmployeeID}`);

    return {
        accessToken,
        refreshToken,
        requirePasswordChange: user.RequirePasswordChange
    };
};
export const refreshAccessToken = async (refreshToken: string) => {
    const decoded = verifyRefreshToken(refreshToken)

    const employeeID = await redisClient.get(`refreshToken:${refreshToken}`)

    if (!employeeID) {
        throw new AppError('Refresh token không hợp lệ hoặc đã hết hạn', 401)
    }

    if (Number(employeeID) !== decoded.employeeId) {
        throw new AppError('Refresh token không hợp lệ', 401)
    }

    const employee = await getEmployeeById(Number(employeeID))

    if (!employee) {
        throw new AppError('Nhân viên không tồn tại', 404)
    }

    if (employee.Status === 'Inactive') {
        throw new AppError('Tài khoản đã bị khóa', 403)
    }

    const permissions = await getPermissionsByEmployeeId(Number(employeeID))

    return generateToken({
        employeeId: employee.EmployeeID,
        departmentId: employee.DepartmentID,
        role: employee.RoleName,
        permissions
    }, 'accessToken')
}
export const verifyRefreshToken = (refreshToken: string) => {
    const secretKey = process.env.JWT_REFRESH_SECRET

    if (!secretKey) {
        throw new Error('JWT refresh secret is missing')
    }

    return jwt.verify(refreshToken, secretKey) as { employeeId: number }
}
export const getCurrentUser = async (employeeId: number) => {
    const pool = getPool()
    const result = await pool.request()
    .input('EmployeeID', employeeId)
    .execute('sp_Auth_GetCurrentUser')

    const recordsets = result.recordsets as any[]

    const user = recordsets[0][0]
    const permissions = recordsets[1].map((p: any) => p.PermissionCode)
    if (!user) {
        throw new AppError('Người dùng không tồn tại', 404)
    }

    return {
        user: {
            employeeID: user.EmployeeID,
            fullName: user.FullName,
            departmentID: user.DepartmentID,
            departmentName: user.DepartmentName,
            avatar: user.AvatarURL,
            role: user.RoleName
        },
        role: user.RoleName,
        permissions
    }
}
export const getPermissionsByEmployeeId = async (employeeId: number) => {
    const pool = getPool();

    const result = await pool.request()
        .input('employeeId', employeeId)
        .query(`
            SELECT p.PermissionCode
            FROM Employees e
            JOIN Roles r ON e.RoleID = r.RoleID
            JOIN RolePermissions rp ON r.RoleID = rp.RoleID
            JOIN Permissions p ON rp.PermissionID = p.PermissionID
            WHERE e.EmployeeID = @employeeId
        `);

    return result.recordset.map((p: any) => p.PermissionCode);
};
const createTokens = (user: any, permissions: string[]) => {

    const accessToken = generateToken({
        employeeId: user.EmployeeID,
        departmentId: user.DepartmentID,
        role: user.RoleName,
        permissions 
    }, 'accessToken');

    const refreshToken = generateToken({
        employeeId: user.EmployeeID,
        departmentId: user.DepartmentID,
        role: user.RoleName
    }, 'refreshToken');

    return { accessToken, refreshToken };
};
export const forgotPassword = async (email: string) => {
    const pool = getPool();

    const query = `
        SELECT 
            AccountID, IsActive
        FROM Accounts
        WHERE Email = @Email
    `;

    const result = await pool.request()
        .input('Email', email)
        .query(query);

    const account = result.recordset[0];

    if (!account) {
        throw new AppError('Email không tồn tại', 404);
    }
    if (!account.IsActive) {
        throw new AppError('Tài khoản đã bị khóa', 403);
    }
    await sendEmail(email);
}

export const getEmployeeById = async (employeeID: number) => {
    const pool = getPool();

    const result = await pool.request()
        .input('EmployeeID', employeeID)
        .query(`
            SELECT 
                e.EmployeeID,
                e.DepartmentID,
                r.RoleName
            FROM Employees e
            JOIN Roles r ON e.RoleID = r.RoleID
            WHERE e.EmployeeID = @EmployeeID
        `);

    return result.recordset[0] || null;
};


export const logout = async (refreshToken: string) => {
    await redisClient.del(`refreshToken:${refreshToken}`);
}
export const changeFirstPassword = async (employeeID: number, newPassword: string) => {
    try {
        const pool = getPool();
        const newPasswordHash = crypto.createHash('sha256').update(newPassword).digest();
    
        const result = await pool.request()
            .input('EmployeeID', employeeID)
            .input('NewPasswordHash', newPasswordHash)
            .execute('sp_Auth_ChangeFirstPassword');
        
    } catch (error: any) {
        if (error.message) {
            throw new AppError(error.message, 400);
        }
        throw new AppError('Đã có lỗi xảy ra, vui lòng thử lại sau', 500);
    }

}