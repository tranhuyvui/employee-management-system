import { ref } from 'vue'
import { defineStore } from 'pinia'
import { createEmployee, getAllEmployeePayroll, getColleagueDetail, getColleagues, getEmployeeCountByRole, getEmployeeForHRById, getEmployeeLogs, getEmployeesForHR, getHRManagerDashboardSummary, getHRManagerEmployeeRecent, getMyProfile, getRecentEmployeeLogs, rollbackEmployeeLog, updateEmployeeAvatar, updateEmployeeForHR, updateEmployeeStatusForHR } from '../services/employee'
import type { IEmployeeBasicInfo, IEmployeeDetail } from '../interfaces/employee'

export const useEmployeeStore = defineStore('employee', () => {

    const message = ref<string>('')
    const error = ref<boolean>(false)
    const emProfile = ref<IEmployeeDetail | null>(null);
    const listColleagues = ref<IEmployeeBasicInfo[]>([]);

    const getColleaguesStore = async () => {
        try {
            const data = await getColleagues();
            listColleagues.value = data.data;
        } catch (err) {
            console.error('getProfile error', err)
        }
    }

    const getColleagueDetailStore = async (EmployeeID: number) => {
        try {
            const data = await getColleagueDetail(EmployeeID);
            return data.data || null;
        } catch (err) {
            console.error('getProfile error', err)
        }
    }
    const getMyProfileStore = async () => {
        try {
            const data = await getMyProfile();
            emProfile.value = data.data;
        } catch (err) {
            console.error('getProfile error', err)
        }
    }
    const getEmployeesForHRStore = async () => {
        try {
            const data = await getEmployeesForHR();
            return data.data || [];
        } catch (err) {
            console.error('getEmployeesForHR error', err)
            return [];
        }
    }
    const getEmployeeForHRByIdStore = async (EmployeeID: number) => {
        try {
            const data = await getEmployeeForHRById(EmployeeID);
            return data.data || null;
        } catch (err) {
            console.error('getEmployeeForHRById error', err)
            return null;
        }
    }
    const updateEmployeeForHRStore = async (EmployeeID: number, data: any) => {
        try {
            error.value = false;
            const res = await updateEmployeeForHR(EmployeeID, data);
            message.value = res?.data?.message || 'Cập nhật thông tin nhân viên thành công.';
            return res.data;
        } catch (err: any) {
            error.value = true;
            message.value = err.response?.data?.errors?.[0]?.msg 
                     || err.response?.data?.message 
                     || 'Có lỗi xảy ra, vui lòng thử lại.';
            console.error('updateEmployeeForHR error', err);
            return null;
        }
    }
    const updateEmployeeStatusForHRStore = async (EmployeeID: number, status: string) => {
        try {
            error.value = false;
            const res = await updateEmployeeStatusForHR(EmployeeID, status);
            message.value = res?.data?.message || 'Cập nhật trạng thái nhân viên thành công.';
        } catch (err: any) {
            error.value = true;
            message.value = err.response?.data?.errors?.[0]?.msg 
                     || err.response?.data?.message 
                     || 'Có lỗi xảy ra, vui lòng thử lại.';
            console.error('updateEmployeeStatusForHR error', err.response?.data);
        }
    }
    const createEmployeeStore = async (data: any) => {
        try {
            error.value = false;    
            const res = await createEmployee(data);
            message.value = res?.data?.message || 'Tạo nhân viên mới thành công.';
            return res.data;
        } catch (err: any) {
            error.value = true;
            message.value = err.response?.data?.errors?.[0]?.msg 
                    || err.response?.data?.message 
                    || 'Có lỗi xảy ra, vui lòng thử lại.';
            console.error('createEmployee error', err);
            return null;
        }
    }
    const getAllEmployeePayrollStore = async () => {
        try {
            const res = await getAllEmployeePayroll();
            return res.data || [];
        } catch (err) {
            console.error('getAllEmployeePayroll error', err)
            return [];
        }
    }
    const getEmployeeLogsStore = async () => {
        try {
            const res = await getEmployeeLogs();
            return res.data || [];
        } catch (err) {
            console.error('getEmployeeLogs error', err)
            return [];
        }
    }
    const rollbackEmployeeLogStore = async (id: number) => {
        try {
            error.value = false;
            const res = await rollbackEmployeeLog(id);
            message.value = res?.data?.message || 'Khôi phục thay đổi thành công.';
            return res.data;
        } catch (err: any) {
            error.value = true;
            message.value = err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.';
            console.error('rollbackEmployeeLog error', err);
            return null;
        }
    }
    const updateEmployeeAvatarStore = async (formData: FormData) => {
        try {
            error.value = false;
            const res = await updateEmployeeAvatar(formData);
            message.value = res?.data?.message || 'Cập nhật ảnh đại diện thành công.';
            return res.data;
        } catch (err: any) {
            error.value = true;
            message.value = err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.';
            console.error('updateEmployeeAvatar error', err);
            return null;
        }
    }
    const getHRManagerDashboardSummaryStore = async () => {
        try {
            const res = await getHRManagerDashboardSummary();
            return res.data || {};
        } catch (err) {
            console.error('getHRManagerDashboardSummary error', err)
            return {};
        }
    }
    const getHRManagerEmployeeRecentStore = async () => {
        try {
            const res = await getHRManagerEmployeeRecent();
            return res.data || [];
        } catch (err) {
            console.error('getHRManagerEmployeeRecent error', err)
            return [];
        }
    }
    const getEmployeeCountByRoleStore = async () => {
        try {
            const res = await getEmployeeCountByRole();
            return res.data || [];
        } catch (err) {
            console.error('getEmployeeCountByRole error', err)
            return [];
        }
    }
    const getRecentEmployeeLogsStore = async () => {
        try {
            const res = await getRecentEmployeeLogs();
            return res.data || [];
        } catch (err) {
            console.error('getRecentEmployeeLogs error', err)
            return [];
        }
    }
    return {
        message,
        error,
        getColleaguesStore,
        listColleagues,
        emProfile,
        getColleagueDetailStore,
        getMyProfileStore,
        getEmployeesForHRStore,
        getEmployeeForHRByIdStore,
        updateEmployeeForHRStore,
        updateEmployeeStatusForHRStore,
        createEmployeeStore,
        getAllEmployeePayrollStore,
        getEmployeeLogsStore,
        rollbackEmployeeLogStore,
        updateEmployeeAvatarStore,
        getHRManagerDashboardSummaryStore,
        getHRManagerEmployeeRecentStore,
        getEmployeeCountByRoleStore,
        getRecentEmployeeLogsStore
    }
})
