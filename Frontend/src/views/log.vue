<template>
    <Notify
        v-if="showNotify"
        :message="messageNotify"
        :isSuccess="isSuccessNotify"
        @close="showNotify = false"
    />
    <div class="min-h-full bg-[#f5f7fb] p-6">
        <div class="mx-auto max-w-7xl">
            <div class="mb-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div class="flex items-center gap-3">
                        <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1a237e] text-lg font-bold text-white">
                            L
                        </div>

                        <div>
                            <h1 class="text-2xl font-bold text-slate-900">
                                Nhật ký thay đổi nhân viên
                            </h1>
                            <p class="mt-1 text-sm text-slate-500">
                                Theo dõi lịch sử tạo, cập nhật và rollback thông tin nhân viên
                            </p>
                        </div>
                    </div>

                    <button
                        class="w-fit rounded-2xl bg-[#1a237e] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#151b63]"
                        @click="fetchLogs"
                    >
                        Làm mới
                    </button>
                </div>
            </div>

            <div class="mb-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <div class="flex flex-col gap-5">
                    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div class="flex w-fit rounded-2xl bg-slate-100 p-1">
                            <button
                                class="rounded-xl px-5 py-2 text-sm font-semibold transition"
                                :class="activeTab === 'ALL'
                                    ? 'bg-[#1a237e] text-white shadow-sm'
                                    : 'text-slate-600 hover:bg-white'"
                                @click="changeTab('ALL')"
                            >
                                Tất cả
                            </button>

                            <button
                                class="rounded-xl px-5 py-2 text-sm font-semibold transition"
                                :class="activeTab === 'ROLLED_BACK'
                                    ? 'bg-[#1a237e] text-white shadow-sm'
                                    : 'text-slate-600 hover:bg-white'"
                                @click="changeTab('ROLLED_BACK')"
                            >
                                Đã rollback
                            </button>
                        </div>

                        <button
                            class="w-fit rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                            @click="resetFilter"
                        >
                            Xóa bộ lọc
                        </button>
                    </div>

                    <div class="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.5fr]">
                        <div>
                            <label class="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">
                                Tìm kiếm
                            </label>

                            <input
                                v-model="searchText"
                                class="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1a237e] focus:bg-white focus:ring-4 focus:ring-blue-100"
                                placeholder="Tên nhân viên, người sửa, ID, cột sửa..."
                            >
                        </div>

                        <div>
                            <label class="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">
                                Hành động
                            </label>

                            <div class="flex flex-wrap gap-2">
                                <button
                                    v-for="action in actionOptions"
                                    :key="action.value"
                                    class="rounded-2xl px-4 py-2 text-sm font-semibold transition"
                                    :class="actionFilter === action.value
                                        ? action.activeClass
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
                                    @click="actionFilter = action.value"
                                >
                                    {{ action.label }}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <div
                    v-if="isLoading"
                    class="flex min-h-[360px] items-center justify-center"
                >
                    <div class="text-center">
                        <div class="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#1a237e]"></div>
                        <p class="text-sm font-medium text-slate-500">
                            Đang tải dữ liệu...
                        </p>
                    </div>
                </div>

                <div
                    v-else-if="filteredLogs.length === 0"
                    class="flex min-h-[360px] items-center justify-center p-10"
                >
                    <div class="text-center">
                        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-100 text-2xl">
                            📄
                        </div>
                        <h3 class="text-lg font-bold text-slate-900">
                            Không có log phù hợp
                        </h3>
                        <p class="mt-1 text-sm text-slate-500">
                            Thử đổi bộ lọc hoặc bấm làm mới dữ liệu
                        </p>
                    </div>
                </div>

                <div
                    v-else
                    class="grid grid-cols-1 gap-4 xl:grid-cols-2"
                >
                    <div
                        v-for="log in filteredLogs"
                        :key="log.LogID"
                        class="group rounded-3xl border border-slate-200 bg-slate-50 p-5 transition hover:border-[#1a237e]/30 hover:bg-white hover:shadow-lg"
                        :class="log.IsRolledBack ? 'border-amber-200 bg-amber-50/50' : ''"
                    >
                        <div class="mb-4 flex items-start justify-between gap-4">
                            <div class="flex items-center gap-3">
                                <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1a237e] text-sm font-bold text-white">
                                    {{ getInitial(log.EmployeeName) }}
                                </div>

                                <div>
                                    <div class="font-bold text-slate-900">
                                        {{ log.EmployeeName || 'Không rõ' }}
                                    </div>
                                    <div class="mt-1 text-xs text-slate-500">
                                        Employee ID: {{ log.RecordID }}
                                    </div>
                                </div>
                            </div>

                            <div class="flex flex-col items-end gap-2">
                                <span
                                    class="shrink-0 rounded-full px-3 py-1 text-xs font-bold"
                                    :class="getActionClass(log.ActionType)"
                                >
                                    {{ log.ActionType }}
                                </span>

                                <span
                                    v-if="log.IsRolledBack"
                                    class="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700"
                                >
                                    Đã rollback
                                </span>
                            </div>
                        </div>

                        <div class="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div class="rounded-2xl bg-white p-3 ring-1 ring-slate-200">
                                <p class="text-xs font-bold uppercase text-slate-400">
                                    Thời gian
                                </p>
                                <p class="mt-1 text-sm font-semibold text-slate-800">
                                    {{ formatDateOnly(log.ChangedAt) }} - {{ formatTimeOnly(log.ChangedAt) }}
                                </p>
                            </div>

                            <div class="rounded-2xl bg-white p-3 ring-1 ring-slate-200">
                                <p class="text-xs font-bold uppercase text-slate-400">
                                    Cột thay đổi
                                </p>
                                <p class="mt-1 text-sm font-semibold text-slate-800">
                                    {{ log.ColumnName || 'Employee' }}
                                </p>
                            </div>
                        </div>

                        <div class="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div class="rounded-2xl bg-red-50 p-4 ring-1 ring-red-100">
                                <p class="text-xs font-bold uppercase text-red-500">
                                    Giá trị cũ
                                </p>
                                <p class="mt-2 break-words text-sm font-semibold text-red-700">
                                    {{ displayValue(log, 'old') }}
                                </p>
                            </div>

                            <div class="rounded-2xl bg-green-50 p-4 ring-1 ring-green-100">
                                <p class="text-xs font-bold uppercase text-green-500">
                                    Giá trị mới
                                </p>
                                <p class="mt-2 break-words text-sm font-semibold text-green-700">
                                    {{ displayValue(log, 'new') }}
                                </p>
                            </div>
                        </div>

                        <div
                            v-if="log.IsRolledBack"
                            class="mb-4 rounded-2xl bg-amber-100/70 p-4 text-sm ring-1 ring-amber-200"
                        >
                            <p class="font-bold text-amber-800">
                                Log này đã được rollback
                            </p>
                            <p class="mt-1 text-amber-700">
                                Bởi: {{ log.RolledBackByName || 'Không rõ' }}
                            </p>
                            <p
                                v-if="log.RolledBackAt"
                                class="mt-1 text-amber-700"
                            >
                                Lúc: {{ formatDateOnly(log.RolledBackAt) }} - {{ formatTimeOnly(log.RolledBackAt) }}
                            </p>
                        </div>

                        <div class="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p class="text-xs font-bold uppercase text-slate-400">
                                    Người sửa
                                </p>
                                <p class="mt-1 text-sm font-bold text-slate-800">
                                    {{ log.ChangedByName || 'Không rõ' }}
                                </p>
                                <p class="text-xs text-slate-500">
                                    ID: {{ log.ChangedBy }}
                                </p>
                            </div>

                            <button
                                class="rounded-2xl border border-red-200 bg-white px-4 py-2 text-sm font-bold text-red-600 shadow-sm transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                :disabled="log.IsRolledBack || isRollingBack === log.LogID"
                                @click="openRollbackModal(log)"
                            >
                                {{ getRollbackButtonText(log) }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div
            v-if="selectedLog"
            class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm"
        >
            <div class="w-full max-w-lg overflow-hidden rounded-[28px] bg-white shadow-2xl">
                <div class="border-b border-slate-100 p-6">
                    <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-red-100 text-2xl">
                        ⚠️
                    </div>

                    <h2 class="text-xl font-bold text-slate-900">
                        Xác nhận rollback
                    </h2>

                    <p class="mt-2 text-sm leading-6 text-slate-500">
                        Hành động này sẽ khôi phục dữ liệu theo log đã chọn.
                        Nếu log là INSERT, nhân viên sẽ được chuyển sang Inactive.
                        Nếu log là UPDATE, hệ thống sẽ cập nhật lại giá trị cũ.
                    </p>
                </div>

                <div class="p-6">
                    <div class="space-y-3 rounded-3xl bg-slate-50 p-4 text-sm">
                        <div class="flex justify-between gap-4">
                            <span class="text-slate-500">Nhân viên</span>
                            <span class="text-right font-bold text-slate-900">
                                {{ selectedLog.EmployeeName || selectedLog.RecordID }}
                            </span>
                        </div>

                        <div class="flex justify-between gap-4">
                            <span class="text-slate-500">Hành động</span>
                            <span
                                class="rounded-full px-3 py-1 text-xs font-bold"
                                :class="getActionClass(selectedLog.ActionType)"
                            >
                                {{ selectedLog.ActionType }}
                            </span>
                        </div>

                        <div class="flex justify-between gap-4">
                            <span class="text-slate-500">Cột thay đổi</span>
                            <span class="font-bold text-slate-900">
                                {{ selectedLog.ColumnName || 'Employee' }}
                            </span>
                        </div>

                        <div class="flex justify-between gap-4">
                            <span class="text-slate-500">Người sửa</span>
                            <span class="text-right font-bold text-slate-900">
                                {{ selectedLog.ChangedByName || 'Không rõ' }}
                            </span>
                        </div>
                    </div>

                    <div class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div class="rounded-3xl bg-red-50 p-4">
                            <p class="text-xs font-bold uppercase text-red-500">
                                Giá trị cũ
                            </p>
                            <p class="mt-2 break-words text-sm font-semibold text-red-700">
                                {{ displayValue(selectedLog, 'old') }}
                            </p>
                        </div>

                        <div class="rounded-3xl bg-green-50 p-4">
                            <p class="text-xs font-bold uppercase text-green-500">
                                Giá trị mới
                            </p>
                            <p class="mt-2 break-words text-sm font-semibold text-green-700">
                                {{ displayValue(selectedLog, 'new') }}
                            </p>
                        </div>
                    </div>

                    <div class="mt-6 flex justify-end gap-3">
                        <button
                            class="rounded-2xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
                            @click="selectedLog = null"
                        >
                            Hủy
                        </button>

                        <button
                            class="rounded-2xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-200 transition hover:bg-red-700"
                            @click="rollbackLog"
                        >
                            Xác nhận rollback
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useEmployeeStore } from '../stores/employee';
import Notify from '../components/Notify.vue';

