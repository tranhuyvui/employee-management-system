<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useEmployeeStore } from '../stores/employee'
import Loading from './Loading.vue'
import router from '../routers'

const auth = useAuthStore()
const isMobileMenuOpen = ref(false)
const employeeStore = useEmployeeStore()
const isLogoutModalOpen = ref(false)
const isLoading = ref(false)
onMounted(async () => {
    const requirePasswordChange = localStorage.getItem('requirePasswordChange') === 'true';
    if (requirePasswordChange) {
        localStorage.removeItem('requirePasswordChange');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        router.push('/login');
    }
    await auth.getCurrentUserStore()
})

interface MenuItem {
    title: string
    to: string
    icon: string
    roles: string[]
}

const allMenus: MenuItem[] = [
    {
        title: 'Bảng điều khiển',
        to: '/dashboard',
        icon: 'fa-solid fa-gauge',
        roles: ['HR_MANAGER']
    },
    {
        title: 'Thông tin cá nhân',
        to: '/profile',
        icon: 'fa-regular fa-address-card',
        roles: ['HR_MANAGER', 'HR_STAFF', 'ACCOUNTANT', 'DEPARTMENT_MANAGER', 'EMPLOYEE']
    },
    {
        title: 'Danh bạ phòng ban',
        to: '/department',
        icon: 'fa-solid fa-user-group',
        roles: ['HR_MANAGER', 'HR_STAFF', 'ACCOUNTANT', 'DEPARTMENT_MANAGER', 'EMPLOYEE']
    },
    {
        title: 'Nhân viên toàn công ty',
        to: '/employee-list',
        icon: 'fa-solid fa-users',
        roles: ['HR_MANAGER', 'HR_STAFF']
    },
    {
        title: 'Nhân viên thuộc phòng',
        to: '/department-employee',
        icon: 'fa-solid fa-sitemap',
        roles: ['DEPARTMENT_MANAGER']
    },
    {
        title: 'Nhật ký chỉnh sửa',
        to: '/log',
        icon: 'fa-solid fa-clock-rotate-left',
        roles: ['HR_MANAGER']
    },
    {
        title: 'Quản lý lương',
        to: '/employee-salary',
        icon: 'fa-solid fa-money-bill-1',
        roles: ['ACCOUNTANT', 'HR_MANAGER']
    }
]

const currentUserRole = computed(() => auth.currentUser?.role || '')

const currentUserName = computed(() =>
    auth.currentUser?.fullName || 'Guest'
)

const avatarUrl = computed(() => auth.currentUser?.avatar || '')

const avatarLetter = computed(() => {
    const name = currentUserName.value.trim()

    if (!name) return 'G'

    const words = name.split(' ').filter(Boolean)
    const lastWord = words[words.length - 1]

    return lastWord.charAt(0).toUpperCase()
})

const filteredMenu = computed(() => {
    const role = currentUserRole.value

    if (!role) return []

    return allMenus.filter(item => item.roles.includes(role))
})
const avatarInput = ref<HTMLInputElement | null>(null)

const openAvatarPicker = () => {
    avatarInput.value?.click()
}

const handleAvatarChange = async (event: Event) => {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) {
        return
    }
    isLoading.value = true;
    const formData = new FormData()
    formData.append('avatarUrl', file)
    const newAvatarUrl = await employeeStore.updateEmployeeAvatarStore(formData);
    if (newAvatarUrl && typeof newAvatarUrl === 'string' && auth.currentUser) {
        auth.currentUser.avatar = newAvatarUrl
    }
    if(employeeStore.emProfile && typeof newAvatarUrl === 'string' && employeeStore.emProfile) {
        employeeStore.emProfile.AvatarUrl = newAvatarUrl
    }
    input.value = ''
    isLoading.value = false;
}

const roleLabelMap: Record<string, string> = {
    HR_MANAGER: 'Trưởng phòng nhân sự',
    HR_STAFF: 'Nhân viên nhân sự',
    ACCOUNTANT: 'Kế toán',
    DEPARTMENT_MANAGER: 'Trưởng phòng ban',
    EMPLOYEE: 'Nhân viên'
}

const roleDisplayName = computed(() => {
    const role = currentUserRole.value

    return roleLabelMap[role] || role || 'Chưa xác định'
})

const openLogoutModal = () => {
    isLogoutModalOpen.value = true
}

const closeLogoutModal = () => {
    isLogoutModalOpen.value = false
}

const handleLogout = () => {
    isLogoutModalOpen.value = false
    auth.logout()
}

const closeMobileMenu = () => {
    isMobileMenuOpen.value = false
}
</script>

