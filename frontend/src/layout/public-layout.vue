<template>
  <div class="flex min-h-screen bg-[#f8fafc] font-sans text-slate-800">
    <button v-if="mobileOpen" type="button" class="fixed inset-0 z-30 bg-slate-900/40 md:hidden" aria-label="Tutup menu" @click="mobileOpen = false"></button>
    <PublicSidebar :active-menu="activeMenu" :display-name="displayName" :is-mobile-open="mobileOpen" :is-collapsed="collapsed" @select-menu="selectMenu" @close-mobile="mobileOpen = false" @toggle-collapse="collapsed = !collapsed" @logout="$emit('logout')" />
    <div class="flex min-w-0 flex-1 flex-col transition-[margin] duration-300">
      <PublicUpperbar :display-name="displayName" @toggle-menu="mobileOpen = !mobileOpen" @logout="$emit('logout')" />
      <main class="min-w-0 flex-1 px-3 py-5 sm:px-5 sm:py-6 lg:px-6 lg:py-6"><slot /></main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/composables/useAuth";
import PublicSidebar from "./public-sidebar.vue";
import PublicUpperbar from "./public-upperbar.vue";

const props = defineProps<{ activeMenu?: string }>();
defineEmits<{ logout: [] }>();
const { user } = useAuth();
const router = useRouter();
const displayName = computed(() => user.value?.name || "Pegawai ASN");
const mobileOpen = ref(false);
const collapsed = ref(false);
const selectedMenu = ref(props.activeMenu || "dashboard");
watch(() => props.activeMenu, (value) => {
  if (value) selectedMenu.value = value;
});
const activeMenu = computed(() => selectedMenu.value);
const menuRoutes: Record<string, string> = {
  dashboard: "/public/dashboard",
  submissions: "/public/submissions",
  settings: "/settings",
  employee: "/public/employee",
  family: "/public/family",
  education: "/public/education",
  certificate: "/public/certificate",
  profession: "/public/profession",
  achievement: "/public/achievement",
  organization: "/public/organization",
  position: "/public/position",
  assignment: "/public/assignment",
  "annual-performance": "/public/annual-performance",
  "periodic-performance": "/public/periodic-performance",
  pppk: "/public/pppk",
};
const selectMenu = (id: string) => {
  selectedMenu.value = id;
  if (menuRoutes[id]) router.push(menuRoutes[id]);
};
</script>
