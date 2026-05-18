import { ref } from 'vue'
import { defineStore } from 'pinia'
import { changeFirstPassword, getCurrentUser, login } from '../services/auth'
import router from '../routers'

export interface IUser {
    employeeID: number
    fullName?: string
    departmentID?: number
    departmentName?: string
    role: string
    avatar?: string | null
}

export const useAuthStore = defineStore('auth', () => {

    const loading = ref(false)
    const message = ref('')
    const error = ref(false)

    const isLogin = ref(false)
    const currentUser = ref<IUser | null>(null)
    const permissions = ref<string[]>([])
    const requirePasswordChange = ref(false)

    const loginStore = async (email: string, password: string) => {
        try {
            loading.value = true
            error.value = false
            message.value = ''

            const res = await login(email, password)
            const data = res.data

            currentUser.value = data.user
            permissions.value = data.permissions || []
            requirePasswordChange.value = data.requirePasswordChange || false
            isLogin.value = true

            localStorage.setItem('accessToken', data.accessToken)
            localStorage.setItem('refreshToken', data.refreshToken)
            localStorage.setItem('requirePasswordChange', String(requirePasswordChange.value))

        } catch (err: any) {
            error.value = true
            isLogin.value = false
            message.value = err.response?.data?.errors?.[0]?.msg 
                     || err.response?.data?.message 
                     || 'Có lỗi xảy ra, vui lòng thử lại.';
            console.error('Login error', err.response?.data)

        } finally {
            loading.value = false
        }
    }

    const getCurrentUserStore = async () => {
        try {
            const token = localStorage.getItem('accessToken')
            if (!token) return

            const res = await getCurrentUser()
            
            currentUser.value = res.data.user
            permissions.value = res.data.permissions || []
            isLogin.value = true

        } catch (err) {
            console.error('getProfile error', err)
        }
    }
    const logout = () => {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')

        currentUser.value = null
        permissions.value = []
        isLogin.value = false
        router.push('/login')
    }

    const hasPermission = (perm: string) => {
        return permissions.value.includes(perm)
    }
    const changeFirstPasswordStore = async (newPassword: string) => {
        try {
            loading.value = true
            error.value = false
            message.value = ''

            await changeFirstPassword(newPassword)
            message.value = 'Đổi mật khẩu thành công'
        } catch (err: any) {
            error.value = true
            message.value = err.response?.data?.errors?.[0]?.msg 
                     || err.response?.data?.message 
                     || 'Có lỗi xảy ra, vui lòng thử lại.';
            console.error('Change password error', err.response?.data)

        } finally {
            loading.value = false
        }
    }
    return {
        loading,
        message,
        error,

        isLogin,
        currentUser,
        permissions,
        requirePasswordChange,
        loginStore,
        getCurrentUserStore,
        logout,
        hasPermission,
        changeFirstPasswordStore,
    }
})