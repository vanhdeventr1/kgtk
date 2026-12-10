<template>
  <div class="flex min-h-screen bg-[#f8fafc] font-sans text-slate-800">
    <button
      v-if="isMobileMenuOpen"
      type="button"
      class="fixed inset-0 z-20 bg-slate-900/40 md:hidden"
      aria-label="Tutup menu"
      @click="isMobileMenuOpen = false"
    ></button>

    <!-- Sidebar -->
    <Sidebar
      :is-collapsed="isSidebarCollapsed"
      :is-mobile-open="isMobileMenuOpen"
      :active-menu="activeMenu"
      :display-name="adminName"
      @toggle-collapse="isSidebarCollapsed = !isSidebarCollapsed"
      @select-menu="selectMenu"
      @close-mobile="isMobileMenuOpen = false"
      @logout="$emit('logout')"
    />

    <!-- Area Konten Utama -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Upperbar -->
      <Upperbar
        :user-name="adminName"
        @toggle-menu="isMobileMenuOpen = !isMobileMenuOpen"
        @logout="$emit('logout')"
      />

      <!-- Main Content Slot -->
      <main class="min-w-0 flex-1 p-3 sm:p-4 lg:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/composables/useAuth";
import Sidebar from "./sidebar.vue";
import Upperbar from "./upperbar.vue";

const { user } = useAuth();
const router = useRouter();
const adminName = computed(() => user.value?.name || "Admin HRD");

defineProps({
  activeMenu: {
    type: String,
    default: "dashboard",
  },
});

const emit = defineEmits(["select-menu", "logout"]);

const isSidebarCollapsed = ref(false);
const isMobileMenuOpen = ref(false);

const selectMenu = (menu) => {
  const menuRoutes = {
    dashboard: "/admin/dashboard",
    jabatan: "/admin/work-units",
    verifikasi: "/admin/approvals",
    pegawai: "/admin/users",
    "kinerja-tahunan": "/admin/performance-history",
    "kinerja-periodik": "/admin/periodic-performance-history",
    "arsip-pppk": "/admin/pppk-archives",
    pengaturan: "/settings",
  };
  if (menuRoutes[menu]) router.push(menuRoutes[menu]);
  emit("select-menu", menu);
  isMobileMenuOpen.value = false;
};
</script>
