<template>
    <div class="min-h-screen bg-[#f5f7fb] p-6">
        <div class="mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-[#1a237e] via-[#283593] to-[#3949ab] p-6 text-white shadow-lg">
            <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <div class="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur">
                        <i class="fa-solid fa-chart-line"></i>
                        HR Manager Dashboard
                    </div>
                    <h1 class="text-3xl font-bold">
                        Tổng quan nhân sự
                    </h1>
                    <p class="mt-2 max-w-2xl text-sm text-blue-100">
                        Theo dõi số lượng nhân viên, phòng ban, vai trò và các hoạt động thay đổi gần đây trong hệ thống.
                    </p>
                </div>

                <div class="rounded-2xl bg-white/15 px-5 py-4 text-right backdrop-blur">
                    <p class="text-sm text-blue-100">Cập nhật</p>
                    <p class="mt-1 text-lg font-bold">{{ currentDate }}</p>
                </div>
            </div>
        </div>

        <div
            v-if="loading"
            class="mb-6 rounded-2xl border border-blue-100 bg-white p-4 text-sm font-semibold text-blue-700 shadow-sm"
        >
            <i class="fa-solid fa-spinner fa-spin mr-2"></i>
            Đang tải dữ liệu dashboard...
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div
                v-for="card in summaryCards"
                :key="card.title"
                class="group rounded-3xl border border-white bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
                <div class="flex items-start justify-between">
                    <div>
                        <p class="text-sm font-semibold text-slate-500">
                            {{ card.title }}
                        </p>
                        <h2
                            class="mt-3 text-3xl font-extrabold"
                            :class="card.valueClass"
                        >
                            {{ card.value }}
                        </h2>
                    </div>

                    <div
                        class="flex h-12 w-12 items-center justify-center rounded-2xl text-lg"
                        :class="card.iconClass"
                    >
                        <i :class="card.icon"></i>
                    </div>
                </div>

                <div class="mt-5 flex items-center justify-between">
                    <span
                        class="rounded-full px-3 py-1 text-xs font-bold"
                        :class="card.badgeClass"
                    >
                        {{ card.badge }}
                    </span>
                    <i class="fa-solid fa-arrow-trend-up text-slate-300 transition group-hover:text-[#1a237e]"></i>
                </div>
            </div>
        </div>

        <div class="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section class="rounded-3xl border border-white bg-white p-6 shadow-sm">
                <div class="mb-6 flex items-center justify-between">
                    <div>
                        <div class="flex items-center gap-3">
                            <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                                <i class="fa-solid fa-building-user"></i>
                            </div>
                            <div>
                                <h2 class="text-lg font-bold text-slate-900">
                                    Nhân viên theo phòng ban
                                </h2>
                                <p class="text-sm text-slate-500">
                                    Thống kê số lượng nhân viên trong từng phòng ban.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    v-if="departmentStats.length === 0"
                    class="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500"
                >
                    Chưa có dữ liệu phòng ban.
                </div>

                <div
                    v-else
                    class="space-y-5"
                >
                    <div
                        v-for="item in departmentStats"
                        :key="item.DepartmentID"
                        class="rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                    >
                        <div class="mb-3 flex items-center justify-between gap-3">
                            <div class="flex items-center gap-3">
                                <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
                                    <i class="fa-solid fa-building"></i>
                                </div>
                                <div>
                                    <p class="font-bold text-slate-800">
                                        {{ item.DepartmentName }}
                                    </p>
                                    <p class="text-xs text-slate-500">
                                        {{ getPercent(item.TotalEmployees, totalDepartmentEmployees) }}% tổng nhân viên
                                    </p>
                                </div>
                            </div>

                            <span class="rounded-full bg-white px-3 py-1 text-sm font-bold text-slate-800 shadow-sm">
                                {{ item.TotalEmployees }}
                            </span>
                        </div>

                        <div class="h-3 overflow-hidden rounded-full bg-slate-200">
                            <div
                                class="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
                                :style="{ width: getPercent(item.TotalEmployees, totalDepartmentEmployees) + '%' }"
                            ></div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="rounded-3xl border border-white bg-white p-6 shadow-sm">
                <div class="mb-6 flex items-center gap-3">
                    <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                        <i class="fa-solid fa-user-shield"></i>
                    </div>
                    <div>
                        <h2 class="text-lg font-bold text-slate-900">
                            Nhân viên theo vai trò
                        </h2>
                        <p class="text-sm text-slate-500">
                            Phân bố nhân viên theo role trong hệ thống.
                        </p>
                    </div>
                </div>

                <div
                    v-if="roleStats.length === 0"
                    class="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500"
                >
                    Chưa có dữ liệu vai trò.
                </div>

                <div
                    v-else
                    class="space-y-4"
                >
                    <div
                        v-for="role in roleStats"
                        :key="role.RoleID"
                        class="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-violet-100 hover:bg-violet-50/40"
                    >
                        <div class="mb-3 flex items-center justify-between">
                            <div class="flex items-center gap-3">
                                <div
                                    class="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm"
                                    :class="getRoleIconColor(role.RoleName)"
                                >
                                    <i :class="getRoleIcon(role.RoleName)"></i>
                                </div>
                                <div>
                                    <p class="font-bold text-slate-800">
                                        {{ role.RoleName }}
                                    </p>
                                    <p class="text-xs text-slate-500">
                                        {{ displayRole(role.RoleName) }}
                                    </p>
                                </div>
                            </div>

                            <span class="rounded-full bg-white px-3 py-1 text-sm font-bold text-violet-700 shadow-sm">
                                {{ role.TotalEmployees }}
                            </span>
                        </div>

                        <div class="h-3 overflow-hidden rounded-full bg-slate-200">
                            <div
                                class="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-500"
                                :style="{ width: getPercent(role.TotalEmployees, totalRoleEmployees) + '%' }"
                            ></div>
                        </div>
                    </div>
                </div>
            </section>
        </div>

        <div class="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section class="rounded-3xl border border-white bg-white p-6 shadow-sm">
                <div class="mb-6 flex items-center justify-between gap-4">
                    <div class="flex items-center gap-3">
                        <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                            <i class="fa-solid fa-user-plus"></i>
                        </div>
                        <div>
                            <h2 class="text-lg font-bold text-slate-900">
                                Nhân viên mới tạo gần đây
                            </h2>
                            <p class="text-sm text-slate-500">
                                Danh sách nhân viên được thêm mới gần nhất.
                            </p>
                        </div>
                    </div>

                    <button @click="router.push('/employee-list')" class="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#1a237e]">
                        Xem tất cả
                    </button>
                </div>

                <div
                    v-if="recentEmployees.length === 0"
                    class="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500"
                >
                    Chưa có nhân viên mới.
                </div>

                <div
                    v-else
                    class="space-y-3"
                >
                    <div
                        v-for="employee in recentEmployees"
                        :key="employee.EmployeeID"
                        class="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 px-4 py-3 transition hover:border-emerald-100 hover:bg-emerald-50/30"
                    >
                        <div class="flex min-w-0 items-center gap-3">
                            <img
                                v-if="employee.AvatarURL"
                                :src="employee.AvatarURL"
                                class="h-12 w-12 rounded-2xl object-cover"
                                alt="Avatar"
                            >
                            <div
                                v-else
                                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-sm font-bold text-white shadow-sm"
                            >
                                {{ getInitial(employee.FullName) }}
                            </div>

                            <div class="min-w-0">
                                <p class="truncate font-bold text-slate-800">
                                    {{ employee.FullName }}
                                </p>
                                <p class="truncate text-sm text-slate-500">
                                    {{ employee.DepartmentName }} • {{ employee.RoleName }}
                                </p>
                                <p class="truncate text-xs text-slate-400">
                                    {{ employee.Email }}
                                </p>
                            </div>
                        </div>

                        <div class="shrink-0 text-right">
                            <span
                                class="rounded-full px-3 py-1 text-xs font-bold"
                                :class="employee.Status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'"
                            >
                                {{ employee.Status }}
                            </span>
                            <p class="mt-2 text-xs text-slate-400">
                                {{ formatDate(employee.CreatedAt) }}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section class="rounded-3xl border border-white bg-white p-6 shadow-sm">
                <div class="mb-6 flex items-center justify-between gap-4">
                    <div class="flex items-center gap-3">
                        <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                            <i class="fa-solid fa-clock-rotate-left"></i>
                        </div>
                        <div>
                            <h2 class="text-lg font-bold text-slate-900">
                                Log thay đổi gần đây
                            </h2>
                            <p class="text-sm text-slate-500">
                                Các thay đổi quan trọng mới phát sinh trong hệ thống.
                            </p>
                        </div>
                    </div>

                    <button @click="router.push('/log')" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 transition hover:border-[#1a237e] hover:text-[#1a237e]">
                        Xem log
                    </button>
                </div>

                <div
                    v-if="recentLogs.length === 0"
                    class="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500"
                >
                    Chưa có log thay đổi.
                </div>

                <div
                    v-else
                    class="space-y-3"
                >
                    <div
                        v-for="log in recentLogs"
                        :key="log.LogID"
                        class="rounded-2xl border border-slate-100 px-4 py-3 transition hover:border-amber-100 hover:bg-amber-50/20"
                    >
                        <div class="flex items-center justify-between gap-3">
                            <div class="flex items-center gap-3">
                                <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-700">
                                    <i :class="getLogIcon(log.ColumnName)"></i>
                                </div>
                                <div>
                                    <p class="font-bold text-slate-800">
                                        {{ displayColumnName(log.ColumnName) }}
                                    </p>
                                    <p class="text-sm text-slate-500">
                                        {{ log.EmployeeName }} được thay đổi bởi {{ log.ChangedByName }}
                                    </p>
                                </div>
                            </div>

                            <span
                                class="shrink-0 rounded-full px-3 py-1 text-xs font-bold"
                                :class="log.IsRolledBack ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'"
                            >
                                {{ log.IsRolledBack ? 'Đã rollback' : 'Đang áp dụng' }}
                            </span>
                        </div>

                        <div class="mt-3 flex items-center justify-between text-xs text-slate-400">
                            <span>
                                <i class="fa-regular fa-calendar mr-1"></i>
                                {{ formatDate(log.ChangedAt) }}
                            </span>
                            <span class="font-semibold">
                                {{ log.ActionType }}
                            </span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useEmployeeStore } from '../stores/employee';
