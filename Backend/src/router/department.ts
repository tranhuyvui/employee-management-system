import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import { getDepartmentsController, getEmployeeCountByDepartmentController, getRolesController } from "../controller/department";

const router = Router();

router.get('/', authMiddleware, getDepartmentsController)
router.get('/roles', authMiddleware, getRolesController)
router.get('/hr/dashboard/employee-count', authMiddleware, getEmployeeCountByDepartmentController)


export default router;