import { ref } from 'vue'
import { defineStore } from 'pinia'
import type{ IDepartment } from '../interfaces/department'
import { getDepartments, getEmployeeCountByDepartment, getRoles } from '../services/department'

export const useDepartmentStore = defineStore('department', () => {
    
    const message = ref('')
    const error = ref(false)
    const listDepartments = ref<IDepartment[]>([]);

    const getDepartmentsStore = async () => {
        try {
            const data = await getDepartments();
            listDepartments.value = data.data;
        } catch (err) {
            console.error('getDepartments error', err)
        }        
    }
    const getRolesStore = async () => {
        try {
            const data = await getRoles();
            return data.data || [];
        } catch (err) {
            console.error('getDepartments error', err)
        }
    }
    const getEmployeeCountByDepartmentStore = async () => {
        try {
            const data = await getEmployeeCountByDepartment();
            return data.data || [];
        } catch (err) {
            console.error('getEmployeeCountByDepartment error', err)
        }
    }
    return {
        message,
        error,
        listDepartments,
        getDepartmentsStore,
        getRolesStore,
        getEmployeeCountByDepartmentStore
    }
})