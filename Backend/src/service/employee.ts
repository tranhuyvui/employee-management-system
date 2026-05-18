import { getPool } from '../config/db';
import crypto from 'crypto';
import sql from 'mssql';
import { encrypt } from '../util/encrypt';
import { AppError } from '../util/appError';
import { decrypt } from '../util/decrypt';
import { IEmployeeDetail, IEmployeeListInfo, IEmployeeSalary, IUpdateEmployeeForHR } from '../interface/employee';
import { redisClient } from '../config/redis';

export const getColleagueDetail = async (employeeId: number) => {
    const pool = getPool();

    const result = await pool.request()
        .input('EmployeeID', employeeId)
        .execute('sp_Employee_GetColleagueDetail');

    const data = result.recordset[0];

    if (!data) return null;

    return data;
};

export const getColleagues = async (employeeId: number, departmentId: number) => {
    const pool = getPool();

    const result = await pool.request()
        .input('CurrentEmployeeID', employeeId)
        .input("DepartmentID", departmentId)
        .execute('sp_Employee_GetColleagues');

    return result.recordset;

};

const checkEmailExist = async (email: string) => {
    const pool = getPool();

    const result = await pool.request()
        .input('Email', email)
        .query(`
            SELECT 1
            FROM Accounts
            WHERE Email = @Email
        `);

    return result.recordset.length > 0;
};
const checkRoleExist = async (roleID: number) => {
    const pool = getPool();

    const result = await pool.request()
        .input('RoleID', roleID)
        .query(`
            SELECT 1
            FROM Roles
            WHERE RoleID = @RoleID
        `);

    return result.recordset.length > 0;
};
const checkDepartmentExist = async (departmentID: number) => {
    const pool = getPool();

    const result = await pool.request()
        .input('DepartmentID', departmentID)
        .query(`
            SELECT 1
            FROM Departments
            WHERE DepartmentID = @DepartmentID
        `);

    return result.recordset.length > 0;
};

