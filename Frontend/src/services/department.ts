import api from "./api";

export const getDepartments = async () => {
    const response = await api.get('/departments');
    return response.data;
}
export const getRoles = async () => {
    const response = await api.get('/departments/roles');
    return response.data;
}
export const getEmployeeCountByDepartment = async () => {
    const response = await api.get('/departments/hr/dashboard/employee-count');
    return response.data;
}