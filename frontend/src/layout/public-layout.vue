<template>
  <div class="flex min-h-screen bg-[#f8fafc] font-sans text-slate-800">
    <button v-if="mobileOpen" type="button" class="fixed inset-0 z-30 bg-slate-900/40 md:hidden" aria-label="Tutup menu" @click="mobileOpen = false"></button>
    <PublicSidebar :active-menu="activeMenu" :display-name="displayName" :is-mobile-open="mobileOpen" @select-menu="selectMenu" @close-mobile="mobileOpen = false" @toggle-collapse="collapsed = !collapsed" @logout="$emit('logout')" />
    <div class="flex min-w-0 flex-1 flex-col">
      <PublicUpperbar :display-name="displayName" @toggle-menu="mobileOpen = !mobileOpen" @logout="$emit('logout')" />
      <main class="min-w-0 flex-1 p-3 sm:p-4 lg:p-6"><slot /></main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useAuth } from "@/composables/useAuth";
import PublicSidebar from "./public-sidebar.vue";
import PublicUpperbar from "./public-upperbar.vue";

const props = defineProps<{ activeMenu?: string }>();
defineEmits<["logout"]>();
const { user } = useAuth();
const displayName = computed(() => user.value?.name || "Pegawai ASN");
const mobileOpen = ref(false);
const collapsed = ref(false);
const activeMenu = computed(() => props.activeMenu || "dashboard");
const selectMenu = (_id: string) => {
  // The employee dashboard is a layout-only placeholder; history pages will be wired separately.
};
</script>
