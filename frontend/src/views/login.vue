<template>
  <main class="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
    <section class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div class="mb-8">
        <div class="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">K</div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Masuk ke RuangASN</h1>
        <p class="mt-2 text-sm text-slate-500">Masuk untuk mengelola data pegawai dan verifikasi perubahan.</p>
      </div>

      <form class="space-y-5" @submit.prevent="submitLogin">
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-slate-700">Username atau email</span>
          <input v-model.trim="username" type="text" autocomplete="username" required class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" placeholder="Masukkan username atau email" />
        </label>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-slate-700">Password</span>
          <input v-model="password" type="password" autocomplete="current-password" required class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" placeholder="Masukkan password" />
        </label>
        <p v-if="error" role="alert" class="rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700">{{ error }}</p>
        <button type="submit" :disabled="loading" class="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60">
          {{ loading ? "Memproses..." : "Masuk" }}
        </button>
      </form>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useAuth } from "@/composables/useAuth";

const username = ref("");
const password = ref("");
const { login, loading, error, clearError } = useAuth();

const submitLogin = async () => {
  clearError();
  await login(username.value, password.value);
};
</script>
