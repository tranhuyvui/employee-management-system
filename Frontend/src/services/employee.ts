import api from './api';

export const getColleagues = async () => {
    const response = await api.get('/employees/colleagues');
    return response.data;
}
export const getColleagueDetail = async (EmployeeID: number) => {
    const response = await api.get(`/employees/colleague/detail/${EmployeeID}`);
    return response.data;
}
export const getMyProfile = async () => {
    const response = await api.get('/employees/profile');
    return response.data;
}
export const getEmployeesForHR = async () => {
    const response = await api.get('/employees/hr/employees');
    return response.data;
}
export const getEmployeeForHRById = async (EmployeeID: number) => {
    const response = await api.get(`/employees/hr/employees/${EmployeeID}`);
    return response.data;
}
export const updateEmployeeForHR = async (EmployeeID: number, data: any) => {
    const response = await api.put(`/employees/hr/employees/${EmployeeID}`, data);
    return response.data;
}
export const updateEmployeeStatusForHR = async (EmployeeID: number, Status: string) => {
    const response = await api.put(`/employees/hr/employees/${EmployeeID}/status`, { Status });
    return response.data;
}
export const createEmployee = async (data: any) => {
    const response = await api.post('/employees/create', data);
    return response.data;
}
export const getAllEmployeePayroll = async () => {
    const response = await api.get('/employees/accountant/employees');
    console.log(response.data);
    return response.data;   
}
export const getEmployeeLogs = async () => {
    const response = await api.get('/employees/employee-logs');
    return response.data;   
}
export const rollbackEmployeeLog = async (id: number) => {
    const response = await api.post(`/employees/employee-logs/${id}/rollback`);
    return response.data;   
}
export const updateEmployeeAvatar = async (formData: FormData) => {
    const response = await api.put('/employees/profile/avatar', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data
}
export const getHRManagerDashboardSummary = async () => {
    const response = await api.get('/employees/hr/dashboard-summary');
    return response.data;
}
export const getHRManagerEmployeeRecent = async () => {
    const response = await api.get('/employees/hr/recent');
    return response.data;
}
export const getEmployeeCountByRole = async () => {
    const response = await api.get('/employees/hr/dashboard/employee-count-by-role');
    return response.data;
}
export const getRecentEmployeeLogs = async () => {
    const response = await api.get('/employees/hr/recent-logs');
    return response.data;
}