<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useDepartmentStore } from '../stores/department';
import type { IRoles } from '../interfaces/department';
import Notify from './Notify.vue';

const props = defineProps({
    isOpen: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['close', 'created']);

const useDepartment = useDepartmentStore();

const isSuccessNotify = ref(false);
const messageNotify = ref('');
const showNotify = ref(false);

const isLoading = ref(false);
const isDepartmentDropdownOpen = ref(false);
const isRoleDropdownOpen = ref(false);

const roleList = ref<IRoles[]>([]);

const formData = ref({
    FullName: '',
    BirthDate: '',
    Phone: '',
    TaxCode: '',
    Salary: '',
    DepartmentID: null as number | null,
    RoleID: null as number | null,
    Email: '',
});

const showMessage = (message: string, isSuccess = false) => {
    messageNotify.value = message;
    isSuccessNotify.value = isSuccess;
    showNotify.value = true;

    setTimeout(() => {
        showNotify.value = false;
    }, 2500);
};

const departments = computed(() => {
    return useDepartment.listDepartments;
});

const selectedDepartmentName = computed(() => {
    const department = departments.value.find(
        dep => dep.DepartmentID === formData.value.DepartmentID
    );

    return department?.DepartmentName || 'Chọn phòng ban';
});

const selectedRoleName = computed(() => {
    const role = roleList.value.find(
        item => item.RoleID === formData.value.RoleID
    );

    return role ? getRoleDisplayName(role.RoleName) : 'Chọn vai trò';
});

const firstLetter = computed(() => {
    return formData.value.FullName.trim().charAt(0).toUpperCase() || 'N';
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

const selectDepartment = (departmentID: number) => {
    formData.value.DepartmentID = departmentID;
    isDepartmentDropdownOpen.value = false;
};

const selectRole = (roleID: number) => {
    formData.value.RoleID = roleID;
    isRoleDropdownOpen.value = false;
};

const resetForm = () => {
    formData.value = {
        FullName: '',
        BirthDate: '',
        Phone: '',
        TaxCode: '',
        Salary: '',
        DepartmentID: null,
        RoleID: null,
        Email: '',
    };

    isDepartmentDropdownOpen.value = false;
    isRoleDropdownOpen.value = false;
};

const closeModal = () => {
    resetForm();
    emit('close');
};

const handleSubmit = async () => {
    if (!formData.value.FullName.trim()) {
        showMessage('Vui lòng nhập họ tên');
        return;
    }

    if (!formData.value.BirthDate) {
        showMessage('Vui lòng chọn ngày sinh');
        return;
    }

    if (!formData.value.Phone.trim()) {
        showMessage('Vui lòng nhập số điện thoại');
        return;
    }

    if (!formData.value.TaxCode.trim()) {
        showMessage('Vui lòng nhập mã số thuế');
        return;
    }

    if (!formData.value.Salary.trim()) {
        showMessage('Vui lòng nhập lương');
        return;
    }

    if (!formData.value.DepartmentID) {
        showMessage('Vui lòng chọn phòng ban');
        return;
    }

    if (!formData.value.RoleID) {
        showMessage('Vui lòng chọn vai trò');
        return;
    }

    if (!formData.value.Email.trim()) {
        showMessage('Vui lòng nhập email');
        return;
    }

    isLoading.value = true;
    emit('created', {
        FullName: formData.value.FullName,
        BirthDate: formData.value.BirthDate,
        Phone: formData.value.Phone,
        TaxCode: formData.value.TaxCode,
        Salary: formData.value.Salary,
        DepartmentID: formData.value.DepartmentID,
        RoleID: formData.value.RoleID,
        Email: formData.value.Email,
    });
    formData.value = {
        FullName: '',
        BirthDate: '',
        Phone: '',
        TaxCode: '',
        Salary: '',
        DepartmentID: null,
        RoleID: null,
        Email: '',
    };
    isLoading.value = false;
};

onMounted(async () => {
    await useDepartment.getDepartmentsStore();
    roleList.value = await useDepartment.getRolesStore();
});
</script>

<template>
    <Notify
        v-if="showNotify"
        :message="messageNotify"
        :isSuccess="isSuccessNotify"
    />

    <div
        v-if="isOpen"
        class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
    >
        <div class="bg-white w-full max-w-3xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-white/20">
            <div class="relative px-8 py-7 text-white overflow-hidden bg-gradient-to-br from-[#1a237e] to-blue-700">
                <div class="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10"></div>
                <div class="absolute right-20 bottom-0 w-24 h-24 rounded-full bg-white/5"></div>

                <div class="relative flex justify-between items-start gap-4">
                    <div class="flex items-center gap-5 min-w-0">
                        <div class="relative w-20 h-20 rounded-3xl bg-white/15 border border-white/20 shadow-xl flex items-center justify-center overflow-hidden shrink-0">
                            <span class="text-3xl font-black text-white">
                                {{ firstLetter }}
                            </span>
                        </div>

                        <div class="min-w-0">
                            <span class="px-3 py-1 rounded-full text-[10px] font-black border bg-white/10 border-white/20 text-white">
                                Tạo hồ sơ mới
                            </span>

                            <h2 class="text-2xl font-black tracking-tight truncate mt-2">
                                Thêm nhân viên
                            </h2>

                            <p class="text-sm text-white/70 font-semibold truncate mt-1">
                                BE sẽ tự tạo mật khẩu ban đầu cho tài khoản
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

            <div class="p-8 overflow-y-auto grow custom-scrollbar bg-slate-50/50">
                <div class="space-y-6">
                    <div class="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm">
                        <div class="flex items-center gap-5">
                            <div class="relative w-24 h-24 rounded-[1.75rem] bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center overflow-hidden shadow-lg shrink-0">
                                <span class="text-4xl font-black text-white">
                                    {{ firstLetter }}
                                </span>
                            </div>

                            <div class="min-w-0">
                                <p class="text-xl font-black text-slate-800 truncate">
                                    {{ formData.FullName || 'Nhân viên mới' }}
                                </p>

                                <p class="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                                    {{ formData.Email || 'Chưa có email' }}
                                </p>

                                <div class="mt-3 flex flex-wrap gap-2">
                                    <span class="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[10px] font-black border border-blue-100">
                                        {{ selectedDepartmentName }}
                                    </span>

                                    <span class="px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-[10px] font-black border border-purple-100">
                                        {{ selectedRoleName }}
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
                                    v-model="formData.FullName"
                                    type="text"
                                    placeholder="Nhập họ tên"
                                />
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Ngày sinh</label>
                            <div class="input-wrap">
                                <i class="fa-solid fa-calendar-day"></i>
                                <input
                                    v-model="formData.BirthDate"
                                    type="date"
                                />
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Số điện thoại</label>
                            <div class="input-wrap">
                                <i class="fa-solid fa-phone"></i>
                                <input
                                    v-model="formData.Phone"
                                    type="text"
                                    placeholder="Nhập số điện thoại"
                                />
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Email đăng nhập</label>
                            <div class="input-wrap">
                                <i class="fa-solid fa-envelope"></i>
                                <input
                                    v-model="formData.Email"
                                    type="email"
                                    placeholder="Nhập email"
                                />
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="form-group">
                            <label>Phòng ban</label>

                            <div class="relative">
                                <button
                                    type="button"
                                    @click="isDepartmentDropdownOpen = !isDepartmentDropdownOpen"
                                    class="w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-left transition-all hover:border-blue-200 focus:ring-4 focus:ring-blue-100"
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
                                    v-if="isDepartmentDropdownOpen"
                                    class="absolute z-50 mt-2 w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-2 max-h-64 overflow-y-auto custom-scrollbar"
                                >
                                    <button
                                        v-for="dep in departments"
                                        :key="dep.DepartmentID"
                                        type="button"
                                        @click="selectDepartment(dep.DepartmentID)"
                                        class="w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-left hover:bg-blue-50 transition-colors"
                                        :class="formData.DepartmentID === dep.DepartmentID ? 'bg-blue-50' : ''"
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
                                            v-if="formData.DepartmentID === dep.DepartmentID"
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
                                    @click="isRoleDropdownOpen = !isRoleDropdownOpen"
                                    class="w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-left transition-all hover:border-purple-200 focus:ring-4 focus:ring-purple-100"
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
                                    v-if="isRoleDropdownOpen"
                                    class="absolute z-50 mt-2 w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-2 max-h-64 overflow-y-auto custom-scrollbar"
                                >
                                    <button
                                        v-for="role in roleList"
                                        :key="role.RoleID"
                                        type="button"
                                        @click="selectRole(role.RoleID)"
                                        class="w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-left hover:bg-purple-50 transition-colors"
                                        :class="formData.RoleID === role.RoleID ? 'bg-purple-50' : ''"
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
                                            v-if="formData.RoleID === role.RoleID"
                                            class="fa-solid fa-check text-purple-600 text-xs"
                                        ></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="form-group">
                            <label class="text-green-700">Mức lương</label>
                            <div class="input-wrap money">
                                <i class="fa-solid fa-money-check-dollar"></i>
                                <input
                                    v-model="formData.Salary"
                                    type="text"
                                    placeholder="VD: 12000000"
                                />
                            </div>
                        </div>

                        <div class="form-group">
                            <label class="text-blue-700">Mã số thuế</label>
                            <div class="input-wrap tax">
                                <i class="fa-solid fa-receipt"></i>
                                <input
                                    v-model="formData.TaxCode"
                                    type="text"
                                    placeholder="Nhập mã số thuế"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="p-6 border-t border-slate-100 bg-white flex justify-between items-center gap-4 shrink-0">
                <div class="text-[11px] text-slate-400 font-bold">
                    BE sẽ tự tạo mật khẩu ban đầu và yêu cầu nhân viên đổi mật khẩu khi đăng nhập.
                </div>

                <div class="flex justify-end gap-3">
                    <button
                        @click="closeModal"
                        class="px-6 py-3 text-[10px] font-black text-slate-500 hover:text-slate-700 uppercase tracking-widest transition-all"
                    >
                        Hủy bỏ
                    </button>

                    <button
                        @click="handleSubmit"
                        :disabled="isLoading"
                        class="px-8 py-3 bg-[#1a237e] text-white text-[10px] font-black rounded-2xl uppercase tracking-[0.2em] shadow-xl shadow-blue-900/20 hover:bg-blue-800 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {{ isLoading ? 'Đang tạo...' : 'Tạo nhân viên' }}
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

.input-wrap input {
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

.input-wrap input:focus {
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