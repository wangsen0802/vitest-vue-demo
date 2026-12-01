<script setup lang="ts">
import Header from './components/Header.vue'
import Counter from './components/Counter.vue'
import UserList from './components/UserList.vue'
</script>

<template>
  <Header> Vitest + Vue 测试 Demo </Header>

  <section>
    <h2>Counter</h2>
    <Counter :initial="0" :step="2" />
  </section>

  <section>
    <h2>UserList</h2>
    <UserList />
  </section>
</template>

<style>
body {
  margin: 0;
  font-family: system-ui, -apple-system, sans-serif;
}
.header {
  padding: 16px;
  background: #42b883;
  color: #fff;
  font-weight: 600;
}
section {
  padding: 16px;
}
</style>
