import { Router } from "express";
import { getColleaguesController, getColleagueDetailController, createEmployeeController, getEmployeeProfileController, getEmployeesForHRController, getEmployeeForHRByIdController, updateEmployeeController, updateEmployeeStatusController, getAllEmployeePayrollController, getEmployeeLogsController, rollbackEmployeeLogController, updateAvatarController, getHRManagerDashboardSummaryController, getHRManagerEmployeeRecentController, getEmployeeCountByRoleController, getRecentEmployeeLogsController } from "../controller/employee";

import { authMiddleware } from "../middleware/auth";
import { requirePermission } from "../middleware/requirePermission ";
import { createEmployeeValidator, updateEmployeeValidator } from "../middleware/validateEmployee";
import { validateRequest } from "../middleware/validateRequest";
import { upload } from "../util/upload";

const router = Router();


router.get('/accountant/employees', authMiddleware, requirePermission("VIEW_SALARY"), getAllEmployeePayrollController)  
router.get('/colleagues', authMiddleware, getColleaguesController)
router.get('/profile', authMiddleware, getEmployeeProfileController)
router.get('/hr/employees', authMiddleware, requirePermission("VIEW_EMPLOYEE"), getEmployeesForHRController)
router.get(`/colleague/detail/:EmployeeID`, authMiddleware, getColleagueDetailController)
router.get('/employee-logs', authMiddleware, getEmployeeLogsController);
router.post('/employee-logs/:id/rollback', authMiddleware, rollbackEmployeeLogController)
router.post('/create', authMiddleware, createEmployeeValidator, validateRequest, requirePermission("CREATE_EMPLOYEE"), createEmployeeController)
router.get('/hr/dashboard-summary', authMiddleware, requirePermission("VIEW_EMPLOYEE"), getHRManagerDashboardSummaryController)
router.get('/hr/recent', authMiddleware, getHRManagerEmployeeRecentController);
router.get('/hr/recent-logs', authMiddleware, getRecentEmployeeLogsController)
router.get('/hr/dashboard/employee-count-by-role', authMiddleware, getEmployeeCountByRoleController)
router.get('/hr/employees/:EmployeeID', authMiddleware, requirePermission("VIEW_EMPLOYEE"), getEmployeeForHRByIdController)
router.put('/hr/employees/:EmployeeID', authMiddleware, requirePermission("UPDATE_EMPLOYEE"), updateEmployeeValidator, validateRequest, updateEmployeeController)
router.put('/hr/employees/:EmployeeID/status', authMiddleware, requirePermission("UPDATE_EMPLOYEE"), updateEmployeeStatusController)  
router.put('/profile/avatar', authMiddleware, upload.single('avatarUrl'), updateAvatarController)



export default router;