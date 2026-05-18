<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue';
import type { IEmployeeDetail } from '../interfaces/employee';
import { useEmployeeStore } from '../stores/employee';
import { useDepartmentStore } from '../stores/department';
import type { IRoles } from '../interfaces/department';

const useEmployee = useEmployeeStore();
const useDepartment = useDepartmentStore();

const props = defineProps({
    isOpen: Boolean,
    isEdit: { type: Boolean, default: false },
    employeeId: { type: Number, default: null },
});

const emit = defineEmits(['close', 'save']);

const activeTab = ref('general');
const isLoading = ref(false);
const editData = ref<IEmployeeDetail | null>(null);
const originalData = ref<IEmployeeDetail | null>(null);
const isDepartmentDropdownOpen = ref(false);
const isRoleDropdownOpen = ref(false);

const roleList = ref<IRoles[]>([]);

const tabs = [
    {
        id: 'general',
        label: 'Cá nhân',
        icon: 'fa-address-card',
    },
    {
        id: 'work',
        label: 'Công việc',
        icon: 'fa-briefcase',
    },
    {
        id: 'finance',
        label: 'Bảo mật',
        icon: 'fa-shield-halved',
    },
];
const formatSalary = (salary: string | number | null | undefined): string => {
    if (salary === null || salary === undefined || salary === '') {
        return '';
    }

    const numberSalary = Number(salary);

    if (isNaN(numberSalary)) {
        return String(salary);
    }

    return numberSalary.toLocaleString('vi-VN') + ' VNĐ';
};
const departments = computed(() => {
    return useDepartment.listDepartments;
});

const firstLetter = computed(() => {
    return editData.value?.FullName?.trim().charAt(0).toUpperCase() || 'N';
});

const statusText = computed(() => {
    return editData.value?.Status === 'Active' ? 'Đang làm việc' : 'Đã nghỉ việc';
});

const statusClass = computed(() => {
    return editData.value?.Status === 'Active'
        ? 'bg-green-100 text-green-700 border-green-200'
        : 'bg-red-100 text-red-700 border-red-200';
});

const selectedDepartmentName = computed(() => {
    if (!editData.value) {
        return 'Chọn phòng ban';
    }

    const department = departments.value.find(
        dep => dep.DepartmentID === editData.value?.DepartmentID
    );

    return department?.DepartmentName || editData.value.DepartmentName || 'Chọn phòng ban';
});

const selectedRoleName = computed(() => {
    if (!editData.value) {
        return 'Chọn vai trò';
    }

    const role = roleList.value.find(
        item => item.RoleID === editData.value?.RoleID
    );

    return getRoleDisplayName(role?.RoleName || editData.value.RoleName);
});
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
    if (!date) {
        return '';
    }

    const d = new Date(date);

    if (isNaN(d.getTime())) {
        return '';
    }

    return d.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

const formatDateInput = (date: string | Date | null | undefined): string => {
    if (!date) {
        return '';
    }

    const d = new Date(date);

    if (isNaN(d.getTime())) {
        return '';
    }

    return d.toISOString().split('T')[0];
};

const selectDepartment = (departmentID: number) => {
    if (!editData.value || !props.isEdit) {
        return;
    }

    const department = departments.value.find(
        dep => dep.DepartmentID === departmentID
    );

    editData.value.DepartmentID = departmentID;
    editData.value.DepartmentName = department?.DepartmentName || editData.value.DepartmentName;
    isDepartmentDropdownOpen.value = false;
};

const selectRole = (roleID: number) => {
    if (!editData.value || !props.isEdit) {
        return;
    }

    const role = roleList.value.find(
        item => item.RoleID === roleID
    );

    editData.value.RoleID = roleID;
    editData.value.RoleName = role?.RoleName || editData.value.RoleName;
    isRoleDropdownOpen.value = false;
};