import { useDepartmentStore } from '../stores/department';
import { useRouter } from 'vue-router';
const router = useRouter();
const employeeStore = useEmployeeStore();
const departmentStore = useDepartmentStore();

interface IDashboardSummary {
    TotalEmployees: number;
    ActiveEmployees: number;
    InactiveEmployees: number;
    TotalDepartments: number;
}

interface IDashboardCount {
    DepartmentID: number;
    DepartmentName: string;
    TotalEmployees: number;
}

interface IRecentEmployee {
    EmployeeID: number;
    FullName: string;
    AvatarURL: string | null;
    CreatedAt: string;
    Status: string;
    DepartmentName: string;
    RoleName: string;
    Email: string;
}

interface IRoleStats {
    RoleID: number;
    RoleName: string;
    TotalEmployees: number;
}

interface IRecentLog {
    LogID: number;
    EmployeeID: number;
    EmployeeName: string;
    ColumnName: string;
    ActionType: string;
    ChangedAt: string;
    IsRolledBack: boolean;
    ChangedByName: string;
}

const loading = ref(false);

const DashboardStats = ref<IDashboardSummary>({
    TotalEmployees: 0,
    ActiveEmployees: 0,
    InactiveEmployees: 0,
    TotalDepartments: 0
});

const recentEmployees = ref<IRecentEmployee[]>([]);
const departmentStats = ref<IDashboardCount[]>([]);
const roleStats = ref<IRoleStats[]>([]);
const recentLogs = ref<IRecentLog[]>([]);