export const getMyProfile = async (employeeId: number) => {

    const pool = getPool();

    const result = await pool.request()
        .input('EmployeeID', employeeId)
        .execute('sp_GetEmployeeDetail');

    const employee = result.recordset[0];

    if (!employee) {
        throw new AppError("Không tìm thấy thông tin", 404);
    }
    if (employee.Salary !== null) {
        employee.Salary = decrypt(employee.Salary);
    }
    if (employee.TaxCode !== null) {
        employee.TaxCode = decrypt(employee.TaxCode);
    }
    return employee;
};
export const getEmployeesForHR = async (role: string, employeeId: number, departmentId: number):Promise<IEmployeeListInfo[]> => { 
    const pool = getPool();

    let result;
    if (role === 'HR_MANAGER') {
        result = await pool.request()
            .input('CurrentEmployeeID', employeeId)
            .execute('sp_HRManager_GetEmployees');
    }
    else if (role === 'HR_STAFF') {
        result = await pool.request()
            .input('CurrentDepartmentID', departmentId)
            .input('CurrentEmployeeID', employeeId)
            .execute('sp_HRStaff_GetEmployees');
    }
    else if (role === 'DEPARTMENT_MANAGER') {
        result = await pool.request()
        .input('CurrentDepartmentID', departmentId)
        .input('CurrentEmployeeID', employeeId)
        .execute('sp_DepartmentManager_GetEmployees');
    }
    else {
        throw new AppError('Vai trò không hợp lệ', 400);
    }
    result.recordset.forEach((employee: any) => {
        if (employee.Salary !== null) {
            employee.Salary = decrypt(employee.Salary);
        }
        if (employee.TaxCode !== null) {
            employee.TaxCode = decrypt(employee.TaxCode);
        }
    })
    return result.recordset as IEmployeeListInfo[];
}
export const getEmployeeForHRById = async (employeeId: number, role: string) => {
    const pool = getPool();

    const result = await pool.request()
        .input('EmployeeID', employeeId)
        .execute('sp_GetEmployeeDetail');

    if (result.recordset.length === 0) {
        throw new AppError('Không tìm thấy nhân viên', 404);
    }
    if (result.recordset[0].Salary !== null) {
        result.recordset[0].Salary = decrypt(result.recordset[0].Salary);
    }
    if (result.recordset[0].TaxCode !== null) {
        result.recordset[0].TaxCode = decrypt(result.recordset[0].TaxCode);
    }

    return result.recordset[0] as IEmployeeDetail;
}
type ChangedField = {
    name: string;
    oldValue: any;
    newValue: any;
    oldValueBinary?: Buffer | null;
    newValueBinary?: Buffer | null;
};
export const createEmployee = async (data: any, user: any) => {
    const pool = getPool();
    const transaction = new sql.Transaction(pool);
    let transactionStarted = false;

    try {
        if (user.role !== 'HR_MANAGER') {
            throw new AppError('Bạn không có quyền tạo nhân viên', 403);
        }

        const isEmailExist = await checkEmailExist(data.Email);

        if (isEmailExist) {
            throw new AppError('Email đã tồn tại', 409);
        }

        const isRoleValid = await checkRoleExist(data.RoleID);

        if (!isRoleValid) {
            throw new AppError('Role không hợp lệ', 400);
        }

        const isDeptValid = await checkDepartmentExist(data.DepartmentID);

        if (!isDeptValid) {
            throw new AppError('Phòng ban không tồn tại', 400);
        }

        const encryptedSalary = encrypt(String(data.Salary));
        const encryptedTaxCode = encrypt(String(data.TaxCode));

        const defaultPassword = '123456';

        const hashedPassword = crypto
            .createHash('sha256')
            .update(defaultPassword)
            .digest();

        await transaction.begin();
        transactionStarted = true;

        const result = await new sql.Request(transaction)
            .input('FullName', sql.NVarChar(150), data.FullName)
            .input('BirthDate', sql.Date, data.BirthDate)
            .input('Phone', sql.VarChar(20), data.Phone)
            .input('TaxCode', sql.VarBinary(sql.MAX), encryptedTaxCode)
            .input('Salary', sql.VarBinary(sql.MAX), encryptedSalary)
            .input('DepartmentID', sql.Int, data.DepartmentID)
            .input('RoleID', sql.Int, data.RoleID)
            .input('Email', sql.VarChar(150), data.Email)
            .input('PasswordHash', sql.VarBinary(64), hashedPassword)
            .execute('sp_HRManager_CreateEmployeeAccount');

        if (!result.recordset || result.recordset.length === 0) {
            throw new AppError('Tạo nhân viên thất bại', 400);
        }

        const newEmployee = result.recordset[0];

        await insertEmployeeLogs(
            transaction,
            newEmployee.EmployeeID,
            [
                {
                    name: 'Employee',
                    oldValue: null,
                    newValue: 'Tạo nhân viên mới',
                    oldValueBinary: null,
                    newValueBinary: null
                }
            ],
            user.employeeID,
            'INSERT'
        );

        await transaction.commit();
        transactionStarted = false;

        return newEmployee;
    } catch (error: any) {
        console.error('Error in createEmployee:', error);
        if (transactionStarted) {
            try {
                await transaction.rollback();
            } catch {}
        }
        if (error instanceof AppError) {
            throw error;
        }
        throw new AppError(error.message || 'Lỗi tạo nhân viên', 400);
    }
};
const buildChangedFields = (
    oldEmployee: any,
    data: IUpdateEmployeeForHR,
    encryptedSalary: Buffer | null,
    encryptedTaxCode: Buffer | null
): ChangedField[] => {
    const changedFields: ChangedField[] = [];

    const addChangedField = (name: string, oldValue: any, newValue: any) => {
        if (newValue === undefined || newValue === null) {
            return;
        }

        const oldText = String(oldValue ?? '');
        const newText = String(newValue ?? '');

        if (oldText !== newText) {
            changedFields.push({
                name,
                oldValue: oldText,
                newValue: newText,
                oldValueBinary: null,
                newValueBinary: null
            });
        }
    };

    addChangedField('DepartmentID', oldEmployee.DepartmentID, data.DepartmentID);
    addChangedField('RoleID', oldEmployee.RoleID, data.RoleID);
    addChangedField('Status', oldEmployee.Status, data.Status);

    if (data.Salary !== undefined && data.Salary !== null) {
        changedFields.push({
            name: 'Salary',
            oldValue: null,
            newValue: null,
            oldValueBinary: oldEmployee.Salary,
            newValueBinary: encryptedSalary
        });
    }

    if (data.TaxCode !== undefined && data.TaxCode !== null) {
        changedFields.push({
            name: 'TaxCode',
            oldValue: null,
            newValue: null,
            oldValueBinary: oldEmployee.TaxCode,
            newValueBinary: encryptedTaxCode
        });
    }

    return changedFields;
};