const fetchEmployeeDetail = async (id: number) => {
    try {
        isLoading.value = true;

        const data = await useEmployee.getEmployeeForHRByIdStore(id);

        if (data.BirthDate) {
            data.BirthDate = formatDateInput(data.BirthDate);
        }

        editData.value = data;

        originalData.value = JSON.parse(JSON.stringify(data));
    } finally {
        isLoading.value = false;
    }
};
const getChangedData = () => {
    if (!editData.value || !originalData.value) {
        return null;
    }

    const currentData = editData.value;
    const oldData = originalData.value;

    const changedData: Record<string, unknown> = {
        EmployeeID: currentData.EmployeeID,
    };

    const keys = Object.keys(currentData) as Array<keyof IEmployeeDetail>;

    keys.forEach(key => {
        if (key === 'EmployeeID') {
            return;
        }

        if (currentData[key] !== oldData[key]) {
            changedData[key] = currentData[key];
        }
    });

    return changedData as Partial<IEmployeeDetail> & { EmployeeID: number };
};

watch(
    () => [props.isOpen, props.employeeId],
    ([open, id]) => {
        if (open && id) {
            activeTab.value = 'general';
            isDepartmentDropdownOpen.value = false;
            isRoleDropdownOpen.value = false;
            fetchEmployeeDetail(id as number);
        }
    },
    { immediate: true }
);

onMounted(async () => {
    await useDepartment.getDepartmentsStore();
    roleList.value = await useDepartment.getRolesStore();
});

const closeModal = () => {
    emit('close');
};

const handleSave = () => {
    const changedData = getChangedData();

    if (!changedData) {
        return;
    }

    const changedKeys = Object.keys(changedData).filter(
        key => key !== 'EmployeeID'
    );

    if (changedKeys.length === 0) {
        closeModal();
        return;
    }

    emit('save', changedData);
};
</script>

