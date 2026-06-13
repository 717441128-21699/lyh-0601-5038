<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ShieldX, ArrowLeft } from 'lucide-vue-next'

const router = useRouter()
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center p-6">
    <div class="text-center">
      <div class="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
        <ShieldX class="w-12 h-12 text-gray-400" />
      </div>
      <h1 class="text-4xl font-bold text-gray-800 mb-3">403</h1>
      <p class="text-gray-500 mb-8">抱歉，您没有权限访问此页面</p>
      <button
        @click="router.back()"
        class="inline-flex items-center gap-2 px-6 py-2.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
      >
        <ArrowLeft class="w-4 h-4" />
        返回上一页
      </button>
    </div>
  </div>
</template>