type LogScope = 'ALL' | 'ROLLED_BACK';
type ActionFilter = 'ALL' | 'INSERT' | 'UPDATE' | 'DELETE';

interface EmployeeLog {
    LogID: number;
    TableName: string;
    RecordID: number;
    EmployeeName: string | null;
    ActionType: 'INSERT' | 'UPDATE' | 'DELETE';
    ColumnName: string | null;
    OldValue: string | null;
    NewValue: string | null;
    OldValueBinary: any;
    NewValueBinary: any;
    ChangedBy: number;
    ChangedByName: string | null;
    ChangedAt: string;
    IsRolledBack: boolean;
    RolledBackAt: string | null;
    RolledBackBy: number | null;
    RolledBackByName: string | null;
}

const employeeStore = useEmployeeStore();
const logs = ref<EmployeeLog[]>([]);
const activeTab = ref<LogScope>('ALL');
const actionFilter = ref<ActionFilter>('ALL');
const searchText = ref('');
const isLoading = ref(false);
const selectedLog = ref<EmployeeLog | null>(null);
const isRollingBack = ref<number | null>(null);

const isSuccessNotify = ref(false);
const messageNotify = ref('');
const showNotify = ref(false)


const actionOptions: {
    label: string;
    value: ActionFilter;
    activeClass: string;
}[] = [
    {
        label: 'Tất cả',
        value: 'ALL',
        activeClass: 'bg-[#1a237e] text-white shadow-sm'
    },
    {
        label: 'INSERT',
        value: 'INSERT',
        activeClass: 'bg-green-600 text-white shadow-sm'
    },
    {
        label: 'UPDATE',
        value: 'UPDATE',
        activeClass: 'bg-blue-600 text-white shadow-sm'
    },
    {
        label: 'DELETE',
        value: 'DELETE',
        activeClass: 'bg-red-600 text-white shadow-sm'
    }
];

