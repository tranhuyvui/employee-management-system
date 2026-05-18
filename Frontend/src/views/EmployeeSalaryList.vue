<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import type { IEmployeeSalary } from '../interfaces/employee';
import { useEmployeeStore } from '../stores/employee';
import { useDepartmentStore } from '../stores/department';
import Loading from '../components/Loading.vue';

const employeeStore = useEmployeeStore();
const departmentStore = useDepartmentStore();

const loading = ref(false);
const employees = ref<IEmployeeSalary[]>([]);

const searchQuery = ref('');
const selectedDepartmentID = ref<number | null>(null);
const isDepartmentListOpen = ref(false);

onMounted(() => {
  fetchData();
});

const fetchData = async () => {
  loading.value = true;

  try {
    employees.value = await employeeStore.getAllEmployeePayrollStore();
    await departmentStore.getDepartmentsStore();
  } finally {
    loading.value = false;
  }
};

const selectedDepartmentName = computed(() => {
  if (selectedDepartmentID.value === null) {
    return 'Tất cả phòng ban';
  }

  const department = departmentStore.listDepartments.find(
    dep => dep.DepartmentID === selectedDepartmentID.value
  );

  return department?.DepartmentName || 'Tất cả phòng ban';
});

const selectDepartment = (departmentID: number | null) => {
  selectedDepartmentID.value = departmentID;
  isDepartmentListOpen.value = false;
};

const filteredEmployees = computed(() => {
  const query = searchQuery.value.toLowerCase().trim();

  return employees.value.filter(emp => {
    const employeeCode = `nv00${emp.EmployeeID}`.toLowerCase();
    const taxCode = emp.TaxCode?.toLowerCase() || '';

    const matchSearch =
      employeeCode.includes(query) ||
      taxCode.includes(query);

    const matchDepartment =
      selectedDepartmentID.value === null ||
      Number(emp.DepartmentID) === selectedDepartmentID.value;

    return matchSearch && matchDepartment;
  });
});
</script>

<template>
  <Loading v-if="loading" />

  <div class="employee-salary-container p-2 space-y-6">
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
      <div class="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-[#eef2ff] flex items-center justify-center">
            <i class="fa-solid fa-money-check-dollar text-[#1a237e] text-lg"></i>
          </div>

          <div>
            <h3 class="text-gray-800 font-black text-lg leading-tight">
              Bảng lương nhân viên
            </h3>
            <p class="text-gray-400 text-xs mt-1">
              Kế toán xem lương và mã số thuế nhân viên
            </p>
          </div>
        </div>

        <div class="flex flex-col md:flex-row md:items-center gap-3 w-full xl:w-auto">
          <div class="relative w-full md:w-72">
            <span class="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
              <i class="fa-solid fa-magnifying-glass text-xs"></i>
            </span>

            <input
              v-model="searchQuery"
              type="text"
              placeholder="Tìm NV001 hoặc mã thuế..."
              class="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-xl text-sm border border-gray-200 focus:bg-white focus:ring-2 focus:ring-[#1a237e]/20 focus:border-[#1a237e] outline-none transition-all text-gray-700"
            />
          </div>

          <div class="relative w-full md:w-64">
            <div
              @click="isDepartmentListOpen = !isDepartmentListOpen"
              class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl cursor-pointer flex items-center justify-between hover:bg-white hover:border-[#1a237e]/40 transition-all"
            >
              <div class="flex items-center gap-2 min-w-0">
                <i class="fa-solid fa-building text-[#1a237e] text-xs"></i>
                <span class="text-sm font-bold text-gray-700 truncate">
                  {{ selectedDepartmentName }}
                </span>
              </div>

              <i
                :class="[
                  'fa-solid fa-chevron-down text-xs text-gray-400 transition-transform',
                  isDepartmentListOpen ? 'rotate-180' : ''
                ]"
              ></i>
            </div>

            <div
              v-if="isDepartmentListOpen"
              class="absolute z-30 mt-2 w-full bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden"
            >
              <div class="max-h-64 overflow-y-auto py-2">
                <div
                  @click="selectDepartment(null)"
                  :class="[
                    'px-4 py-3 text-sm cursor-pointer flex items-center justify-between transition-all',
                    selectedDepartmentID === null
                      ? 'bg-[#eef2ff] text-[#1a237e] font-black'
                      : 'text-gray-700 hover:bg-gray-50 font-semibold'
                  ]"
                >
                  <span>Tất cả phòng ban</span>
                  <i
                    v-if="selectedDepartmentID === null"
                    class="fa-solid fa-check text-xs"
                  ></i>
                </div>

                <div
                  v-for="department in departmentStore.listDepartments"
                  :key="department.DepartmentID"
                  @click="selectDepartment(department.DepartmentID)"
                  :class="[
                    'px-4 py-3 text-sm cursor-pointer flex items-center justify-between transition-all',
                    selectedDepartmentID === department.DepartmentID
                      ? 'bg-[#eef2ff] text-[#1a237e] font-black'
                      : 'text-gray-700 hover:bg-gray-50 font-semibold'
                  ]"
                >
                  <span class="truncate">
                    {{ department.DepartmentName }}
                  </span>

                  <i
                    v-if="selectedDepartmentID === department.DepartmentID"
                    class="fa-solid fa-check text-xs"
                  ></i>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-[#1a237e] text-white px-5 py-2.5 rounded-xl shadow-sm flex items-center justify-between md:justify-center gap-3 min-w-32">
            <div>
              <p class="text-[10px] uppercase font-bold text-white/60 leading-none">
                Tổng
              </p>
              <p class="text-lg font-black leading-none mt-1">
                {{ filteredEmployees.length }}
              </p>
            </div>

            <i class="fa-solid fa-users text-white/80"></i>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="filteredEmployees.length > 0"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
    >
      <div
        v-for="emp in filteredEmployees"
        :key="emp.EmployeeID"
        class="employee-card bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:border-[#1a237e]/20 transition-all duration-300"
      >
        <div class="bg-gradient-to-r from-[#1a237e] to-[#5c6bc0] px-5 py-4 text-white">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-[10px] uppercase tracking-widest text-white/60 font-bold">
                Mã nhân viên
              </p>
              <h4 class="text-base font-black tracking-wide mt-1">
                NV00{{ emp.EmployeeID }}
              </h4>
            </div>

            <div class="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <i class="fa-solid fa-user text-sm"></i>
            </div>
          </div>
        </div>

        <div class="p-5 bg-[#f8f9fa] space-y-4">
          <div class="bg-white rounded-xl border border-gray-100 p-4">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                  <i class="fa-solid fa-sack-dollar text-green-500 text-xs"></i>
                </div>

                <div>
                  <p class="text-[10px] uppercase text-gray-400 font-black leading-none">
                    Lương
                  </p>
                  <p class="text-sm font-black text-gray-800 mt-1 break-all">
                    {{ emp.Salary }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Tax code -->
          <div class="bg-white rounded-xl border border-gray-100 p-4">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <i class="fa-solid fa-file-invoice-dollar text-blue-500 text-xs"></i>
              </div>

              <div class="min-w-0">
                <p class="text-[10px] uppercase text-gray-400 font-black leading-none">
                  Mã số thuế
                </p>
                <p class="text-sm font-black text-gray-800 mt-1 break-all">
                  {{ emp.TaxCode }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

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
        Thử đổi từ khóa tìm kiếm hoặc phòng ban khác
      </p>
    </div>
  </div>
</template>

<style scoped>
.employee-salary-container :not(i) {
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.employee-card:hover {
  transform: translateY(-5px);
}
</style>