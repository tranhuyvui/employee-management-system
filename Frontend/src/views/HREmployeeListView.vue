<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import EditEmployeeDetail from '../components/EditEmployeeDetail.vue';
import type { IEmployeeDetail, IEmployeeListInfo } from '../interfaces/employee';
import { useEmployeeStore } from '../stores/employee';
import Loading from '../components/Loading.vue';
import { useDepartmentStore } from '../stores/department';
import { useAuthStore } from '../stores/auth';
import AddEmployee from '../components/AddEmployee.vue';
import Notify from '../components/Notify.vue';

const isModalOpen = ref(false);
const selectedId = ref<number | null>(null);
const isEdit = ref<boolean>(false);
const isLoading = ref<boolean>(false);

const useEmployee = useEmployeeStore();
const useDepartment = useDepartmentStore();
const useAuth = useAuthStore();

const isSuccessNotify = ref(false);
const messageNotify = ref('');
const showNotify = ref(false)

const employees = ref<IEmployeeListInfo[]>([]);
const searchQuery = ref('');
const selectedDepartmentId = ref<number | 'all'>('all');
const isDepartmentDropdownOpen = ref(false);

const currentPage = ref(1);
const pageSize = ref(8);

const departments = computed(() => {
    const currentDepartmentId = useAuth.currentUser?.departmentID;

    if (useAuth.currentUser?.role === 'HR_STAFF') {
        return useDepartment.listDepartments.filter(
            dep => dep.DepartmentID !== currentDepartmentId
        );
    }

    return useDepartment.listDepartments;
});

const selectedDepartmentName = computed(() => {
    if (selectedDepartmentId.value === 'all') {
        return 'Tất cả phòng ban';
    }

    const department = departments.value.find(
        dep => dep.DepartmentID === selectedDepartmentId.value
    );

    return department?.DepartmentName || 'Tất cả phòng ban';
});

const filteredEmployees = computed(() => {
    const query = searchQuery.value.toLowerCase().trim();

    return employees.value.filter(emp => {
        const displayCode = `nv00${emp.EmployeeID}`.toLowerCase();

        const matchSearch =
            displayCode.includes(query) ||
            emp.FullName.toLowerCase().includes(query) ||
            emp.TaxCode.toLowerCase().includes(query);

        const matchDepartment =
            selectedDepartmentId.value === 'all' ||
            emp.DepartmentID === selectedDepartmentId.value;

        return matchSearch && matchDepartment;
    });
});

const totalPages = computed(() => {
    return Math.ceil(filteredEmployees.value.length / pageSize.value) || 1;
});

const startIndex = computed(() => {
    return (currentPage.value - 1) * pageSize.value;
});

const endIndex = computed(() => {
    return startIndex.value + pageSize.value;
});

const paginatedEmployees = computed(() => {
    return filteredEmployees.value.slice(startIndex.value, endIndex.value);
});

const visiblePages = computed(() => {
    const pages: number[] = [];
    const maxVisible = 5;

    let start = Math.max(currentPage.value - 2, 1);
    let end = Math.min(start + maxVisible - 1, totalPages.value);

    if (end - start < maxVisible - 1) {
        start = Math.max(end - maxVisible + 1, 1);
    }

    for (let i = start; i <= end; i++) {
        pages.push(i);
    }

    return pages;
});

const selectDepartment = (departmentId: number | 'all') => {
    selectedDepartmentId.value = departmentId;
    isDepartmentDropdownOpen.value = false;
};

const goToPage = (page: number) => {
    if (page < 1 || page > totalPages.value) {
        return;
    }

    currentPage.value = page;
};

const openEdit = (id: number) => {
    selectedId.value = id;
    isModalOpen.value = true;
    isEdit.value = true;
};

const viewEmployee = (id: number) => {
    isEdit.value = false;
    selectedId.value = id;
    isModalOpen.value = true;
};