const baseLogs = computed(() => {
    if (activeTab.value === 'ALL') {
        return logs.value;
    }

    return logs.value.filter(log => log.IsRolledBack);
});

const filteredLogs = computed(() => {
    const keyword = searchText.value.trim().toLowerCase();

    return baseLogs.value.filter(log => {
        const matchesSearch =
            !keyword ||
            log.EmployeeName?.toLowerCase().includes(keyword) ||
            log.ChangedByName?.toLowerCase().includes(keyword) ||
            log.ColumnName?.toLowerCase().includes(keyword) ||
            String(log.RecordID).includes(keyword) ||
            String(log.ChangedBy).includes(keyword);

        const matchesAction =
            actionFilter.value === 'ALL' ||
            log.ActionType === actionFilter.value;

        return matchesSearch && matchesAction;
    });
});

const fetchLogs = async () => {
    isLoading.value = true;
    logs.value = await employeeStore.getEmployeeLogsStore();
    isLoading.value = false;
};

const changeTab = (tab: LogScope) => {
    activeTab.value = tab;
};

const resetFilter = () => {
    searchText.value = '';
    actionFilter.value = 'ALL';
    activeTab.value = 'ALL';
};

const openRollbackModal = (log: EmployeeLog) => {
    if (log.IsRolledBack) {
        return;
    }

    selectedLog.value = log;
};

