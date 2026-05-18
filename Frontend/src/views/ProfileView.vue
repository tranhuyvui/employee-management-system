<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useEmployeeStore } from '../stores/employee';
import Loading from '../components/Loading.vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const loading = ref(true);
const useEmployee = useEmployeeStore();

const fetchProfile = async () => {
    loading.value = true;
    await useEmployee.getMyProfileStore();
    loading.value = false;
};

onMounted(() => {
    fetchProfile();
});

watch(
    () => route.path,
    (newPath) => {
        if (newPath === '/profile') {
            fetchProfile();
        }
    },
    { immediate: true }
);
const getRoleDisplayName = (roleName: string): string => {
    if (roleName === 'HR_MANAGER') {
        return 'Trưởng phòng nhân sự';
    }
    if (roleName === 'HR_STAFF') {
        return 'Nhân viên phòng nhân sự';
    }
    if (roleName === 'EMPLOYEE') {
        return 'Nhân viên';
    }
    if (roleName === 'DEPARTMENT_MANAGER') {
        return 'Trưởng phòng ban';
    }
    if (roleName === 'Admin') {
        return 'Quản trị hệ thống';
    }
    return roleName;
};

const formatDate = (date: string | Date | null | undefined): string => {
    if (!date) return 'Chưa cập nhật';

    const d = new Date(date);

    if (isNaN(d.getTime())) return 'Chưa cập nhật';

    return d.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

const formatSalary = (salary: string | number | null | undefined): string => {
    if (salary === null || salary === undefined || salary === '') {
        return 'Chưa cập nhật';
    }

    const numberSalary = Number(salary);

    if (isNaN(numberSalary)) {
        return String(salary);
    }

    return numberSalary.toLocaleString('vi-VN') + ' VNĐ';
};

const firstLetter = computed(() => {
    if (!useEmployee.emProfile?.FullName) return '?';

    const parts = useEmployee.emProfile.FullName.trim().split(' ');
    const lastName = parts[parts.length - 1];

    return lastName.charAt(0).toUpperCase();
});

const isActive = computed(() => {
    return useEmployee.emProfile?.Status?.toLowerCase() === 'active';
});
</script>

<template>
    <Loading v-if="loading" />

    <div v-else class="profile-page h-screen overflow-hidden bg-slate-100 p-4 md:p-6">
        <div class="max-w-7xl mx-auto h-full">
            <div
                v-if="useEmployee.emProfile"
                class="relative h-full overflow-hidden rounded-[28px] bg-white border border-slate-200 shadow-sm"
            >
                <div class="absolute inset-x-0 top-0 h-56 bg-gradient-to-br from-[#1a237e] via-[#283593] to-[#536dfe]"></div>
                <div class="absolute top-10 right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                <div class="absolute top-24 left-10 w-32 h-32 bg-blue-300/20 rounded-full blur-2xl"></div>

                <div class="relative h-full p-4 md:p-6 flex flex-col">
                    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-white mb-6 flex-shrink-0">
                        <div>
                            <p class="text-xs font-bold uppercase tracking-[0.25em] text-blue-100">
                                Employee Profile
                            </p>

                            <h1 class="text-2xl md:text-3xl font-black mt-2">
                                Hồ sơ cá nhân
                            </h1>

                            <p class="text-sm text-blue-100 mt-1">
                                Xem thông tin cá nhân và thông tin công việc của bạn
                            </p>
                        </div>

                        <div
                            :class="[
                                'w-fit inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-black border',
                                isActive
                                    ? 'bg-green-100 text-green-700 border-green-200'
                                    : 'bg-red-100 text-red-700 border-red-200'
                            ]"
                        >
                            <span
                                :class="[
                                    'w-2.5 h-2.5 rounded-full',
                                    isActive ? 'bg-green-500' : 'bg-red-500'
                                ]"
                            ></span>

                            {{ useEmployee.emProfile.Status || 'Chưa cập nhật' }}
                        </div>
                    </div>

                    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 flex-1 min-h-0">
                        <div class="xl:col-span-4 xl:sticky xl:top-0 self-start">
                            <div class="bg-white rounded-[26px] border border-slate-200 shadow-xl shadow-blue-950/10 overflow-hidden">
                                <div class="p-6 text-center">
                                    <div class="relative w-fit mx-auto">
                                        <div class="w-32 h-32 rounded-[32px] bg-gradient-to-br from-[#1a237e] to-[#536dfe] p-1 shadow-lg">
                                            <div class="w-full h-full rounded-[28px] bg-white flex items-center justify-center overflow-hidden">
                                                <img 
                                                    v-if="useEmployee.emProfile.AvatarUrl" 
                                                    :src="useEmployee.emProfile.AvatarUrl" 
                                                    alt="Avatar" 
                                                    class="w-full h-full object-cover"
                                                />
                                                <span 
                                                    v-else 
                                                    class="text-5xl font-black text-[#1a237e] select-none"
                                                >
                                                    {{ firstLetter }}
                                                </span>
                                            </div>
                                        </div>

                                        <div class="absolute -right-2 -bottom-2 w-10 h-10 rounded-2xl bg-green-500 border-4 border-white flex items-center justify-center text-white">
                                            <i class="fa-solid fa-check text-sm"></i>
                                        </div>
                                    </div>

                                    <h2 class="text-2xl font-black text-slate-800 mt-5">
                                        {{ useEmployee.emProfile.FullName || 'Chưa cập nhật' }}
                                    </h2>

                                    <p class="text-sm text-slate-500 mt-1 break-all">
                                        {{ useEmployee.emProfile.Email || 'Chưa cập nhật' }}
                                    </p>

                                    <div class="mt-5 flex justify-center">
                                        <div class="inline-flex items-center gap-2 bg-[#eef2ff] text-[#1a237e] px-4 py-2 rounded-full">
                                            <i class="fa-solid fa-briefcase text-xs"></i>

                                            <span class="text-sm font-black">
                                                {{ useEmployee.emProfile.RoleName || 'Chưa cập nhật' }}
                                            </span>
                                        </div>
                                    </div>

                                    <div class="grid grid-cols-2 gap-3 mt-6">
                                        <div class="mini-stat">
                                            <div class="mini-stat-icon bg-blue-50 text-blue-600">
                                                <i class="fa-solid fa-building"></i>
                                            </div>

                                            <p class="mini-stat-label">Phòng ban</p>
                                            <p class="mini-stat-value">{{ useEmployee.emProfile.DepartmentName }}</p>
                                        </div>

                                        <div class="mini-stat">
                                            <div class="mini-stat-icon bg-purple-50 text-purple-600">
                                                <i class="fa-solid fa-calendar-check"></i>
                                            </div>

                                            <p class="mini-stat-label">Gia nhập</p>
                                            <p class="mini-stat-value">
                                                {{ formatDate(useEmployee.emProfile.CreatedAt) }}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        class="w-full mt-6 h-12 rounded-2xl bg-[#1a237e] text-white text-sm font-black hover:bg-[#0d145c] transition-all shadow-lg shadow-blue-900/20 active:scale-[0.98] flex items-center justify-center gap-2"
                                    >
                                        <i class="fa-solid fa-key"></i>
                                        Đổi mật khẩu
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div class="xl:col-span-8 space-y-5 overflow-y-auto pr-2 custom-scroll">
                            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div class="highlight-card">
                                    <div class="highlight-icon bg-green-50 text-green-600">
                                        <i class="fa-solid fa-sack-dollar"></i>
                                    </div>

                                    <div class="min-w-0">
                                        <p class="highlight-label">Lương hiện tại</p>
                                        <p class="highlight-value truncate">
                                            {{ formatSalary(useEmployee.emProfile.Salary) }}
                                        </p>
                                    </div>
                                </div>

                                <div class="highlight-card">
                                    <div class="highlight-icon bg-blue-50 text-blue-600">
                                        <i class="fa-solid fa-id-card"></i>
                                    </div>

                                    <div class="min-w-0">
                                        <p class="highlight-label">Mã số thuế</p>
                                        <p class="highlight-value truncate">
                                            {{ useEmployee.emProfile.TaxCode || 'Chưa cập nhật' }}
                                        </p>
                                    </div>
                                </div>

                                <div class="highlight-card">
                                    <div class="highlight-icon bg-orange-50 text-orange-600">
                                        <i class="fa-solid fa-user-shield"></i>
                                    </div>

                                    <div class="min-w-0">
                                        <p class="highlight-label">Vai trò</p>
                                        <p class="highlight-value line-clamp-2">
                                            {{ getRoleDisplayName(useEmployee.emProfile.RoleName) || 'Chưa cập nhật' }}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div class="section-card">
                                <div class="section-header">
                                    <div class="section-icon">
                                        <i class="fa-solid fa-user"></i>
                                    </div>

                                    <div>
                                        <h3 class="section-title">
                                            Thông tin cá nhân
                                        </h3>

                                        <p class="section-subtitle">
                                            Thông tin định danh và liên hệ
                                        </p>
                                    </div>
                                </div>

                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div class="info-item md:col-span-2">
                                        <div class="info-icon bg-indigo-50 text-indigo-600">
                                            <i class="fa-solid fa-user"></i>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="info-label">Họ và tên</p>
                                            <p class="info-value">
                                                {{ useEmployee.emProfile.FullName || 'Chưa cập nhật' }}
                                            </p>
                                        </div>
                                    </div>

                                    <div class="info-item md:col-span-2">
                                        <div class="info-icon bg-blue-50 text-blue-600">
                                            <i class="fa-solid fa-envelope"></i>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="info-label">Email</p>
                                            <p class="info-value break-all">
                                                {{ useEmployee.emProfile.Email || 'Chưa cập nhật' }}
                                            </p>
                                        </div>
                                    </div>

                                    <div class="info-item">
                                        <div class="info-icon bg-emerald-50 text-emerald-600">
                                            <i class="fa-solid fa-phone"></i>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="info-label">Số điện thoại</p>
                                            <p class="info-value">
                                                {{ useEmployee.emProfile.Phone || 'Chưa cập nhật' }}
                                            </p>
                                        </div>
                                    </div>

                                    <div class="info-item">
                                        <div class="info-icon bg-pink-50 text-pink-600">
                                            <i class="fa-solid fa-cake-candles"></i>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="info-label">Ngày sinh</p>
                                            <p class="info-value">
                                                {{ formatDate(useEmployee.emProfile.BirthDate) }}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="section-card mb-2">
                                <div class="section-header">
                                    <div class="section-icon">
                                        <i class="fa-solid fa-briefcase"></i>
                                    </div>

                                    <div>
                                        <h3 class="section-title">
                                            Thông tin công việc
                                        </h3>

                                        <p class="section-subtitle">
                                            Thông tin phòng ban, chức vụ và trạng thái
                                        </p>
                                    </div>
                                </div>

                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div class="info-item">
                                        <div class="info-icon bg-blue-50 text-blue-600">
                                            <i class="fa-solid fa-building"></i>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="info-label">Phòng ban</p>
                                            <p class="info-value">
                                                {{ useEmployee.emProfile.DepartmentName || 'Chưa cập nhật' }}
                                            </p>
                                        </div>
                                    </div>

                                    <div class="info-item">
                                        <div class="info-icon bg-purple-50 text-purple-600">
                                            <i class="fa-solid fa-briefcase"></i>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="info-label">Chức vụ</p>
                                            <p class="info-value">
                                                {{ getRoleDisplayName(useEmployee.emProfile.RoleName) || 'Chưa cập nhật' }}
                                            </p>
                                        </div>
                                    </div>

                                    <div class="info-item">
                                        <div class="info-icon bg-green-50 text-green-600">
                                            <i class="fa-solid fa-money-bill-wave"></i>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="info-label">Lương</p>
                                            <p class="info-value">
                                                {{ formatSalary(useEmployee.emProfile.Salary) }}
                                            </p>
                                        </div>
                                    </div>

                                    <div class="info-item">
                                        <div
                                            :class="[
                                                'info-icon',
                                                isActive
                                                    ? 'bg-green-50 text-green-600'
                                                    : 'bg-red-50 text-red-600'
                                            ]"
                                        >
                                            <i class="fa-solid fa-circle-info"></i>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="info-label">Trạng thái</p>
                                            <p
                                                :class="[
                                                    'text-sm font-black',
                                                    isActive ? 'text-green-600' : 'text-red-600'
                                                ]"
                                            >
                                                {{ useEmployee.emProfile.Status || 'Chưa cập nhật' }}
                                            </p>
                                        </div>
                                    </div>

                                    <div class="info-item md:col-span-2">
                                        <div class="info-icon bg-yellow-50 text-yellow-600">
                                            <i class="fa-solid fa-calendar-days"></i>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="info-label">Ngày gia nhập</p>
                                            <p class="info-value">
                                                {{ formatDate(useEmployee.emProfile.CreatedAt) }}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div
                v-else
                class="bg-white h-full rounded-[28px] border border-dashed border-slate-300 py-24 flex flex-col items-center justify-center text-center"
            >
                <div class="w-20 h-20 rounded-3xl bg-slate-100 flex items-center justify-center mb-4">
                    <i class="fa-solid fa-user-xmark text-4xl text-slate-300"></i>
                </div>

                <h3 class="text-lg font-black text-slate-700">
                    Không tìm thấy thông tin hồ sơ
                </h3>

                <p class="text-sm text-slate-400 mt-1">
                    Vui lòng thử tải lại trang.
                </p>
            </div>
        </div>
    </div>