<template>
    <Loading v-if="isLoading" />
    <header
        class="fixed top-0 left-0 right-0 h-14 bg-[#303f9f] text-white flex items-center justify-between px-4 z-[40] md:hidden shadow-lg"
    >
        <div class="flex items-center gap-3 overflow-hidden">
            <div
                class="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 bg-white/20 border border-white/30 flex items-center justify-center shadow-sm"
            >
                <img
                    v-if="avatarUrl"
                    :src="avatarUrl"
                    class="w-full h-full object-cover"
                    alt="User Avatar"
                >

                <span
                    v-else
                    class="text-sm font-bold text-white uppercase"
                >
                    {{ avatarLetter }}
                </span>
            </div>

            <div class="flex flex-col overflow-hidden">
                <span class="font-semibold text-sm truncate">
                    {{ currentUserName }}
                </span>

                <span class="text-[11px] text-white/80 truncate">
                    {{ roleDisplayName }}
                </span>
            </div>
        </div>

        <button
            @click="isMobileMenuOpen = true"
            class="w-9 h-9 flex items-center justify-center hover:bg-white/15 rounded-xl transition-all active:scale-95"
        >
            <i class="fa-solid fa-bars text-xl"></i>
        </button>
    </header>

    <div
        v-if="isMobileMenuOpen"
        @click="isMobileMenuOpen = false"
        class="fixed inset-0 bg-black/40 z-[45] md:hidden backdrop-blur-sm"
    ></div>

    <aside
        :class="[
            'fixed inset-y-0 left-0 z-50 w-[280px] h-screen bg-gradient-to-b from-[#283593] via-[#303f9f] to-[#3949ab] text-white flex flex-col shadow-2xl transition-transform duration-300 ease-in-out',
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        ]"
    >
        <button
            @click="isMobileMenuOpen = false"
            class="absolute top-4 right-4 w-9 h-9 rounded-xl text-white/80 hover:text-white hover:bg-white/15 md:hidden transition"
        >
            <i class="fa-solid fa-xmark text-xl"></i>
        </button>

        <div class="px-4 pt-5 pb-4">
            <div class="rounded-3xl bg-white/15 border border-white/20 shadow-lg p-4 backdrop-blur-sm">
                <div class="flex items-center gap-3">
                    <div
                        class="w-12 h-12 rounded-2xl overflow-hidden bg-white/20 border border-white/30 flex items-center justify-center shadow-md flex-shrink-0"
                    >
                        <img
                            v-if="avatarUrl"
                            :src="avatarUrl"
                            class="w-full h-full object-cover"
                            alt="User Avatar"
                        >

                        <span
                            v-else
                            class="text-lg font-bold text-white uppercase"
                        >
                            {{ avatarLetter }}
                        </span>
                    </div>

                    <div class="flex-1 min-w-0">
                        <h3
                            class="text-sm font-bold truncate"
                            :title="currentUserName"
                        >
                            {{ currentUserName }}
                        </h3>

                        <p
                            class="mt-1 text-[12px] text-white/80 truncate"
                            :title="roleDisplayName"
                        >
                            {{ roleDisplayName }}
                        </p>
                    </div>
                </div>
                <input
                    ref="avatarInput"
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="handleAvatarChange"
                >

                <div class="mt-4 grid grid-cols-2 gap-2">
                    <button
                        @click="openAvatarPicker"
                        class="h-9 rounded-xl bg-white/18 hover:bg-white/25 text-white text-xs font-semibold transition"
                    >
                        Đổi avatar
                    </button>

                    <button
                        @click="openLogoutModal"
                        class="h-9 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition"
                    >
                        Đăng xuất
                    </button>
                </div>
            </div>
        </div>

        <div class="mx-4 border-t border-white/15"></div>

        <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            <router-link
                v-for="item in filteredMenu"
                :key="item.to"
                :to="item.to"
                @click="closeMobileMenu"
                class="group flex items-center gap-3 px-3 py-3 rounded-2xl text-[14px] text-white/90 hover:text-white hover:bg-white/15 transition-all"
                active-class="!bg-white !text-[#283593] shadow-lg"
            >
                <span
                    class="w-9 h-9 rounded-xl flex items-center justify-center bg-white/15 group-hover:bg-white/25 transition"
                >
                    <i :class="[item.icon, 'text-base']"></i>
                </span>

                <span class="font-medium truncate">
                    {{ item.title }}
                </span>
            </router-link>
        </nav>

        <div class="px-4 py-4 border-t border-white/15">
            <div class="rounded-2xl bg-white/15 px-3 py-3 border border-white/15">
                <p class="text-[11px] text-white/75">
                    Hệ thống quản lý nhân viên
                </p>

                <p class="mt-1 text-xs font-semibold text-white">
                    Employee Management
                </p>
            </div>
        </div>
    </aside>

    <div
        v-if="isLogoutModalOpen"
        class="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 backdrop-blur-sm px-4"
    >
        <div
            class="w-full max-w-[360px] rounded-3xl bg-white shadow-2xl overflow-hidden"
        >
            <div class="px-6 pt-6 pb-4 text-center">
                <div
                    class="mx-auto w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center"
                >
                    <i class="fa-solid fa-right-from-bracket text-2xl"></i>
                </div>

                <h3 class="mt-4 text-lg font-bold text-gray-900">
                    Xác nhận đăng xuất
                </h3>

                <p class="mt-2 text-sm text-gray-500 leading-6">
                    Bạn có chắc chắn muốn đăng xuất khỏi hệ thống không?
                </p>
            </div>

            <div class="grid grid-cols-2 gap-3 px-6 pb-6">
                <button
                    @click="closeLogoutModal"
                    class="h-11 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition"
                >
                    Hủy
                </button>

                <button
                    @click="handleLogout"
                    class="h-11 rounded-2xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition shadow-md shadow-red-200"
                >
                    Đăng xuất
                </button>
            </div>
        </div>
    </div>
</template>

<style scoped>
nav::-webkit-scrollbar {
    width: 4px;
}

nav::-webkit-scrollbar-track {
    background: transparent;
}

nav::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.35);
    border-radius: 999px;
}

nav::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.55);
}
</style>