<template>
    <div
        v-if="isOpen"
        class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
    >
        <div class="bg-white w-full max-w-3xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-white/20">
            <div class="relative px-8 py-7 text-white overflow-hidden bg-gradient-to-br from-[#1a237e] to-blue-700">
                <div class="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10"></div>
                <div class="absolute right-20 bottom-0 w-24 h-24 rounded-full bg-white/5"></div>

                <div class="relative flex justify-between items-start gap-4">
                    <div v-if="editData" class="flex items-center gap-5 min-w-0">
                        <div class="relative w-20 h-20 rounded-3xl bg-white/15 border border-white/20 shadow-xl flex items-center justify-center overflow-hidden shrink-0">
                            <img
                                v-if="editData.AvatarUrl"
                                :src="editData.AvatarUrl"
                                class="w-full h-full object-cover"
                            />

                            <span
                                v-else
                                class="text-3xl font-black text-white"
                            >
                                {{ firstLetter }}
                            </span>
                        </div>

                        <div class="min-w-0">
                            <div class="flex items-center gap-2 mb-2">
                                <span class="px-3 py-1 rounded-full text-[10px] font-black border bg-white/10 border-white/20 text-white">
                                    NV00{{ editData.EmployeeID }}
                                </span>

                                <span
                                    class="px-3 py-1 rounded-full text-[10px] font-black border"
                                    :class="statusClass"
                                >
                                    {{ statusText }}
                                </span>
                            </div>

                            <h2 class="text-2xl font-black tracking-tight truncate">
                                {{ isEdit ? 'Cập nhật hồ sơ' : 'Chi tiết hồ sơ' }}
                            </h2>

                            <p class="text-sm text-white/70 font-semibold truncate mt-1">
                                {{ editData.FullName }}
                            </p>
                        </div>
                    </div>

                    <button
                        @click="closeModal"
                        class="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all shrink-0"
                    >
                        <i class="fa-solid fa-xmark text-lg"></i>
                    </button>
                </div>
            </div>

            <div class="grid grid-cols-3 bg-slate-50 border-b border-slate-100">
                <button
                    v-for="tab in tabs"
                    :key="tab.id"
                    @click="activeTab = tab.id"
                    class="py-4 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 flex items-center justify-center gap-2"
                    :class="activeTab === tab.id
                        ? 'text-blue-700 border-blue-700 bg-white'
                        : 'text-slate-400 border-transparent hover:text-slate-600'"
                >
                    <i :class="['fa-solid', tab.icon]"></i>
                    {{ tab.label }}
                </button>
            </div>

            <div
                v-if="isLoading"
                class="p-12 flex flex-col items-center justify-center text-slate-400 gap-3"
            >
                <i class="fa-solid fa-spinner fa-spin text-2xl"></i>
                <p class="text-xs font-bold uppercase tracking-widest">
                    Đang tải hồ sơ...
                </p>
            </div>

            <div
                v-else-if="editData"
                class="p-8 overflow-y-auto grow custom-scrollbar bg-slate-50/50"
            >
                <div v-if="activeTab === 'general'" class="space-y-6">
                    <div class="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm">
                        <div class="flex items-center gap-5">
                            <div class="relative w-24 h-24 rounded-[1.75rem] bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center overflow-hidden shadow-lg shrink-0">
                                <img
                                    v-if="editData.AvatarUrl"
                                    :src="editData.AvatarUrl"
                                    class="w-full h-full object-cover"
                                />

                                <span
                                    v-else
                                    class="text-4xl font-black text-white"
                                >
                                    {{ firstLetter }}
                                </span>

                                <div
                                    v-if="isEdit"
                                    class="absolute inset-0 bg-black/45 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2"
                                >
                                    <button class="w-9 h-9 bg-white text-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                                        <i class="fa-solid fa-camera text-xs"></i>
                                    </button>

                                    <button class="w-9 h-9 bg-red-600 text-white rounded-xl flex items-center justify-center shadow-lg">
                                        <i class="fa-solid fa-trash text-xs"></i>
                                    </button>
                                </div>
                            </div>

                            <div class="min-w-0">
                                <p class="text-xl font-black text-slate-800 truncate">
                                    {{ editData.FullName }}
                                </p>

                                <p class="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                                    {{ editData.Email }}
                                </p>

                                <div class="mt-3 flex flex-wrap gap-2">
                                    <span class="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[10px] font-black border border-blue-100">
                                        {{ editData.DepartmentName }}
                                    </span>

                                    <span class="px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-[10px] font-black border border-purple-100">
                                        {{ editData.RoleName }}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="form-group">
                            <label>Họ và tên</label>
                            <div class="input-wrap">
                                <i class="fa-solid fa-user"></i>
                                <input
                                    v-model="editData.FullName"
                                    :disabled="!isEdit"
                                    type="text"
                                />
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Ngày sinh</label>
                            <div class="input-wrap">
                                <i class="fa-solid fa-calendar-day"></i>
                                <input
                                    v-model="editData.BirthDate"
                                    :disabled="!isEdit"
                                    type="date"
                                />
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Số điện thoại</label>
                            <div class="input-wrap">
                                <i class="fa-solid fa-phone"></i>
                                <input
                                    v-model="editData.Phone"
                                    :disabled="!isEdit"
                                    type="text"
                                />
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Email liên hệ</label>
                            <div class="input-wrap">
                                <i class="fa-solid fa-envelope"></i>
                                <input
                                    v-model="editData.Email"
                                    :disabled="!isEdit"
                                    type="email"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="activeTab === 'work'" class="space-y-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="form-group">
                            <label>Phòng ban</label>

                            <div class="relative">
                                <button
                                    type="button"
                                    :disabled="!isEdit"
                                    @click="isDepartmentDropdownOpen = !isDepartmentDropdownOpen"
                                    class="w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-left transition-all disabled:bg-slate-50 disabled:cursor-not-allowed hover:border-blue-200 focus:ring-4 focus:ring-blue-100"
                                >
                                    <div class="flex items-center gap-3 min-w-0">
                                        <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                                            <i class="fa-solid fa-building text-xs"></i>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                Department
                                            </p>
                                            <p class="text-sm font-black text-slate-700 truncate">
                                                {{ selectedDepartmentName }}
                                            </p>
                                        </div>
                                    </div>

                                    <i
                                        class="fa-solid fa-chevron-down text-xs text-slate-400 transition-transform"
                                        :class="isDepartmentDropdownOpen ? 'rotate-180' : ''"
                                    ></i>
                                </button>

                                <div
                                    v-if="isDepartmentDropdownOpen && isEdit"
                                    class="absolute z-50 mt-2 w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-2 max-h-64 overflow-y-auto custom-scrollbar"
                                >
                                    <button
                                        v-for="dep in departments"
                                        :key="dep.DepartmentID"
                                        type="button"
                                        @click="selectDepartment(dep.DepartmentID)"
                                        class="w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-left hover:bg-blue-50 transition-colors"
                                        :class="editData.DepartmentID === dep.DepartmentID ? 'bg-blue-50' : ''"
                                    >
                                        <div class="flex items-center gap-3 min-w-0">
                                            <div class="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                                                <i class="fa-solid fa-building-user text-xs"></i>
                                            </div>

                                            <div class="min-w-0">
                                                <p class="text-sm font-black text-slate-700 truncate">
                                                    {{ dep.DepartmentName }}
                                                </p>
                                                <p class="text-[10px] text-slate-400 font-bold">
                                                    {{ dep.EmployeeCount }} nhân viên
                                                </p>
                                            </div>
                                        </div>

                                        <i
                                            v-if="editData.DepartmentID === dep.DepartmentID"
                                            class="fa-solid fa-check text-blue-600 text-xs"
                                        ></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Vai trò</label>

                            <div class="relative">
                                <button
                                    type="button"
                                    :disabled="!isEdit"
                                    @click="isRoleDropdownOpen = !isRoleDropdownOpen"
                                    class="w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-left transition-all disabled:bg-slate-50 disabled:cursor-not-allowed hover:border-purple-200 focus:ring-4 focus:ring-purple-100"
                                >
                                    <div class="flex items-center gap-3 min-w-0">
                                        <div class="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                                            <i class="fa-solid fa-user-shield text-xs"></i>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                Role
                                            </p>
                                            <p class="text-sm font-black text-slate-700 truncate">
                                                {{ selectedRoleName }}
                                            </p>
                                        </div>
                                    </div>

                                    <i
                                        class="fa-solid fa-chevron-down text-xs text-slate-400 transition-transform"
                                        :class="isRoleDropdownOpen ? 'rotate-180' : ''"
                                    ></i>
                                </button>

                                <div
                                    v-if="isRoleDropdownOpen && isEdit"
                                    class="absolute z-50 mt-2 w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-2 max-h-64 overflow-y-auto custom-scrollbar"
                                >
                                    <button
                                        v-for="role in roleList"
                                        :key="role.RoleID"
                                        type="button"
                                        @click="selectRole(role.RoleID)"
                                        class="w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-left hover:bg-purple-50 transition-colors"
                                        :class="editData.RoleID === role.RoleID ? 'bg-purple-50' : ''"
                                    >
                                        <div class="flex items-center gap-3 min-w-0">
                                            <div class="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                                                <i class="fa-solid fa-id-badge text-xs"></i>
                                            </div>

                                            <div class="min-w-0">
                                                <p class="text-sm font-black text-slate-700 truncate">
                                                    {{ getRoleDisplayName(role.RoleName) }}
                                                </p>
                                                <p class="text-[10px] text-slate-400 font-bold">
                                                    {{ role.RoleName }}
                                                </p>
                                            </div>
                                        </div>

                                        <i
                                            v-if="editData.RoleID === role.RoleID"
                                            class="fa-solid fa-check text-purple-600 text-xs"
                                        ></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm">
                        <label class="text-[11px] font-black text-slate-500 uppercase tracking-wider mb-4 block">
                            Trạng thái công tác
                        </label>

                        <div class="grid grid-cols-2 gap-3 bg-slate-100 p-2 rounded-2xl">
                            <button
                                :disabled="!isEdit"
                                @click="editData.Status = 'Active'"
                                class="py-3 rounded-xl text-[11px] font-black transition-all uppercase"
                                :class="editData.Status === 'Active'
                                    ? 'bg-white text-green-600 shadow-sm'
                                    : 'text-slate-400'"
                            >
                                <i class="fa-solid fa-circle-check mr-1"></i>
                                Đang làm
                            </button>

                            <button
                                :disabled="!isEdit"
                                @click="editData.Status = 'Inactive'"
                                class="py-3 rounded-xl text-[11px] font-black transition-all uppercase"
                                :class="editData.Status === 'Inactive'
                                    ? 'bg-white text-red-600 shadow-sm'
                                    : 'text-slate-400'"
                            >
                                <i class="fa-solid fa-circle-xmark mr-1"></i>
                                Đã nghỉ
                            </button>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="info-card">
                            <div class="info-icon bg-slate-100 text-slate-600">
                                <i class="fa-solid fa-clock"></i>
                            </div>

                            <div>
                                <p class="info-label">Ngày tạo</p>
                                <p class="info-value">
                                    {{ formatDate(editData.CreatedAt) }}
                                </p>
                            </div>
                        </div>

                        <div class="info-card">
                            <div class="info-icon bg-slate-100 text-slate-600">
                                <i class="fa-solid fa-rotate"></i>
                            </div>

                            <div>
                                <p class="info-label">Cập nhật gần nhất</p>
                                <p class="info-value">
                                    {{ editData.UpdatedAt ? formatDate(editData.UpdatedAt) : 'Chưa cập nhật' }}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="activeTab === 'finance'" class="space-y-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="form-group">
                            <label class="text-green-700">Mức lương</label>
                            <input
                                :value="isEdit ? editData.Salary : formatSalary(editData.Salary)"
                                :disabled="!isEdit"
                                @input="editData.Salary = ($event.target as HTMLInputElement).value"
                                type="text"
                            />
                        </div>

                        <div class="form-group">
                            <label class="text-blue-700">Mã số thuế</label>
                            <div class="input-wrap tax">
                                <i class="fa-solid fa-receipt"></i>
                                <input
                                    v-model="editData.TaxCode"
                                    :disabled="!isEdit"
                                    type="text"
                                />
                            </div>
                        </div>
                    </div>

                    <div class="bg-[#1a237e] rounded-[2rem] p-6 shadow-xl shadow-blue-900/20">
                        <div class="flex items-center gap-3 mb-5">
                            <div class="w-10 h-10 rounded-2xl bg-amber-400/15 text-amber-400 flex items-center justify-center">
                                <i class="fa-solid fa-triangle-exclamation"></i>
                            </div>

                            <div>
                                <h4 class="text-sm font-black text-white">
                                    Vùng quản trị tài khoản
                                </h4>
                                <p class="text-[11px] text-blue-100">
                                    Chỉ chỉnh sửa khi có quyền HR phù hợp.
                                </p>
                            </div>
                        </div>

                        <div class="space-y-3">
                            <div class="flex items-center justify-between p-4 bg-white/10 rounded-2xl border border-white/10">
                                <div>
                                    <p class="text-xs font-bold text-white uppercase tracking-wider">
                                        Tài khoản đang hoạt động
                                    </p>
                                    <p class="text-[10px] text-blue-100 mt-1">
                                        Trạng thái đăng nhập của nhân viên.
                                    </p>
                                </div>

                                <span
                                    class="px-3 py-1 rounded-full text-[10px] font-black"
                                    :class="editData.Status === 'Active'
                                        ? 'bg-green-400/20 text-green-100'
                                        : 'bg-red-400/20 text-red-100'"
                                >
                                    {{ editData.Status ? 'Active' : 'Locked' }}
                                </span>
                            </div>

                            <div class="flex items-center justify-between p-4 bg-white/10 rounded-2xl border border-white/10">
                                <div>
                                    <p class="text-xs font-bold text-white uppercase tracking-wider">
                                        Yêu cầu đổi mật khẩu
                                    </p>
                                    <p class="text-[10px] text-blue-100 mt-1">
                                        Buộc đổi khi đăng nhập lần tới.
                                    </p>
                                </div>

                                <input
                                    v-model="editData.RequirePasswordChange"
                                    type="checkbox"
                                    :disabled="!isEdit"
                                    class="w-5 h-5 accent-amber-500 cursor-pointer disabled:cursor-not-allowed"
                                />
                            </div>
                        </div>
                    </div>

                    <div
                        v-if="!isEdit"
                        class="p-8 text-center bg-white rounded-[2rem] border border-dashed border-slate-200"
                    >
                        <i class="fa-solid fa-lock text-slate-300 text-4xl mb-3"></i>
                        <p class="text-slate-400 text-xs font-bold italic uppercase leading-relaxed">
                            Bạn đang ở chế độ xem<br />
                            Dữ liệu bảo mật bị hạn chế sửa đổi
                        </p>
                    </div>
                </div>
            </div>

            <div
                v-else
                class="p-12 text-center text-slate-400"
            >
                <i class="fa-solid fa-user-slash text-4xl mb-4"></i>
                <p class="text-sm font-bold">
                    Không tìm thấy hồ sơ nhân viên
                </p>
            </div>

            <div class="p-6 border-t border-slate-100 bg-white flex justify-between items-center gap-4 shrink-0">
                <div class="text-[11px] text-slate-400 font-bold">
                    {{ isEdit ? 'Bạn đang chỉnh sửa hồ sơ nhân viên' : 'Bạn đang xem chi tiết hồ sơ' }}
                </div>

                <div class="flex justify-end gap-3">
                    <button
                        @click="closeModal"
                        class="px-6 py-3 text-[10px] font-black text-slate-500 hover:text-slate-700 uppercase tracking-widest transition-all"
                    >
                        {{ isEdit ? 'Hủy bỏ' : 'Đóng' }}
                    </button>

                    <button
                        v-if="isEdit"
                        @click="handleSave"
                        class="px-8 py-3 bg-[#1a237e] text-white text-[10px] font-black rounded-2xl uppercase tracking-[0.2em] shadow-xl shadow-blue-900/20 hover:bg-blue-800 transition-all"
                    >
                        Lưu hồ sơ
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.form-group {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
}

