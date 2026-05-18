<script setup lang="ts">
import { ref, watch } from 'vue';
import type { IEmployeeDetail } from '../interfaces/employee'; 
import { useEmployeeStore } from '../stores/employee';

const props = defineProps<{ EmployeeID: number | null }>();
const useEmployee = useEmployeeStore();
const show = ref<boolean>(false);
const emit = defineEmits(['close']);
const employee = ref<IEmployeeDetail | null>(null);
const loading = ref(false);

const fetchEmployeeDetail = async (id: number) => {

  loading.value = true;
  show.value = true; 
    employee.value = await useEmployee.getEmployeeForHRByIdStore(id);
  loading.value = false;
};

const handleClose = () => {
  show.value = false;
  emit('close');
};

function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('vi-VN');
}

function formatCurrency(amountStr: string): string {
  if (!amountStr) return '—';
  const amount = parseFloat(amountStr);
  if (isNaN(amount)) return amountStr;
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

watch(() => props.EmployeeID, (newId) => {
  if (newId) fetchEmployeeDetail(newId);
  else show.value = false;
}, { immediate: true });
</script>

<template>
  <div v-if="show" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
    <div class="bg-white w-full max-w-[480px] rounded-3xl shadow-2xl p-6 relative animate-in zoom-in-95 duration-300">
      
      <button @click="handleClose" class="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition">
        <i class="fas fa-times text-gray-400"></i>
      </button>

      <template v-if="employee">
        <div class="flex items-center gap-4 pt-2 mb-6">
          <div class="w-20 h-20 rounded-full bg-blue-50 border-2 border-blue-100 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
             <img v-if="employee.AvatarUrl" :src="employee.AvatarUrl" class="w-full h-full object-cover" />
             <i v-else class="fas fa-user text-3xl text-blue-300"></i>
          </div>
          <div>
            <h2 class="text-xl font-bold text-gray-900">{{ employee.FullName }}</h2>
            <span class="inline-block px-3 py-1 mt-1 text-[11px] font-semibold text-blue-700 bg-blue-50 rounded-lg">
              {{ employee.RoleName }}
            </span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 mb-4">
          <div class="bg-blue-50 p-4 rounded-xl border border-blue-100">
            <p class="text-[10px] text-blue-500 uppercase tracking-wider font-bold mb-1">Mã NV</p>
            <p class="font-bold text-gray-800 flex items-center gap-2">
              <i class="fas fa-id-card text-blue-400"></i> #{{ employee.EmployeeID }}
            </p>
          </div>
          <div class="bg-green-50 p-4 rounded-xl border border-green-100">
            <p class="text-[10px] text-green-600 uppercase tracking-wider font-bold mb-1">Trạng thái</p>
            <p class="font-bold text-green-700 flex items-center gap-2">
              <i class="fas fa-check-circle text-green-500"></i> 
              {{ employee.Status === 'Active' ? 'Đang làm việc' : 'Đã nghỉ việc' }}
            </p>
          </div>
        </div>

        <div class="bg-blue-50/50 rounded-xl border border-blue-100 divide-y divide-blue-100 max-h-[350px] overflow-y-auto custom-scrollbar">
          <div class="flex justify-between items-center p-3.5">
            <span class="text-sm text-gray-600 flex items-center gap-3"><i class="fas fa-building text-blue-400 w-4"></i> Phòng ban</span>
            <span class="text-sm font-semibold text-gray-800">{{ employee.DepartmentName }}</span>
          </div>
          <div class="flex justify-between items-center p-3.5">
            <span class="text-sm text-gray-600 flex items-center gap-3"><i class="fas fa-phone text-blue-400 w-4"></i> Điện thoại</span>
            <span class="text-sm font-semibold text-gray-800">{{ employee.Phone }}</span>
          </div>
          <div class="flex justify-between items-center p-3.5">
            <span class="text-sm text-gray-600 flex items-center gap-3"><i class="fas fa-envelope text-blue-400 w-4"></i> Email</span>
            <span class="text-sm font-semibold text-gray-800">{{ employee.Email }}</span>
          </div>
          
          <div class="flex justify-between items-center p-3.5 bg-amber-50/40">
            <span class="text-sm text-gray-600 flex items-center gap-3"><i class="fas fa-money-bill-wave text-amber-500 w-4"></i> Mức lương</span>
            <span class="text-sm font-bold text-amber-700">{{ formatCurrency(employee.Salary) }}</span>
          </div>
          <div class="flex justify-between items-center p-3.5 bg-amber-50/40">
            <span class="text-sm text-gray-600 flex items-center gap-3"><i class="fas fa-file-invoice text-amber-500 w-4"></i> Mã số thuế</span>
            <span class="text-sm font-semibold text-gray-800">{{ employee.TaxCode || '—' }}</span>
          </div>

          <div class="flex justify-between items-center p-3.5">
            <span class="text-sm text-gray-600 flex items-center gap-3"><i class="fas fa-birthday-cake text-blue-400 w-4"></i> Ngày sinh</span>
            <span class="text-sm font-semibold text-gray-800">{{ formatDate(employee.BirthDate) }}</span>
          </div>
          <div class="flex justify-between items-center p-3.5">
            <span class="text-sm text-gray-600 flex items-center gap-3"><i class="fas fa-calendar-plus text-blue-400 w-4"></i> Ngày gia nhập</span>
            <span class="text-sm font-semibold text-gray-800">{{ formatDate(employee.CreatedAt) }}</span>
          </div>
          <div v-if="employee.UpdatedAt" class="flex justify-between items-center p-3.5">
            <span class="text-sm text-gray-600 flex items-center gap-3"><i class="fas fa-user-edit text-blue-400 w-4"></i> Cập nhật cuối</span>
            <span class="text-sm font-semibold text-gray-800">{{ formatDate(employee.UpdatedAt) }}</span>
          </div>
        </div>

        <button @click="handleClose" class="w-full mt-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition active:scale-95 shadow-md shadow-blue-200">
          Đóng bảng
        </button>
      </template>

      <!-- Loading State -->
      <div v-else class="py-20 text-center text-gray-400">
        <i class="fas fa-spinner fa-spin text-2xl text-blue-500"></i>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* CSS bổ sung phòng trường hợp nội dung quá dài gây tràn màn hình, tạo cuộn mượt */
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 4px;
}
</style>