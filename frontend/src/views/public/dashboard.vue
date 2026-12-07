<template>
  <PublicLayout active-menu="dashboard" @logout="logout">
    <div class="min-h-[calc(100vh-7rem)]"></div>
  </PublicLayout>
</template>

<script setup lang="ts">
import PublicLayout from "@/layout/public-layout.vue";
import { useAuth } from "@/composables/useAuth";

const { logout } = useAuth();
</script>
