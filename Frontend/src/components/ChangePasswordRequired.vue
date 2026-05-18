<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import Loading from './Loading.vue'

const emit = defineEmits(['changed'])

const authStore = useAuthStore()

const newPassword = ref('')
const confirmPassword = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const isPasswordMatch = computed(() => {
    return newPassword.value === confirmPassword.value
})

const isValidPassword = computed(() => {
    return newPassword.value.length >= 6
})

const canSubmit = computed(() => {
    return (
        newPassword.value.trim() !== '' &&
        confirmPassword.value.trim() !== '' &&
        isPasswordMatch.value &&
        isValidPassword.value &&
        !isLoading.value
    )
})

const handleChangePassword = async () => {
    errorMessage.value = ''
    successMessage.value = ''

    if (!newPassword.value || !confirmPassword.value) {
        errorMessage.value = 'Vui lòng nhập đầy đủ mật khẩu'
        return
    }

    if (newPassword.value.length < 6) {
        errorMessage.value = 'Mật khẩu phải có ít nhất 6 ký tự'
        return
    }

    if (newPassword.value !== confirmPassword.value) {
        errorMessage.value = 'Mật khẩu xác nhận không khớp'
        return
    }

    isLoading.value = true

    await authStore.changeFirstPasswordStore(newPassword.value)

    if (authStore.error) {
        errorMessage.value = 'Đổi mật khẩu thất bại'
        return
    }
    localStorage.removeItem('requirePasswordChange')
    successMessage.value = 'Đổi mật khẩu thành công'
    emit('changed')
    isLoading.value = false
    
}
</script>

<template>
    <Loading v-if="isLoading" />    
    
    <Teleport to="body">
        <div class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 px-4">
            <div class="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
                <div class="px-8 pt-8 pb-6 text-center">
                    <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                        <span class="text-3xl">🔐</span>
                    </div>

                    <h2 class="text-2xl font-bold text-slate-800">
                        Đổi mật khẩu bắt buộc
                    </h2>

                    <p class="mt-2 text-sm text-slate-500">
                        Đây là lần đăng nhập đầu tiên. Bạn cần đổi mật khẩu trước khi vào hệ thống.
                    </p>
                </div>

                <form class="px-8 pb-8 space-y-5" @submit.prevent="handleChangePassword">
                    <div>
                        <label class="mb-2 block text-sm font-semibold text-slate-700">
                            Mật khẩu mới
                        </label>

                        <input
                            v-model="newPassword"
                            type="password"
                            placeholder="Nhập mật khẩu mới"
                            autocomplete="new-password"
                            class="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >

                        <p
                            v-if="newPassword && !isValidPassword"
                            class="mt-2 text-xs text-red-500"
                        >
                            Mật khẩu phải có ít nhất 6 ký tự
                        </p>
                    </div>

                    <div>
                        <label class="mb-2 block text-sm font-semibold text-slate-700">
                            Xác nhận mật khẩu
                        </label>

                        <input
                            v-model="confirmPassword"
                            type="password"
                            placeholder="Nhập lại mật khẩu mới"
                            autocomplete="new-password"
                            class="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >

                        <p
                            v-if="confirmPassword && !isPasswordMatch"
                            class="mt-2 text-xs text-red-500"
                        >
                            Mật khẩu xác nhận không khớp
                        </p>
                    </div>

                    <div
                        v-if="errorMessage"
                        class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                    >
                        {{ errorMessage }}
                    </div>

                    <div
                        v-if="successMessage"
                        class="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-600"
                    >
                        {{ successMessage }}
                    </div>

                    <button
                        type="submit"
                        :disabled="!canSubmit"
                        class="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                        <span v-if="isLoading">
                            Đang đổi mật khẩu...
                        </span>

                        <span v-else>
                            Xác nhận đổi mật khẩu
                        </span>
                    </button>
                </form>
            </div>
        </div>
    </Teleport>
</template>