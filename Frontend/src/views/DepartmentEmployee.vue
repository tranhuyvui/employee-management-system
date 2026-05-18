<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import Loading from '../components/Loading.vue';
import { useEmployeeStore } from '../stores/employee';
import { useDepartmentStore } from '../stores/department';
import type { IEmployeeListInfo } from '../interfaces/employee';
import EmployeeDetail from '../components/EmployeeDetail.vue';

const employeeStore = useEmployeeStore();
const departmentStore = useDepartmentStore();

const loading = ref(false);
const employees = ref<IEmployeeListInfo[]>([]);
const searchQuery = ref('');

const currentPage = ref(1);
const itemsPerPage = ref(6);

const selectedId = ref<number | null>(null);

onMounted(() => {
    fetchData();
});

const fetchData = async () => {
    loading.value = true;

    employees.value = await employeeStore.getEmployeesForHRStore();
    await departmentStore.getDepartmentsStore();

    loading.value = false;
};

const formatEmployeeCode = (employeeID: number) => {
    return `NV${String(employeeID).padStart(2, '0')}`;
};

const formatDate = (dateString: string) => {
    if (!dateString) return 'Chưa cập nhật';

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return date.toLocaleDateString('vi-VN');
};

const getDepartmentName = (departmentID: number) => {
    const department = departmentStore.listDepartments.find(
        dep => Number(dep.DepartmentID) === Number(departmentID)
    );

    return department?.DepartmentName || `Phòng ban ${departmentID}`;
};

const getFirstLetter = (fullName: string) => {
    if (!fullName) return '?';

    const nameParts = fullName.trim().split(' ');
    const lastName = nameParts[nameParts.length - 1];

    return lastName.charAt(0).toUpperCase();
};

const currentDepartmentName = computed(() => {
    if (employees.value.length === 0) {
        return 'Phòng ban của bạn';
    }

    return getDepartmentName(employees.value[0].DepartmentID);
});

const filteredEmployees = computed(() => {
    const query = searchQuery.value.toLowerCase().trim();

    if (!query) {
        return employees.value;
    }

    return employees.value.filter(emp => {
        const employeeCode = formatEmployeeCode(emp.EmployeeID).toLowerCase();
        const fullName = emp.FullName?.toLowerCase() || '';
        const email = emp.Email?.toLowerCase() || '';
        const phone = emp.Phone || '';
        const taxCode = emp.TaxCode?.toLowerCase() || '';

        return (
            employeeCode.includes(query) ||
            fullName.includes(query) ||
            email.includes(query) ||
            phone.includes(query) ||
            taxCode.includes(query)
        );
    });
});

const totalPages = computed(() => {
    return Math.ceil(filteredEmployees.value.length / itemsPerPage.value);
});

const paginatedEmployees = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage.value;
    const end = start + itemsPerPage.value;

    return filteredEmployees.value.slice(start, end);
});

const viewEmployee = (id: number) => {
    selectedId.value = id;
};

watch(searchQuery, () => {
    currentPage.value = 1;
});

watch(filteredEmployees, () => {
    if (currentPage.value > totalPages.value && totalPages.value > 0) {
        currentPage.value = totalPages.value;
    }
});
</script>