const executeUpdateEmployee = async (
    transaction: sql.Transaction,
    CurrentEmployeeID: number,
    CurrentRoleName: string,
    CurrentDepartmentID: number,
    data: IUpdateEmployeeForHR,
    encryptedSalary: Buffer | null,
    encryptedTaxCode: Buffer | null
) => {
    return await new sql.Request(transaction)
        .input('CurrentEmployeeID', sql.Int, CurrentEmployeeID)
        .input('CurrentRoleName', sql.NVarChar(50), CurrentRoleName)
        .input('CurrentDepartmentID', sql.Int, CurrentDepartmentID)

        .input('EmployeeID', sql.Int, data.EmployeeID)
        .input('FullName', sql.NVarChar(150), data.FullName ?? null)
        .input('BirthDate', sql.Date, data.BirthDate ?? null)
        .input('Phone', sql.VarChar(20), data.Phone ?? null)
        .input('AvatarURL', sql.NVarChar(500), data.AvatarUrl ?? null)
        .input('Salary', sql.VarBinary(sql.MAX), encryptedSalary)
        .input('TaxCode', sql.VarBinary(sql.MAX), encryptedTaxCode)
        .input('DepartmentID', sql.Int, data.DepartmentID ?? null)
        .input('RoleID', sql.Int, data.RoleID ?? null)
        .input('Status', sql.VarChar(20), data.Status ?? null)
        .input('Email', sql.VarChar(150), data.Email ?? null)
        .input('RequirePasswordChange', sql.Bit, data.RequirePasswordChange ?? null)
        .execute('sp_HR_UpdateEmployee');
};
const insertEmployeeLogs = async (
    transaction: sql.Transaction,
    employeeID: number,
    changedFields: ChangedField[],
    changedBy: number,
    actionType: 'INSERT' | 'UPDATE' | 'DELETE' = 'UPDATE'
) => {
    for (const field of changedFields) {
        await new sql.Request(transaction)
            .input('RecordID', sql.Int, employeeID)
            .input('ActionType', sql.VarChar(20), actionType)
            .input('ColumnName', sql.VarChar(50), field.name)
            .input('OldValue', sql.NVarChar(sql.MAX), field.oldValue ?? null)
            .input('NewValue', sql.NVarChar(sql.MAX), field.newValue ?? null)
            .input('OldValueBinary', sql.VarBinary(sql.MAX), field.oldValueBinary ?? null)
            .input('NewValueBinary', sql.VarBinary(sql.MAX), field.newValueBinary ?? null)
            .input('ChangedBy', sql.Int, changedBy)
            .execute('sp_InsertEmployeeLog');
    }
};
export const updateEmployeeForHR = async (CurrentEmployeeID: number, CurrentRoleName: string, CurrentDepartmentID: number, data: IUpdateEmployeeForHR) => {
    const pool = getPool();
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        const oldResult = await new sql.Request(transaction)
            .input('EmployeeID', sql.Int, data.EmployeeID)
            .execute('sp_GetEmployeeDetail');

        if (!oldResult.recordset || oldResult.recordset.length === 0) {
            throw new AppError('Nhân viên không tồn tại', 404);
        }
        const oldEmployee = oldResult.recordset[0];

        const encryptedSalary =
            data.Salary !== undefined && data.Salary !== null
                ? encrypt(String(data.Salary))
                : null;

        const encryptedTaxCode =
            data.TaxCode !== undefined && data.TaxCode !== null
                ? encrypt(String(data.TaxCode))
                : null;

        const changedFields = buildChangedFields(
            oldEmployee,
            data,
            encryptedSalary,
            encryptedTaxCode
        );

        const updateResult = await executeUpdateEmployee(
            transaction,
            CurrentEmployeeID,
            CurrentRoleName,
            CurrentDepartmentID,
            data,
            encryptedSalary,
            encryptedTaxCode
        );

        await insertEmployeeLogs(
            transaction,
            data.EmployeeID,
            changedFields,
            CurrentEmployeeID,
            'UPDATE'
        );

        await transaction.commit();
        if (data.RoleID) {
            console.log(`User ${data.EmployeeID} role changed, invalidating tokens`);
            await redisClient.set(`logout-user_${data.EmployeeID}`,'true',
                {
                    EX: 7 * 24 * 60 * 60
                }
            );
        }
        return updateResult.recordset[0];
    } catch (error: any) {
        console.error('Error in updateEmployeeForHR:', error);
        try {
            await transaction.rollback();
        } catch {}
        if (error instanceof AppError) {
            throw error;
        }
        throw new AppError(error.message || 'Lỗi cập nhật nhân viên', 400);
    }
};
export const updateEmployeeStatusForHR = async (
    data: {
        CurrentEmployeeID: number;
        CurrentRoleName: string;
        CurrentDepartmentID: number;
        EmployeeID: number;
        Status: 'Active' | 'Inactive';
    }
) => {
    const pool = getPool();
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        const oldResult = await new sql.Request(transaction)
            .input('EmployeeID', sql.Int, data.EmployeeID)
            .execute('sp_GetEmployeeDetail');

        if (!oldResult.recordset || oldResult.recordset.length === 0) {
            throw new AppError('Nhân viên không tồn tại', 404);
        }

        const oldEmployee = oldResult.recordset[0];
        const oldStatus = oldEmployee.Status;

        const result = await new sql.Request(transaction)
            .input('CurrentEmployeeID', sql.Int, data.CurrentEmployeeID)
            .input('CurrentRoleName', sql.NVarChar(50), data.CurrentRoleName)
            .input('CurrentDepartmentID', sql.Int, data.CurrentDepartmentID)
            .input('EmployeeID', sql.Int, data.EmployeeID)
            .input('Status', sql.VarChar(20), data.Status)
            .execute('sp_HR_UpdateEmployeeStatus');

        if (!result.recordset || result.recordset.length === 0) {
            throw new AppError('Cập nhật trạng thái nhân viên thất bại', 400);
        }

        if (oldStatus !== data.Status) {
            await new sql.Request(transaction)
                .input('RecordID', sql.Int, data.EmployeeID)
                .input('ActionType', sql.VarChar(20), 'UPDATE')
                .input('ColumnName', sql.VarChar(50), 'Status')
                .input('OldValue', sql.NVarChar(sql.MAX), oldStatus)
                .input('NewValue', sql.NVarChar(sql.MAX), data.Status)
                .input('OldValueBinary', sql.VarBinary(sql.MAX), null)
                .input('NewValueBinary', sql.VarBinary(sql.MAX), null)
                .input('ChangedBy', sql.Int, data.CurrentEmployeeID)
                .execute('sp_InsertEmployeeLog');
        }

        await transaction.commit();

        return result.recordset[0];
    } catch (error: any) {
        try {
            await transaction.rollback();
        } catch {}

        if (error instanceof AppError) {
            throw error;
        }

        throw new AppError(error.message || 'Lỗi cập nhật trạng thái nhân viên', 400);
    }
};
export const getAllEmployeePayroll = async (role: string): Promise<IEmployeeSalary[]> => {
    if (role !== 'ACCOUNTANT' && role !== 'HR_MANAGER') {
        throw new AppError('Bạn không có quyền xem bảng lương', 403);
    }
    const pool = getPool();
    const result = await pool.request()
        .execute('sp_Accountant_GetEmployeePayroll');

    result.recordset.forEach((employee: any) => {
        if (employee.Salary !== null) {
            employee.Salary = decrypt(employee.Salary);
        }
        if(employee.TaxCode !== null) {
            employee.TaxCode = decrypt(employee.TaxCode);
        }
    });

    return result.recordset as IEmployeeSalary[];
}

