import { Request, Response, NextFunction } from "express";
import { createEmployee, getAllEmployeePayroll, getColleagueDetail, getColleagues, getEmployeeCountByRole, getEmployeeForHRById, getEmployeeLogs, getEmployeesForHR, getHRManagerDashboardSummary, getHRManagerEmployeeRecent, getHRManagerRecentEmployeeLogs, getMyProfile, rollbackEmployeeLog, updateEmployeeAvatar, updateEmployeeForHR, updateEmployeeStatusForHR } from '../service/employee';

import { AppError } from '../util/appError';
import { uploadToCloudinary } from "../util/uploadToCloudinary";

export const getColleagueDetailController = async ( req: Request, res: Response, next: NextFunction) => {
    try {
        const employeeId = Number(req.params.EmployeeID);

        if (!employeeId) {
            throw new AppError("Thiếu EmployeeID", 400);
        }

        const data = await getColleagueDetail(employeeId);

        if (!data) {
            throw new AppError("Không tìm thấy nhân viên", 404);
        }

        return res.status(200).json({
            success: true,
            message: "Lấy chi tiết nhân viên thành công",
            data
        });

    } catch (err) {
        next(err);
    }
};

export const getColleaguesController = async (req: Request,res: Response,next: NextFunction) => {
    try {
        const employeeId = req.user!.employeeID;
        const departmentId = req.user!.departmentID;
        const data = await getColleagues(employeeId, departmentId);

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách đồng nghiệp thành công",
            data
        });

    } catch (err) {
        next(err);
    }
};

export const getEmployeeProfileController = async ( req: Request, res: Response, next: NextFunction) => {
    try {
        const employeeId = req.user?.employeeID;

        if (!employeeId) {
            throw new AppError("Bạn chưa đăng nhập", 400);
        }

        const data = await getMyProfile(employeeId);

        return res.json({
            message: "Lấy thông tin thành công",
            data
        });
    } catch (err) {
        next(err);
    }
};
export const createEmployeeController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await createEmployee(req.body, req.user);

        res.status(201).json({
            message: 'Tạo nhân viên thành công',
            data: result
        });
    } catch (err) {
        next(err);
    }
}
export const getEmployeesForHRController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user?.role || !req.user?.departmentID || !req.user?.employeeID) {
            throw new AppError("Bạn chưa đăng nhập", 400);
        }
        const result = await getEmployeesForHR(req.user?.role, req.user?.employeeID, req.user?.departmentID );
        res.json({
            message: 'Lấy danh sách nhân viên thành công',
            data: result
        });
    } catch (err) {
        next(err);
    }
}
export const getEmployeeForHRByIdController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const employeeId = Number(req.params.EmployeeID);
        if (!employeeId) {
            throw new AppError("Thiếu EmployeeID", 400);
        }
        const result = await getEmployeeForHRById(employeeId, req.user?.role || '');
        if (!result) {
            throw new AppError("Không tìm thấy nhân viên", 404);
        }
        res.json({
            message: 'Lấy chi tiết nhân viên thành công',
            data: result
        });
    } catch (err) {
        next(err);
    }
}
export const updateEmployeeController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const EmployeeID = Number(req.params.EmployeeID);

        if (!EmployeeID || Number.isNaN(EmployeeID)) {
            return res.status(400).json({
                success: false,
                message: 'EmployeeID không hợp lệ',
            });
        }
        const CurrentEmployeeID = req.user?.employeeID;
        const CurrentRoleName = req.user?.role;
        const CurrentDepartmentID = req.user?.departmentID;
        if (!CurrentEmployeeID || !CurrentRoleName || !CurrentDepartmentID) {
            throw new AppError("Bạn chưa đăng nhập", 400);
        }
        const data = {
            EmployeeID,
            FullName: req.body.FullName,
            BirthDate: req.body.BirthDate,
            Phone: req.body.Phone,
            AvatarUrl: req.body.AvatarUrl,
            Salary: req.body.Salary,
            TaxCode: req.body.TaxCode,
            DepartmentID: req.body.DepartmentID,
            RoleID: req.body.RoleID,
            Status: req.body.Status,
            Email: req.body.Email,
            IsActive: req.body.IsActive,
            RequirePasswordChange: req.body.RequirePasswordChange,
        };

        const result = await updateEmployeeForHR(CurrentEmployeeID, CurrentRoleName, CurrentDepartmentID, data);
        res.status(200).json({
            success: true,
            message: result.Message || 'Cập nhật nhân viên thành công',
        });
    } catch (err) {
        next(err);
    }
}
export const updateEmployeeStatusController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const EmployeeID = Number(req.params.EmployeeID);
        const { Status } = req.body;

        if (!EmployeeID || Number.isNaN(EmployeeID)) {
            return res.status(400).json({
                success: false,
                message: 'EmployeeID không hợp lệ',
            });
        }

        if (!['Active', 'Inactive'].includes(Status)) {
            return res.status(400).json({
                success: false,
                message: 'Trạng thái không hợp lệ',
            });
        }
        if (!req.user?.employeeID || !req.user?.role || !req.user?.departmentID) {
            throw new AppError("Bạn chưa đăng nhập", 400);
        }

        const result = await updateEmployeeStatusForHR({
            CurrentEmployeeID: req.user.employeeID,
            CurrentRoleName: req.user.role,
            CurrentDepartmentID: req.user.departmentID,
            EmployeeID,
            Status,
        });

        res.status(200).json({
            success: true,
            message: result.Message || 'Cập nhật trạng thái nhân viên thành công',
        });
    } catch (err) {
        next(err);
    }
}
export const getAllEmployeePayrollController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user?.role) {
            throw new AppError("Bạn chưa đăng nhập", 400);
        }
        const result = await getAllEmployeePayroll(req.user.role);
        res.json({
            message: 'Lấy bảng lương nhân viên thành công',
            data: result
        });
    } catch (err) {
        next(err);
    }
}