</template>

<style scoped>
.profile-page :not(i) {
    font-family: 'Plus Jakarta Sans', sans-serif;
}

.custom-scroll {
    scrollbar-width: thin;
    scrollbar-color: #c7d2fe transparent;
}

.custom-scroll::-webkit-scrollbar {
    width: 6px;
}

.custom-scroll::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scroll::-webkit-scrollbar-thumb {
    background: #c7d2fe;
    border-radius: 999px;
}

.custom-scroll::-webkit-scrollbar-thumb:hover {
    background: #a5b4fc;
}

.mini-stat {
    border: 1px solid #e5e7eb;
    background: #f8fafc;
    border-radius: 20px;
    padding: 14px;
    text-align: left;
}

.mini-stat-icon {
    width: 38px;
    height: 38px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 10px;
}

.mini-stat-label {
    font-size: 11px;
    color: #94a3b8;
    font-weight: 800;
}

.mini-stat-value {
    font-size: 13px;
    color: #1e293b;
    font-weight: 900;
    margin-top: 2px;
}

.highlight-card {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 18px;
    padding: 12px;
    display: flex;
    align-items: center;
    gap: 10px;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.05);
    transition: all 0.25s ease;
}

.highlight-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 28px rgba(26, 35, 126, 0.1);
    border-color: #c7d2fe;
}

