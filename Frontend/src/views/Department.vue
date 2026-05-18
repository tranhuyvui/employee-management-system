<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import EmployeeDetail from '../components/EmployeeBasicInfo.vue';
import { useEmployeeStore } from '../stores/employee';
import type { IEmployeeBasicInfo } from '../interfaces/employee';
import Loading from '../components/Loading.vue';

const useEmployee = useEmployeeStore();

const showDetail = ref<boolean>(false);
const EmployeeIdCurrent = ref<number | null>(null);

const searchQuery = ref<string>('');
const employees = ref<IEmployeeBasicInfo[]>([]);
const loading = ref<boolean>(true);

const currentPage = ref<number>(1);
const pageSize = ref<number>(8);

const fetchData = async () => {
  try {
    loading.value = true;
    await useEmployee.getColleaguesStore();
    employees.value = useEmployee.listColleagues;
  } finally {
    loading.value = false;
  }
};

onMounted(fetchData);

function formatDate(dateStr: string): string {
  if (!dateStr) return 'Chưa có';

  const date = new Date(dateStr);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}

function getInitials(fullName: string): string {
  if (!fullName) return '?';

  const parts = fullName.trim().split(' ');
  const lastName = parts[parts.length - 1];

  return lastName ? lastName.charAt(0).toUpperCase() : '?';
}

const filteredEmployees = computed(() => {
  const query = searchQuery.value.toLowerCase().trim();

  if (!query) return employees.value;

  return employees.value.filter(emp => {
    return (
      emp.FullName?.toLowerCase().includes(query) ||
      emp.Email?.toLowerCase().includes(query) ||
      emp.EmployeeID?.toString().includes(query)
    );
  });
});

const totalPages = computed(() => {
  return Math.ceil(filteredEmployees.value.length / pageSize.value) || 1;
});

const paginatedEmployees = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;

  return filteredEmployees.value.slice(start, end);
});

watch(searchQuery, () => {
  currentPage.value = 1;
});

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
  }
};

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
  }
};

const goToPage = (page: number) => {
  currentPage.value = page;
};

const handleDetail = (empId: number) => {
  showDetail.value = true;
  EmployeeIdCurrent.value = empId;
};
</script>

<template>
  <EmployeeDetail
    v-if="showDetail"
    :EmployeeID="EmployeeIdCurrent"
    @close="showDetail = false"
  />

  <Loading v-if="loading" />

  <div v-else class="min-h-screen bg-slate-50 p-4 md:p-6">
    <div class="max-w-7xl mx-auto space-y-6">

      <!-- Header -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-semibold mb-3">
              <i class="fas fa-users"></i>
              <span>Danh sách nhân sự</span>
            </div>

            <h1 class="text-2xl font-bold text-slate-800">
              Nhân viên trong phòng ban
            </h1>

            <p class="text-sm text-slate-500 mt-1">
              Quản lý và xem thông tin cơ bản của các nhân viên cùng bộ phận.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 sm:items-center">
            <div class="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 min-w-[150px]">
              <p class="text-xs text-slate-400">Tổng nhân viên</p>
              <p class="text-xl font-bold text-slate-800">
                {{ filteredEmployees.length }}
              </p>
            </div>

            <div class="relative w-full sm:w-80">
              <i class="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>

              <input
                v-model="searchQuery"
                type="text"
                placeholder="Tìm theo tên, email hoặc mã..."
                class="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 outline-none focus:bg-white focus:border-blue-700 focus:ring-4 focus:ring-blue-100 transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      <div v-if="paginatedEmployees.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          v-for="emp in paginatedEmployees"
          :key="emp.EmployeeID"
          class="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
        >
          <div class="relative px-5 pt-5 pb-4 bg-gradient-to-br from-[#1a237e] to-blue-700">

            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center overflow-hidden shadow-md shrink-0">
                <img
                  v-if="emp.AvatarUrl"
                  :src="emp.AvatarUrl"
                  alt="Employee Avatar"
                  class="w-full h-full object-cover"
                />

                <span
                  v-else
                  class="text-xl font-bold text-white select-none"
                >
                  {{ getInitials(emp.FullName) }}
                </span>
              </div>

              <div class="min-w-0 pr-8">
                <h3
                  class="text-white font-bold text-base truncate"
                  :title="emp.FullName"
                >
                  {{ emp.FullName }}
                </h3>

                <p
                  class="text-blue-100 text-xs truncate mt-1"
                  :title="emp.Email"
                >
                  {{ emp.Email }}
                </p>
              </div>
            </div>
          </div>

          <!-- Card Body -->
          <div class="p-5 space-y-4">
            <div class="space-y-3">
              <div class="flex items-center gap-3 text-sm text-slate-600">
                <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center shrink-0">
                  <i class="fas fa-envelope text-xs"></i>
                </div>

                <div class="min-w-0">
                  <p class="text-[11px] text-slate-400">Email</p>
                  <p class="truncate font-medium" :title="emp.Email">
                    {{ emp.Email }}
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-3 text-sm text-slate-600">
                <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center shrink-0">
                  <i class="fas fa-phone text-xs"></i>
                </div>

                <div>
                  <p class="text-[11px] text-slate-400">Số điện thoại</p>
                  <p class="font-medium">
                    {{ emp.Phone || 'Chưa có' }}
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-3 text-sm text-slate-600">
                <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center shrink-0">
                  <i class="fas fa-calendar-alt text-xs"></i>
                </div>

                <div>
                  <p class="text-[11px] text-slate-400">Ngày sinh</p>
                  <p class="font-medium">
                    {{ formatDate(emp.BirthDate) }}
                  </p>
                </div>
              </div>
            </div>

            <button
              @click="handleDetail(emp.EmployeeID)"
              class="w-full mt-2 py-2.5 rounded-xl bg-[#1a237e] text-white text-sm font-semibold hover:bg-blue-900 active:scale-[0.98] transition-all shadow-sm"
            >
              Xem chi tiết
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-else
        class="bg-white rounded-2xl border border-slate-200 shadow-sm py-20 flex flex-col items-center justify-center text-center"
      >
        <div class="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
          <i class="fas fa-user-slash text-2xl text-slate-400"></i>
        </div>

        <h3 class="text-base font-bold text-slate-700">
          Không tìm thấy nhân viên
        </h3>

        <p class="text-sm text-slate-400 mt-1">
          Thử nhập tên, email hoặc mã nhân viên khác.
        </p>
      </div>

      <!-- Pagination -->
      <div
        v-if="filteredEmployees.length > pageSize"
        class="flex items-center justify-center gap-2 pt-2"
      >
        <button
          @click="prevPage"
          :disabled="currentPage === 1"
          class="w-10 h-10 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <i class="fas fa-chevron-left text-xs"></i>
        </button>

        <button
          v-for="page in totalPages"
          :key="page"
          @click="goToPage(page)"
          class="w-10 h-10 rounded-xl text-sm font-bold transition-all"
          :class="currentPage === page
            ? 'bg-[#1a237e] text-white shadow-md'
            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'"
        >
          {{ page }}
        </button>

        <button
          @click="nextPage"
          :disabled="currentPage === totalPages"
          class="w-10 h-10 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <i class="fas fa-chevron-right text-xs"></i>
        </button>
      </div>
    </div>
  </div>
</template>