export const getEmployeeLogs = async () => {
    try {
        const pool = getPool();

        const result = await pool.request()
            .execute('sp_GetEmployeeLogs');

        for (const log of result.recordset) {
            if (log.OldValueBinary) {
                log.OldValueBinary = decrypt(log.OldValueBinary);
            }
            if (log.NewValueBinary) {
                log.NewValueBinary = decrypt(log.NewValueBinary);
            }
        }
        return result.recordset;
    } catch (error: any) {
        if (error instanceof AppError) {
            throw error;
        }

        throw new AppError(error.message || 'Lỗi lấy danh sách log', 400);
    }
};
export const rollbackEmployeeLog = async (logID: number, currentEmployeeID: number) => {
    const pool = getPool();
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        const logResult = await new sql.Request(transaction)
            .input('LogID', sql.Int, logID)
            .query(`
                SELECT *
                FROM EmployeeLogs
                WHERE LogID = @LogID
            `);

        if (!logResult.recordset || logResult.recordset.length === 0) {
            throw new AppError('Log không tồn tại', 404);
        }

        const log = logResult.recordset[0];

        if (log.IsRolledBack) {
            throw new AppError('Log này đã được rollback trước đó', 400);
        }

        const employeeResult = await new sql.Request(transaction)
            .input('EmployeeID', sql.Int, log.RecordID)
            .query(`
                SELECT EmployeeID
                FROM Employees
                WHERE EmployeeID = @EmployeeID
            `);

        if (!employeeResult.recordset || employeeResult.recordset.length === 0) {
            throw new AppError('Nhân viên trong log không tồn tại', 404);
        }

        if (log.ActionType === 'INSERT') {
            await new sql.Request(transaction)
                .input('EmployeeID', sql.Int, log.RecordID)
                .query(`
                    UPDATE Employees
                    SET
                        Status = 'Inactive',
                        UpdatedAt = GETDATE()
                    WHERE EmployeeID = @EmployeeID
                `);
        } else if (log.ActionType === 'UPDATE') {
            switch (log.ColumnName) {
                case 'Salary':
                    await new sql.Request(transaction)
                        .input('EmployeeID', sql.Int, log.RecordID)
                        .input('OldValueBinary', sql.VarBinary(sql.MAX), log.OldValueBinary)
                        .query(`
                            UPDATE Employees
                            SET
                                Salary = @OldValueBinary,
                                UpdatedAt = GETDATE()
                            WHERE EmployeeID = @EmployeeID
                        `);
                    break;

                case 'TaxCode':
                    await new sql.Request(transaction)
                        .input('EmployeeID', sql.Int, log.RecordID)
                        .input('OldValueBinary', sql.VarBinary(sql.MAX), log.OldValueBinary)
                        .query(`
                            UPDATE Employees
                            SET
                                TaxCode = @OldValueBinary,
                                UpdatedAt = GETDATE()
                            WHERE EmployeeID = @EmployeeID
                        `);
                    break;

                case 'RoleID':
                    await new sql.Request(transaction)
                        .input('EmployeeID', sql.Int, log.RecordID)
                        .input('OldValue', sql.Int, Number(log.OldValue))
                        .query(`
                            UPDATE Employees
                            SET
                                RoleID = @OldValue,
                                UpdatedAt = GETDATE()
                            WHERE EmployeeID = @EmployeeID
                        `);
                    break;

                case 'DepartmentID':
                    await new sql.Request(transaction)
                        .input('EmployeeID', sql.Int, log.RecordID)
                        .input('OldValue', sql.Int, Number(log.OldValue))
                        .query(`
                            UPDATE Employees
                            SET
                                DepartmentID = @OldValue,
                                UpdatedAt = GETDATE()
                            WHERE EmployeeID = @EmployeeID
                        `);
                    break;

                case 'Status':
                    await new sql.Request(transaction)
                        .input('EmployeeID', sql.Int, log.RecordID)
                        .input('OldValue', sql.VarChar(20), log.OldValue)
                        .query(`
                            UPDATE Employees
                            SET
                                Status = @OldValue,
                                UpdatedAt = GETDATE()
                            WHERE EmployeeID = @EmployeeID
                        `);
                    break;

                default:
                    throw new AppError('Cột này không hỗ trợ rollback', 400);
            }
        } else {
            throw new AppError('Loại log này không hỗ trợ rollback', 400);
        }

        await new sql.Request(transaction)
            .input('LogID', sql.Int, logID)
            .input('CurrentEmployeeID', sql.Int, currentEmployeeID)
            .query(`
                UPDATE EmployeeLogs
                SET
                    IsRolledBack = 1,
                    RolledBackAt = GETDATE(),
                    RolledBackBy = @CurrentEmployeeID
                WHERE LogID = @LogID
            `);

        await transaction.commit();

        return {
            Message: 'Rollback thành công'
        };
    } catch (error: any) {
        try {
            await transaction.rollback();
        } catch {}

        if (error instanceof AppError) {
            throw error;
        }

        throw new AppError(error.message || 'Lỗi rollback log', 400);
    }
};
export const updateEmployeeAvatar = async (employeeID: number, avatarUrl: string) => {
    const pool = getPool();

    try {
        const result = await pool.request()
            .input('EmployeeID', sql.Int, employeeID)
            .input('AvatarURL', sql.NVarChar(500), avatarUrl)
            .query(`
                UPDATE Employees
                SET AvatarURL = @AvatarURL, UpdatedAt = GETDATE()
                WHERE EmployeeID = @EmployeeID
            `);

        if (result.rowsAffected[0] === 0) {
            throw new AppError('Cập nhật avatar thất bại', 400);
        }

        return {
            Message: 'Cập nhật avatar thành công'
        };
    } catch (error: any) {
        if (error instanceof AppError) {
            throw error;
        }
        throw new AppError(error.message || 'Lỗi cập nhật avatar', 400);
    }
};
export const getHRManagerDashboardSummary = async () => {
    const pool = getPool();

    const result = await pool.request()
        .execute('sp_HRManager_GetDashboardSummary');

    return result.recordset[0];
};
export const getHRManagerEmployeeRecent = async () => {
    const pool = getPool();
    const result = await pool.request()
        .execute('sp_HRManager_GetRecentEmployees');
    return result.recordset;
}
export const getEmployeeCountByRole = async () => {
    const pool = getPool();

    const result = await pool.request()
        .execute('sp_HRManager_GetEmployeeCountByRole');

    return result.recordset;
}
export const getHRManagerRecentEmployeeLogs = async () => {
    const pool = getPool();
    const result = await pool.request()
        .execute('sp_HRManager_GetRecentEmployeeLogs');
    return result.recordset;
}