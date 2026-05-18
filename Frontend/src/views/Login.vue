<script setup lang ="ts">
import { ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';
import bgLogin from '../assets/bg-login.jpg';
import Notify from '../components/Notify.vue';
import ChangePasswordRequired from '../components/ChangePasswordRequired.vue';

const router = useRouter();
const message = ref<string>('');
const useAuth = useAuthStore(); 
const email = ref<string>('');
const password = ref<string>(''); 
const messageNotify = ref<string>('');
const showNotify = ref<boolean>(false);
const isSuccessNotify = ref<boolean>(false);
const durationNotify = ref<number>(2000);


const validateForm = () => {
    if (!email.value || !password.value) {
        message.value = 'Vui lòng điền đầy đủ thông tin!';
        return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value)) {
        message.value = 'Email không hợp lệ!';
        return false;
    }
    return true;
}

const showModal = ref<boolean>(false);
const handleSubmit = async () => {

    if(!validateForm()) return;
    message.value = '';
    await useAuth.loginStore(email.value, password.value);
    if (useAuth.error) {
        showNotify.value = true;
        messageNotify.value = useAuth.message || 'Đăng nhập thất bại!';
        isSuccessNotify.value = false;
    } else {
        if(useAuth.requirePasswordChange) {
            showModal.value = true;
        }
        else {
            router.push('/profile');
            messageNotify.value = useAuth.message || 'Đăng nhập thành công!';
        }
    }
}
const handleChangedPassword = () => {
    showModal.value = false;
    messageNotify.value = 'Đổi mật khẩu thành công!';
    localStorage.removeItem('requirePasswordChange');
    router.push('/profile');
};

</script>

<template>
    <Notify 
        v-if="showNotify"
        :message="messageNotify"
        :isSuccess="isSuccessNotify"
        :duration="durationNotify"
        @close="showNotify = false"
    />
    <ChangePasswordRequired
        v-if="showModal"
        @changed="handleChangedPassword"
    />
    <div class="flex flex-col justify-center items-center min-h-screen bg-gray-100 bg-cover bg-center p-4" :style="{ backgroundImage: `url(${bgLogin})` }">
        <div class="flex flex-col md:flex-row justify-between items-center w-full max-w-5xl p-10 rounded-xl gap-10">
            <div class="w-full md:w-1/2 text-blue-700">
                <h1 class="text-3xl font-semibold leading-tight uppercase">Chào mừng bạn quay trở lại hệ thống</h1>
            </div>
            <div class="w-full md:w-[400px] bg-white p-8 rounded-lg shadow-lg border border-gray-100">
                <h2 class="text-center text-blue-700 text-xl border-b font-semibold">Tài khoản</h2>
                <div class="flex flex-col space-y-4">
                    <div class="relative" >
                        <i class="fa-solid fa-user absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                        <input type="text" v-model="email" placeholder="Nhập email" class="w-full pl-10 pr-4 py-2 border-b border-gray-300 focus:outline-none focus:border-blue-500">
                    </div>
                    <div class="relative">
                        <i class="fa-solid fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                        <input type="password" @keyup.enter="handleSubmit" v-model="password" placeholder="Nhập mật khẩu" class="w-full pl-10 pr-10 py-2 border-b border-gray-300 focus:outline-none focus:border-blue-500">
                    </div>
                    <p class="text-red-500 text-sm text-center">{{ message }}</p>
                </div>
                <div class="mt-8 flex flex-col items-center gap-4">
                    <button @click="handleSubmit" class="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-md transition shadow-md">{{useAuth.loading ? 'Đang đăng nhập...' : 'Đăng nhập'}}</button>
                    <button class="text-blue-500 text-sm hover:underline">Quên mật khẩu</button>
                </div>
            </div>
        </div>
    </div>

</template>