.form-group label {
    margin-left: 0.25rem;
    font-size: 11px;
    font-weight: 900;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.input-wrap {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
}

.input-wrap i {
    position: absolute;
    left: 1rem;
    z-index: 10;
    font-size: 12px;
    color: #94a3b8;
}

.input-wrap input,
.input-wrap select {
    width: 100%;
    padding: 0.875rem 1rem 0.875rem 3rem;
    border-radius: 1rem;
    border: 1px solid #e2e8f0;
    background-color: #ffffff;
    outline: none;
    font-size: 13px;
    font-weight: 700;
    color: #334155;
    transition: all 0.2s ease;
}

.input-wrap input:disabled,
.input-wrap select:disabled {
    background-color: #f8fafc;
    color: #475569;
    cursor: not-allowed;
}

.input-wrap input:focus,
.input-wrap select:focus {
    border-color: #2563eb !important;
    box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
}

.input-wrap.money input {
    border-color: #bbf7d0;
    background-color: #f0fdf4;
    color: #166534;
    font-weight: 900;
}

.input-wrap.money i {
    color: #16a34a;
}

.input-wrap.tax input {
    border-color: #bfdbfe;
    background-color: #eff6ff;
    color: #1d4ed8;
    font-family: monospace;
}

.input-wrap.tax i {
    color: #2563eb;
}

.info-card {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.25rem;
    border-radius: 1.5rem;
    background-color: #ffffff;
    border: 1px solid #f1f5f9;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.info-icon {
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.info-label {
    font-size: 10px;
    font-weight: 900;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.08em;
}

.info-value {
    margin-top: 0.25rem;
    font-size: 14px;
    font-weight: 900;
    color: #334155;
}

.custom-scrollbar::-webkit-scrollbar {
    width: 5px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
}
</style>