<template>
    <Loading v-if="loading" />

    <EmployeeDetail
        v-if="selectedId"
        :EmployeeID="selectedId"
        @close="selectedId = null"
    />

    <div class="employee-page min-h-screen bg-[#f3f4f6] p-4 md:p-6 space-y-4">
        <!-- Header gọn hơn -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200 px-5 py-4">
            <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <!-- Left -->
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-11 h-11 rounded-xl bg-[#eef2ff] flex items-center justify-center flex-shrink-0">
                        <i class="fa-solid fa-user-group text-[#1a237e] text-base"></i>
                    </div>

                    <div class="min-w-0">
                        <h2 class="text-lg font-black text-gray-800 leading-tight">
                            Nhân viên cùng phòng ban
                        </h2>

                        <div class="flex items-center gap-2 mt-1">
                            <i class="fa-solid fa-building text-[#1a237e] text-xs"></i>

                            <p class="text-xs font-bold text-gray-500 truncate">
                                {{ currentDepartmentName }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Right -->
                <div class="flex flex-col md:flex-row md:items-center gap-3 w-full lg:w-auto">
                    <div class="relative w-full md:w-80">
                        <span class="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                            <i class="fa-solid fa-magnifying-glass text-xs"></i>
                        </span>

                        <input
                            v-model="searchQuery"
                            type="text"
                            placeholder="Tìm tên, mã NV, email, SĐT..."
                            class="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-xl text-sm border border-gray-200 focus:bg-white focus:ring-2 focus:ring-[#1a237e]/20 focus:border-[#1a237e] outline-none transition-all text-gray-700"
                        />
                    </div>

                    <div class="h-10 px-4 rounded-xl bg-[#eef2ff] text-[#1a237e] flex items-center justify-center gap-2 flex-shrink-0">
                        <i class="fa-solid fa-users text-sm"></i>

                        <span class="text-sm font-black">
                            {{ filteredEmployees.length }}
                        </span>
                    </div>
                </div>
            </div>
        </div>

        <template v-if="filteredEmployees.length > 0">
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                <div
                    v-for="emp in paginatedEmployees"
                    :key="emp.EmployeeID"
                    class="employee-card bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-xl hover:border-[#1a237e]/30 transition-all duration-300 max-w-[320px] w-full mx-auto"
                >
                    <div class="relative bg-gradient-to-r from-[#1a237e] to-[#536dfe] px-4 py-4 text-white">
                        <div class="flex items-center gap-4 pr-16">
                            <img
                                v-if="emp.AvatarUrl"
                                :src="emp.AvatarUrl"
                                alt="avatar"
                                class="w-14 h-14 rounded-2xl object-cover border-2 border-white/70 shadow-sm"
                            />

                            <div
                                v-else
                                class="w-14 h-14 rounded-2xl border-2 border-white/70 shadow-sm bg-white/20 flex items-center justify-center text-white font-black text-xl"
                            >
                                {{ getFirstLetter(emp.FullName) }}
                            </div>

                            <div class="min-w-0">
                                <h4 class="font-black text-base truncate">
                                    {{ emp.FullName }}
                                </h4>

                                <p class="text-xs text-white/75 font-bold mt-1">
                                    Mã: {{ formatEmployeeCode(emp.EmployeeID) }}
                                </p>
                            </div>
                        </div>

                        <div class="absolute top-4 right-4">
                            <span
                                :class="[
                                    'px-2.5 py-1 rounded-full text-[10px] font-black uppercase',
                                    emp.Status === 'Active'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-red-100 text-red-700'
                                ]"
                            >
                                {{ emp.Status }}
                            </span>
                        </div>
                    </div>

                    <div class="p-4 space-y-3">
                        <div class="info-row">
                            <div class="info-icon bg-blue-50 text-blue-500">
                                <i class="fa-solid fa-envelope"></i>
                            </div>

                            <span class="info-text truncate">
                                {{ emp.Email }}
                            </span>
                        </div>

                        <div class="info-row">
                            <div class="info-icon bg-gray-100 text-gray-600">
                                <i class="fa-solid fa-phone"></i>
                            </div>

                            <span class="info-text">
                                {{ emp.Phone }}
                            </span>
                        </div>

                        <div class="info-row">
                            <div class="info-icon bg-purple-50 text-purple-500">
                                <i class="fa-solid fa-calendar-days"></i>
                            </div>

                            <span class="info-text">
                                {{ formatDate(emp.BirthDate) }}
                            </span>
                        </div>

                        <div class="info-row">
                            <div class="info-icon bg-orange-50 text-orange-500">
                                <i class="fa-solid fa-building"></i>
                            </div>

                            <span class="info-text truncate">
                                {{ getDepartmentName(emp.DepartmentID) }}
                            </span>
                        </div>

                        <div class="space-y-2 pt-2">
                            <div class="flex items-center justify-between gap-3 bg-green-50 border border-green-100 rounded-xl px-3 py-2.5">
                                <div class="flex items-center gap-2 flex-shrink-0">
                                    <div class="w-7 h-7 rounded-lg bg-white flex items-center justify-center">
                                        <i class="fa-solid fa-sack-dollar text-green-500 text-xs"></i>
                                    </div>

                                    <span class="text-xs font-black text-green-600 uppercase">
                                        Lương
                                    </span>
                                </div>

                                <span class="text-sm font-black text-gray-800 truncate text-right">
                                    {{ emp.Salary || 'Chưa cập nhật' }}
                                </span>
                            </div>

                            <div class="flex items-center justify-between gap-3 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5">
                                <div class="flex items-center gap-2 flex-shrink-0">
                                    <div class="w-7 h-7 rounded-lg bg-white flex items-center justify-center">
                                        <i class="fa-solid fa-file-invoice-dollar text-blue-500 text-xs"></i>
                                    </div>

                                    <span class="text-xs font-black text-blue-600 uppercase">
                                        Mã số thuế
                                    </span>
                                </div>

                                <span class="text-sm font-black text-gray-800 truncate text-right">
                                    {{ emp.TaxCode || 'Chưa cập nhật' }}
                                </span>
                            </div>
                        </div>

                        <button
                            @click="viewEmployee(emp.EmployeeID)"
                            type="button"
                            class="w-full mt-2 py-2.5 rounded-xl bg-[#1a237e] text-white text-sm font-bold hover:bg-[#0d145c] transition-all"
                        >
                            Xem chi tiết
                        </button>
                    </div>
                </div>
            </div>

            <div
                v-if="totalPages > 1"
                class="flex flex-wrap items-center justify-center gap-2 mt-6"
            >
                <button
                    type="button"
                    class="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    :disabled="currentPage === 1"
                    @click="currentPage--"
                >
                    Trước
                </button>

                <button
                    v-for="page in totalPages"
                    :key="page"
                    type="button"
                    :class="[
                        'w-9 h-9 rounded-lg text-sm font-black border transition-all',
                        currentPage === page
                            ? 'bg-[#1a237e] text-white border-[#1a237e]'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    ]"
                    @click="currentPage = page"
                >
                    {{ page }}
                </button>

                <button
                    type="button"
                    class="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    :disabled="currentPage === totalPages"
                    @click="currentPage++"
                >
                    Sau
                </button>
            </div>
        </template>

        <div
            v-else
            class="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300"
        >
            <div class="w-16 h-16 mx-auto rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
                <i class="fa-solid fa-magnifying-glass text-gray-300 text-3xl"></i>
            </div>

            <p class="text-gray-700 font-black">
                Không tìm thấy nhân viên phù hợp
            </p>

            <p class="text-gray-400 text-sm mt-1">
                Thử đổi từ khóa tìm kiếm khác
            </p>
        </div>
    </div>
</template>

<style scoped>
.employee-page :not(i) {
    font-family: 'Plus Jakarta Sans', sans-serif;
}

.employee-card:hover {
    transform: translateY(-5px);
}

.info-row {
    display: flex;
    align-items: center;
    gap: 10px;
}

.info-icon {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 12px;
}

.info-text {
    font-size: 13px;
    font-weight: 700;
    color: #374151;
}
</style>