const rollbackLog = async () => {
    if (!selectedLog.value) {
        return;
    }

    isRollingBack.value = selectedLog.value.LogID;
    await employeeStore.rollbackEmployeeLogStore(selectedLog.value.LogID);
    if(employeeStore.error) {
        showNotify.value = true;
        messageNotify.value = 'Rollback thất bại!';
        isSuccessNotify.value = false;
    } else {
        showNotify.value = true;
        messageNotify.value = 'Rollback thành công!';
        isSuccessNotify.value = true;
    }
    logs.value = await employeeStore.getEmployeeLogsStore();
    selectedLog.value = null;
    isRollingBack.value = null;
};

const formatDateOnly = (value: string | null) => {
    if (!value) {
        return '';
    }

    return new Date(value).toLocaleDateString('vi-VN');
};

const formatTimeOnly = (value: string | null) => {
    if (!value) {
        return '';
    }

    return new Date(value).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
    });
};

const displayValue = (log: EmployeeLog, type: 'old' | 'new') => {
    const value = type === 'old'
        ? log.OldValueBinary || log.OldValue
        : log.NewValueBinary || log.NewValue;
    if(log.ColumnName === 'Salary') {
        return formatSalary(value);
    }
    return value || '-';
};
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

const getInitial = (name: string | null) => {
    if (!name) {
        return '?';
    }

    const parts = name.trim().split(' ');
    return parts[parts.length - 1]?.charAt(0).toUpperCase() || '?';
};

const getActionClass = (actionType: string) => {
    if (actionType === 'INSERT') {
        return 'bg-green-100 text-green-700';
    }

    if (actionType === 'UPDATE') {
        return 'bg-blue-100 text-blue-700';
    }

    return 'bg-red-100 text-red-700';
};

const getRollbackButtonText = (log: EmployeeLog) => {
    if (log.IsRolledBack) {
        return 'Đã rollback';
    }

    if (isRollingBack.value === log.LogID) {
        return 'Đang xử lý...';
    }

    return 'Rollback';
};

onMounted(fetchLogs);
</script>