.highlight-icon {
    width: 38px;
    height: 38px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 13px;
}

.highlight-label {
    font-size: 10px;
    color: #94a3b8;
    font-weight: 800;
    text-transform: uppercase;
}

.highlight-value {
    font-size: 13px;
    color: #1e293b;
    font-weight: 900;
    margin-top: 2px;
    line-height: 1.25;
}

.section-card {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 26px;
    padding: 20px;
    box-shadow: 0 12px 30px rgba(15, 23, 42, 0.05);
}

.section-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
}

.section-icon {
    width: 44px;
    height: 44px;
    border-radius: 18px;
    background: #eef2ff;
    color: #1a237e;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.section-title {
    font-size: 17px;
    font-weight: 900;
    color: #1e293b;
}

.section-subtitle {
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
    margin-top: 2px;
}

.info-item {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 15px;
    border-radius: 20px;
    background: #f8fafc;
    border: 1px solid #e5e7eb;
    transition: all 0.25s ease;
}

.info-item:hover {
    background: #ffffff;
    border-color: #c7d2fe;
    box-shadow: 0 12px 28px rgba(26, 35, 126, 0.08);
    transform: translateY(-2px);
}

.info-icon {
    width: 42px;
    height: 42px;
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.info-label {
    font-size: 11px;
    color: #94a3b8;
    font-weight: 800;
    text-transform: uppercase;
    margin-bottom: 3px;
}

.info-value {
    font-size: 14px;
    color: #1e293b;
    font-weight: 900;
}
</style>