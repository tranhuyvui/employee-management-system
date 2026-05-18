import { Request, Response, NextFunction } from "express";
import { getDepartments, getEmployeeCountByDepartment, getRoles } from "../service/department";
import { AppError } from "../util/appError";

export const getDepartmentsController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await getDepartments();

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách phòng ban thành công",
            data: result
        });
    } catch (err) {
        next(err);
    }
}
export const getRolesController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await getRoles();

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách chức vụ thành công",
            data: result
        });
    } catch (err) {
        next(err);
    }
}
export const getEmployeeCountByDepartmentController = async (req: Request,res: Response,next: NextFunction) => {
    try {
        if (req.user?.role !== 'HR_MANAGER') {
            throw new AppError("Bạn không có quyền truy cập", 403);
        }
        const data = await getEmployeeCountByDepartment();

        return res.status(200).json({
            message: 'Lấy thống kê nhân viên theo phòng ban thành công',
            data
        });
    } catch (error) {
        next(error);
    }
};