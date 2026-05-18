import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'
import LoginView from '../views/Login.vue'
import Department from '../views/Department.vue'
import Profile from '../views/ProfileView.vue'
import EmployeeSalaryList from '../views/EmployeeSalaryList.vue'
import ListEmployee from '../views/HREmployeeListView.vue'
import Log from '../views/log.vue'
import DepartmentEmployee from '../views/DepartmentEmployee.vue'
import DashBoard from '../views/DashBoard.vue'

const routes = [
    {
        path: '/',
        component: MainLayout,
        redirect: '/profile',
        children: [
            {
                path: 'department',
                name: 'Department',
                component: Department
            },
            {
                path: 'profile',
                name: 'Profile',
                component: Profile
            },
            {
                path: 'employee-salary',
                name: 'EmployeeSalaryList',
                component: EmployeeSalaryList
            },
            {
                path: 'employee-list',
                name: 'ListEmployee',
                component: ListEmployee
            },
            {
                path: 'log',
                name: 'Log',
                component: Log
            },
            {
                path: 'department-employee',
                name: 'DepartmentEmployee',
                component: DepartmentEmployee
            },
            {
                path: 'dashboard',
                name: 'Dashboard',
                component: DashBoard
            }
        ]
    },
    {
        path: '/login',
        name: 'Login',
        component: LoginView
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router