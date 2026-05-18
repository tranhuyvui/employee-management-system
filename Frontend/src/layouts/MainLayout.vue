<template>
    <div class="flex h-screen w-full bg-gray-100 overflow-hidden font-jakarta">
      <TheSidebar />
        <div 
        class="flex-1 flex flex-col overflow-hidden w-full transition-all duration-300 md:pl-[300px]"
      >
      <main class="flex-1 overflow-y-auto p-4 md:p-8">
  <div class="h-16 md:hidden"></div>

  <router-view :key="$route.fullPath" />
</main>
      </div>
  
    </div>
  </template>
  
  <script setup lang="ts">
  import TheSidebar from '../components/TheSidebar.vue'
  </script>
  
  <style scoped>
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.2s ease;
  }
  
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
  
  main::-webkit-scrollbar {
    width: 6px;
  }
  main::-webkit-scrollbar-track {
    background: #f1f1f1;
  }
  main::-webkit-scrollbar-thumb {
    background: #ccc;
    border-radius: 10px;
  }
  main::-webkit-scrollbar-thumb:hover {
    background: #bbb;
  }
  </style>