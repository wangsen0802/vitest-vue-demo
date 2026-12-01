<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface User {
  id: number
  name: string
}

const users = ref<User[]>([])
const loading = ref(true)
const error = ref('')

async function load() {
  try {
    const res = await fetch('/api/users')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    users.value = await res.json()
  } catch (e) {
    error.value = e instanceof Error ? e.message : '加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <ul class="user-list">
    <li v-if="error" class="error">{{ error }}</li>
    <li v-else-if="loading" class="loading">加载中…</li>
    <li v-else-if="users.length === 0" class="empty">暂无数据</li>
    <li v-for="user in users" :key="user.id" class="user-item">{{ user.name }}</li>
  </ul>
</template>
