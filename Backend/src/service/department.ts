import { getPool } from '../config/db';
import { AppError } from '../util/appError';
import { IDepartment } from '../interface/department';

export const getDepartments = async (): Promise<IDepartment[]> => {
    const pool = getPool();

    const result = await pool.request()
        .execute('sp_Department_GetAll');
    return result.recordset;
}
export const getRoles = async () => {
    const pool = getPool();

    const result = await pool.request()
        .execute('sp_Role_GetAll');
    return result.recordset;
}
export const getEmployeeCountByDepartment = async () => {
    const pool = getPool();

    const result = await pool.request()
        .execute('sp_HRManager_GetEmployeeCountByDepartment');

    return result.recordset;
};