export const getEmployeeLogsController = async (req: Request,res: Response,next: NextFunction) => {
    try {
        if (req.user?.role !== 'HR_MANAGER') {
            throw new AppError("Bạn không có quyền truy cập", 403);
        }
        const logs = await getEmployeeLogs();

        res.status(200).json({
            success: true,
            data: logs
        });
    } catch (error) {
        next(error);
    }
};
export const rollbackEmployeeLogController = async ( req: Request, res: Response, next: NextFunction) => {
    try {
        const logID = Number(req.params.id);

        if (!logID) {
            throw new AppError("Thiếu logID", 400);
        }
        if (!req.user?.employeeID) {
            throw new AppError("Bạn chưa đăng nhập", 400);
        }
        const currentEmployeeID = req.user.employeeID;

        const result = await rollbackEmployeeLog(logID, currentEmployeeID );

        res.status(200).json({
            success: true,
            message: result.Message || 'Rollback thành công',
            data: result
        });
    } catch (error) {
        next(error);
    }
};
export const updateAvatarController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const employeeId = req.user?.employeeID;

        if (!employeeId) {
            throw new AppError("Bạn chưa đăng nhập", 400);
        }
        let avatarUrl = '';
        if (req.file) {
            const uploaded = await uploadToCloudinary('Employee', req.file as Express.Multer.File);
            avatarUrl = uploaded.url;
        }
        if (!avatarUrl) {
            throw new AppError("Không có file ảnh được tải lên", 400);
        }
        await updateEmployeeAvatar(employeeId, avatarUrl);
        res.status(200).json({
            success: true,
            message: 'Cập nhật avatar thành công',
            data: avatarUrl
        });
    } catch (err) {
        next(err);
    }
}

export const getHRManagerDashboardSummaryController = async (req: Request,res: Response,next: NextFunction) => {
    try {
        if (req.user?.role !== 'HR_MANAGER') {
            throw new AppError("Bạn không có quyền truy cập", 403);
        }
        const data = await getHRManagerDashboardSummary();

        return res.status(200).json({
            message: 'Lấy thống kê tổng quan thành công',
            data
        });

    } catch (error) {
        next(error);
    }
};

export const getHRManagerEmployeeRecentController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (req.user?.role !== 'HR_MANAGER') {
            throw new AppError("Bạn không có quyền truy cập", 403);
        }
        const data = await getHRManagerEmployeeRecent();

        return res.status(200).json({
            message: 'Lấy danh sách nhân viên mới nhất thành công',
            data
        });

    } catch (error) {
        next(error);
    }
}
export const getEmployeeCountByRoleController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (req.user?.role !== 'HR_MANAGER') {
            throw new AppError("Bạn không có quyền truy cập", 403);
        }
        const data = await getEmployeeCountByRole();

        return res.status(200).json({
            message: 'Lấy thống kê nhân viên theo chức vụ thành công',
            data
        });

    } catch (error) {
        next(error);
    }
}
//sp_HRManager_GetRecentEmployeeLogs
export const getRecentEmployeeLogsController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (req.user?.role !== 'HR_MANAGER') {
            throw new AppError("Bạn không có quyền truy cập", 403);
        }
        const data = await getHRManagerRecentEmployeeLogs();

        return res.status(200).json({
            message: 'Lấy danh sách log nhân viên mới nhất thành công',
            data
        });

    } catch (error) {
        next(error);
    }
}