onMounted(() => {
    fetchData();
});

const fetchData = async () => {
    try {
        loading.value = true;

        const [
            summary,
            departments,
            employees,
            roles,
            logs
        ] = await Promise.all([
            employeeStore.getHRManagerDashboardSummaryStore(),
            departmentStore.getEmployeeCountByDepartmentStore(),
            employeeStore.getHRManagerEmployeeRecentStore(),
            employeeStore.getEmployeeCountByRoleStore(),
            employeeStore.getRecentEmployeeLogsStore()
        ]);

        DashboardStats.value = summary || {
            TotalEmployees: 0,
            ActiveEmployees: 0,
            InactiveEmployees: 0,
            TotalDepartments: 0
        };

        departmentStats.value = departments || [];
        recentEmployees.value = employees || [];
        roleStats.value = roles || [];
        recentLogs.value = logs || [];
    } catch (error) {
        console.error('fetch dashboard data error:', error);
    } finally {
        loading.value = false;
    }
};

const totalDepartmentEmployees = computed(() => {
    return departmentStats.value.reduce((total, item) => {
        return total + Number(item.TotalEmployees || 0);
    }, 0);
});

const totalRoleEmployees = computed(() => {
    return roleStats.value.reduce((total, item) => {
        return total + Number(item.TotalEmployees || 0);
    }, 0);
});