const handleDelete = async(id: number) => {
    isLoading.value = true;
    await useEmployee.updateEmployeeStatusForHRStore(id, 'Inactive');
    showNotify.value = true;
    if (!useEmployee.error) {
        isSuccessNotify.value = true;
        messageNotify.value = useEmployee.message || 'Xóa nhân viên thành công!';
    } else {
        isSuccessNotify.value = false;
        messageNotify.value = useEmployee.message || 'Xóa nhân viên thất bại. Vui lòng thử lại.';
    }
    employees.value = await useEmployee.getEmployeesForHRStore();
    isLoading.value = false;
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

watch([searchQuery, selectedDepartmentId], () => {
    currentPage.value = 1;
});

onMounted(async () => {
    try {
        isLoading.value = true;
        employees.value = await useEmployee.getEmployeesForHRStore();
        await useDepartment.getDepartmentsStore();
    } finally {
        isLoading.value = false;
    }
});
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

const handleSave = async (data: IEmployeeDetail) => {
    try {
        isLoading.value = true;

        await useEmployee.updateEmployeeForHRStore(data.EmployeeID, data);
        isModalOpen.value = false;
        showNotify.value = true;
        if (!useEmployee.error) {
            isSuccessNotify.value = true;
            messageNotify.value = 'Cập nhật nhân viên thành công!';
        } else {
            isSuccessNotify.value = false;
            messageNotify.value = 'Cập nhật nhân viên thất bại. Vui lòng thử lại.';
        }
        employees.value = await useEmployee.getEmployeesForHRStore();
    } finally {
        isLoading.value = false;
    }
};
const isAddModalOpen = ref(false);

const handleCreateEmployee = async (data: any) => {
    isLoading.value = true;
    await useEmployee.createEmployeeStore(data);
    isAddModalOpen.value = false;
    employees.value = await useEmployee.getEmployeesForHRStore();
    isLoading.value = false;
    showNotify.value = true;
    if (!useEmployee.error) {
        isSuccessNotify.value = true;
        messageNotify.value = 'Tạo nhân viên thành công!';
    } else {
        isSuccessNotify.value = false;
        messageNotify.value = 'Tạo nhân viên thất bại. Vui lòng thử lại.';
    }
};
</script>


<template>
    <Notify
        v-if="showNotify"
        :message="messageNotify"
        :isSuccess="isSuccessNotify"
        @close="showNotify = false"
    />
    <EditEmployeeDetail
        v-if="selectedId !== null"
        :isOpen="isModalOpen"
        :employeeId="selectedId"
        :isEdit="isEdit"
        @close="isModalOpen = false"
        @save="handleSave"
    />
    <AddEmployee
        :isOpen="isAddModalOpen"
        @close="isAddModalOpen = false"
        @created="handleCreateEmployee"
    />

    <Loading v-if="isLoading" />

    <div class="employee-salary-container space-y-6 p-2">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div class="flex-shrink-0 flex items-center gap-3">
                <i class="fa-solid fa-user text-[#1a237e] text-lg"></i>
                <p class="text-gray-400 text-[11px] italic font-medium">
                    Danh sách nhân sự toàn công ty.
                </p>
            </div>

            <div class="w-full max-w-xs relative group">
                <i class="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
                <input
                    v-model="searchQuery"
                    type="text"
                    placeholder="Tìm nv001, tên, mã thuế..."
                    class="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none border border-transparent transition-all shadow-inner"
                />
            </div>

            <div class="relative w-full max-w-xs">
                <button
                    type="button"
                    @click="isDepartmentDropdownOpen = !isDepartmentDropdownOpen"
                    class="w-full flex items-center justify-between gap-3 px-4 py-2.5 bg-gray-100 rounded-xl text-sm border border-transparent hover:bg-white hover:border-blue-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-inner"
                >
                    <div class="flex items-center gap-3 min-w-0">
                        <div class="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                            <i class="fa-solid fa-building text-xs"></i>
                        </div>

                        <div class="text-left min-w-0">
                            <p class="text-[9px] uppercase font-black text-gray-400 leading-none mb-1">
                                Phòng ban
                            </p>
                            <p class="text-sm font-bold text-gray-700 truncate">
                                {{ selectedDepartmentName }}
                            </p>
                        </div>
                    </div>

                    <i
                        class="fa-solid fa-chevron-down text-xs text-gray-400 transition-transform"
                        :class="isDepartmentDropdownOpen ? 'rotate-180' : ''"
                    ></i>
                </button>

                <div
                    v-if="isDepartmentDropdownOpen"
                    class="absolute z-50 mt-2 w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-2"
                >
                    <button
                        type="button"
                        @click="selectDepartment('all')"
                        class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left hover:bg-blue-50 transition-colors"
                        :class="selectedDepartmentId === 'all' ? 'bg-blue-50' : ''"
                    >
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center">
                                <i class="fa-solid fa-layer-group text-xs"></i>
                            </div>

                            <div>
                                <p class="text-sm font-bold text-gray-700">
                                    Tất cả phòng ban
                                </p>
                                <p class="text-[10px] text-gray-400">
                                    Hiển thị toàn bộ nhân viên
                                </p>
                            </div>
                        </div>

                        <i
                            v-if="selectedDepartmentId === 'all'"
                            class="fa-solid fa-check text-blue-600 text-xs"
                        ></i>
                    </button>

                    <button
                        v-for="dep in departments"
                        :key="dep.DepartmentID"
                        type="button"
                        @click="selectDepartment(dep.DepartmentID)"
                        class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left hover:bg-blue-50 transition-colors"
                        :class="selectedDepartmentId === dep.DepartmentID ? 'bg-blue-50' : ''"
                    >
                        <div class="flex items-center gap-3 min-w-0">
                            <div class="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                                <i class="fa-solid fa-building-user text-xs"></i>
                            </div>

                            <div class="min-w-0">
                                <p class="text-sm font-bold text-gray-700 truncate">
                                    {{ dep.DepartmentName }}
                                </p>
                                <p class="text-[10px] text-gray-400">
                                    {{ dep.EmployeeCount }} nhân viên
                                </p>
                            </div>
                        </div>

                        <i
                            v-if="selectedDepartmentId === dep.DepartmentID"
                            class="fa-solid fa-check text-blue-600 text-xs"
                        ></i>
                    </button>
                </div>
            </div>

            <div class="flex items-center gap-4">

                <button
                    @click="isAddModalOpen = true"
                    class="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors"
                    v-if="useAuth.currentUser?.role === 'HR_MANAGER'"
                >
                    Thêm mới
                </button>
            </div>
        </div>

        <div
            v-if="paginatedEmployees.length > 0"
            class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
            <div
                v-for="emp in paginatedEmployees"
                :key="emp.EmployeeID"
                class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col"
            >
                <div class="bg-[#5c6bc0] p-4 flex items-center gap-3 text-white">
                    <div class="relative flex-shrink-0">
                        <img
                            v-if="emp.AvatarUrl"
                            :src="emp.AvatarUrl"
                            class="w-12 h-12 rounded-full border-2 border-white/30 object-cover shadow-sm"
                        />
                        <div
                            v-else
                            class="w-12 h-12 rounded-full border-2 border-white/30 bg-white/20 flex items-center justify-center font-bold text-lg shadow-sm"
                        >
                            {{ emp.FullName.charAt(0).toUpperCase() }}
                        </div>
                    </div>

                    <div class="text-left overflow-hidden flex-1">
                        <h4 class="font-bold text-sm truncate">
                            {{ emp.FullName }}
                        </h4>

                        <p class="text-[10px] opacity-80 uppercase font-semibold">
                            Mã: NV00{{ emp.EmployeeID }}
                        </p>

                        <span
                            class="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold"
                            :class="emp.Status === 'Active'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'"
                        >
                            {{ emp.Status === 'Active' ? 'Đang làm' : 'Đã nghỉ' }}
                        </span>
                    </div>
                </div>

                <div class="p-5 flex-1 space-y-3 bg-white">
                    <div class="space-y-2 text-[11px] text-gray-600">
                        <div class="flex items-center gap-2 italic">
                            <i class="fa-solid fa-envelope w-4 text-[#1a237e]"></i>
                            {{ emp.Email }}
                        </div>

                        <div class="flex items-center gap-2">
                            <i class="fa-solid fa-phone w-4 text-[#1a237e]"></i>
                            {{ emp.Phone }}
                        </div>

                        <div class="flex items-center gap-2 border-b border-gray-100 pb-2">
                            <i class="fa-solid fa-calendar-days w-4 text-[#1a237e]"></i>
                            {{ formatDate(emp.BirthDate) }}
                        </div>
                    </div>

                    <div class="space-y-2">
                        <div class="flex justify-between items-center bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                            <span class="text-[10px] text-gray-400 font-bold uppercase tracking-tight flex items-center gap-1">
                                <i class="fa-solid fa-money-check-dollar text-green-600"></i>
                                Lương
                            </span>
                            <span class="text-sm font-black text-gray-800">
                                {{ formatSalary(emp.Salary) }}
                            </span>
                        </div>

                        <div class="flex justify-between items-center bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                            <span class="text-[10px] text-gray-400 font-bold uppercase tracking-tight flex items-center gap-1">
                                <i class="fa-solid fa-file-invoice-dollar text-blue-500"></i>
                                MST
                            </span>
                            <span class="text-sm font-black text-gray-800">
                                {{ emp.TaxCode }}
                            </span>
                        </div>
                    </div>
                </div>

                <div class="p-3 bg-gray-50 border-t space-y-2">
                    <button
                        @click="viewEmployee(emp.EmployeeID)"
                        class="w-full bg-blue-600 text-white text-[10px] py-2 rounded-md font-bold hover:bg-blue-700 transition-colors"
                    >
                        Xem chi tiết
                    </button>

                    <div class="grid grid-cols-2 gap-2">
                        <button
                            @click="openEdit(emp.EmployeeID)"
                            class="border border-blue-600 text-blue-600 text-[10px] py-1.5 rounded flex items-center justify-center gap-1 hover:bg-blue-50 font-bold transition-colors"
                        >
                            <i class="fa-solid fa-pen text-[9px]"></i>
                            Sửa
                        </button>

                        <button
                            @click="handleDelete(emp.EmployeeID)"
                            :disabled="emp.Status === 'Inactive'"
                            class="border border-gray-300 text-gray-500 text-[10px] py-1.5 rounded flex items-center justify-center gap-1 transition-all font-bold"
                            :class="emp.Status === 'Inactive' 
                                ? 'opacity-40 pointer-events-none' 
                                : 'hover:bg-red-50 hover:text-red-600 hover:border-red-600'"
                        >
                            <i class="fa-solid fa-trash text-[9px]"></i>
                            Xóa
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div
            v-else
            class="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center"
        >
            <div class="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mb-4">
                <i class="fa-solid fa-user-slash text-xl"></i>
            </div>
            <p class="text-sm font-bold text-gray-600">
                Không tìm thấy nhân viên
            </p>
            <p class="text-xs text-gray-400 mt-1">
                Thử đổi từ khóa tìm kiếm hoặc phòng ban khác.
            </p>
        </div>

        <div
            v-if="filteredEmployees.length > 0"
            class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200"
        >
            <div class="text-xs text-gray-500 font-medium">
                Hiển thị
                <span class="font-bold text-gray-700">
                    {{ startIndex + 1 }}
                </span>
                -
                <span class="font-bold text-gray-700">
                    {{ Math.min(endIndex, filteredEmployees.length) }}
                </span>
                trong
                <span class="font-bold text-gray-700">
                    {{ filteredEmployees.length }}
                </span>
                nhân viên
            </div>

            <div
                v-if="filteredEmployees.length > 0"
                class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white px-5 py-4 rounded-2xl shadow-sm border border-gray-100"
            >
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <i class="fa-solid fa-users text-sm"></i>
                    </div>

                    <div>
                        <p class="text-sm font-bold text-gray-700">
                            {{ filteredEmployees.length }} nhân viên
                        </p>
                        <p class="text-[11px] text-gray-400">
                            Trang {{ currentPage }} / {{ totalPages }}
                        </p>
                    </div>
                </div>

                <div class="flex items-center justify-center gap-2">
                    <button
                        type="button"
                        @click="goToPage(1)"
                        :disabled="currentPage === 1"
                        class="w-9 h-9 rounded-xl border border-gray-200 text-gray-500 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                        <i class="fa-solid fa-angles-left text-xs"></i>
                    </button>

                    <button
                        type="button"
                        @click="goToPage(currentPage - 1)"
                        :disabled="currentPage === 1"
                        class="w-9 h-9 rounded-xl border border-gray-200 text-gray-500 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                        <i class="fa-solid fa-chevron-left text-xs"></i>
                    </button>

                    <div class="flex items-center gap-1 bg-gray-50 p-1 rounded-xl border border-gray-100">
                        <button
                            v-for="page in visiblePages"
                            :key="page"
                            type="button"
                            @click="goToPage(page)"
                            class="w-9 h-9 rounded-lg text-xs font-black transition-all"
                            :class="currentPage === page
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'text-gray-500 hover:bg-white hover:text-blue-600'"
                        >
                            {{ page }}
                        </button>
                    </div>

                    <button
                        type="button"
                        @click="goToPage(currentPage + 1)"
                        :disabled="currentPage === totalPages"
                        class="w-9 h-9 rounded-xl border border-gray-200 text-gray-500 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                        <i class="fa-solid fa-chevron-right text-xs"></i>
                    </button>

                    <button
                        type="button"
                        @click="goToPage(totalPages)"
                        :disabled="currentPage === totalPages"
                        class="w-9 h-9 rounded-xl border border-gray-200 text-gray-500 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                        <i class="fa-solid fa-angles-right text-xs"></i>
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.employee-salary-container :not(i) {
    font-family: 'Plus Jakarta Sans', sans-serif;
}

.grid > div:hover {
    transform: translateY(-5px);
}
</style>