const summaryCards = computed(() => [
    {
        title: 'Tổng nhân viên',
        value: DashboardStats.value.TotalEmployees,
        icon: 'fa-solid fa-users',
        badge: 'Nhân sự',
        valueClass: 'text-slate-900',
        iconClass: 'bg-blue-50 text-blue-700',
        badgeClass: 'bg-blue-50 text-blue-700'
    },
    {
        title: 'Đang hoạt động',
        value: DashboardStats.value.ActiveEmployees,
        icon: 'fa-solid fa-user-check',
        badge: 'Active',
        valueClass: 'text-emerald-600',
        iconClass: 'bg-emerald-50 text-emerald-700',
        badgeClass: 'bg-emerald-50 text-emerald-700'
    },
    {
        title: 'Tạm khóa',
        value: DashboardStats.value.InactiveEmployees,
        icon: 'fa-solid fa-user-lock',
        badge: 'Inactive',
        valueClass: 'text-rose-600',
        iconClass: 'bg-rose-50 text-rose-700',
        badgeClass: 'bg-rose-50 text-rose-700'
    },
    {
        title: 'Tổng phòng ban',
        value: DashboardStats.value.TotalDepartments,
        icon: 'fa-solid fa-building',
        badge: 'Phòng ban',
        valueClass: 'text-slate-900',
        iconClass: 'bg-violet-50 text-violet-700',
        badgeClass: 'bg-violet-50 text-violet-700'
    }
]);

const currentDate = computed(() => {
    return new Date().toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
});

const getPercent = (value: number, total: number) => {
    if (!total || total <= 0) {
        return 0;
    }

    return Math.round((Number(value || 0) / total) * 100);
};

const getInitial = (fullName: string) => {
    if (!fullName) {
        return '?';
    }

    const words = fullName.trim().split(' ');
    return words[words.length - 1].charAt(0).toUpperCase();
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
        year: 'numeric'
    });
};

const displayRole = (roleName: string) => {
    const roles: Record<string, string> = {
        HR_MANAGER: 'Trưởng phòng nhân sự',
        HR_STAFF: 'Nhân viên nhân sự',
        ACCOUNTANT: 'Nhân viên kế toán',
        DEPARTMENT_MANAGER: 'Trưởng phòng ban',
        EMPLOYEE: 'Nhân viên'
    };

    return roles[roleName] || 'Vai trò hệ thống';
};

const getRoleIcon = (roleName: string) => {
    const icons: Record<string, string> = {
        HR_MANAGER: 'fa-solid fa-user-tie',
        HR_STAFF: 'fa-solid fa-user-gear',
        ACCOUNTANT: 'fa-solid fa-calculator',
        DEPARTMENT_MANAGER: 'fa-solid fa-people-roof',
        EMPLOYEE: 'fa-solid fa-user'
    };

    return icons[roleName] || 'fa-solid fa-user';
};

const getRoleIconColor = (roleName: string) => {
    const colors: Record<string, string> = {
        HR_MANAGER: 'text-indigo-700',
        HR_STAFF: 'text-blue-700',
        ACCOUNTANT: 'text-emerald-700',
        DEPARTMENT_MANAGER: 'text-amber-700',
        EMPLOYEE: 'text-slate-700'
    };

    return colors[roleName] || 'text-slate-700';
};

const displayColumnName = (columnName: string) => {
    const columns: Record<string, string> = {
        Salary: 'Lương',
        TaxCode: 'Mã số thuế',
        RoleID: 'Vai trò',
        DepartmentID: 'Phòng ban',
        Status: 'Trạng thái'
    };

    return columns[columnName] || columnName;
};

const getLogIcon = (columnName: string) => {
    const icons: Record<string, string> = {
        Salary: 'fa-solid fa-money-bill-wave',
        TaxCode: 'fa-solid fa-file-invoice',
        RoleID: 'fa-solid fa-user-shield',
        DepartmentID: 'fa-solid fa-building',
        Status: 'fa-solid fa-toggle-on'
    };

    return icons[columnName] || 'fa-solid fa-clock-rotate-left';
};
</script>