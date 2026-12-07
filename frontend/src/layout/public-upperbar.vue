<template>
  <header class="sticky top-0 z-20 flex h-[50px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 sm:px-6">
    <div class="flex items-center gap-2.5">
      <button type="button" class="rounded-md border border-slate-200 p-1.5 text-slate-600 md:hidden" aria-label="Buka menu" @click="$emit('toggle-menu')"><Menu class="h-4 w-4" /></button>
      <div class="leading-tight">
        <p class="text-[10px] font-bold text-slate-800">{{ currentTime }} WIB</p>
        <p class="mt-0.5 text-[8px] text-slate-500">{{ currentDate }}</p>
      </div>
    </div>

    <div class="flex items-center gap-2 sm:gap-3">
      <div class="hidden items-center rounded-md border border-slate-200 bg-slate-50 p-0.5 sm:flex">
        <span class="px-2 py-1 text-[9px] text-slate-400">Admin HRD</span>
        <span class="rounded bg-white px-2 py-1 text-[9px] font-semibold text-blue-700 shadow-sm">Pegawai ASN</span>
      </div>
      <button type="button" class="relative rounded-full border border-slate-200 p-1.5 text-slate-500" aria-label="Notifikasi"><Bell class="h-3.5 w-3.5" /><span class="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-amber-400 text-[7px] font-bold text-white">2</span></button>
      <div class="flex min-w-0 items-center gap-2 border-l border-slate-200 pl-2">
        <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[8px] font-bold text-white">{{ initials }}</span>
        <div class="hidden max-w-40 leading-tight sm:block"><p class="truncate text-[9px] font-bold text-slate-800">{{ displayName }}</p><p class="truncate text-[8px] text-slate-400">Pegawai ASN · KGTK Kepri</p></div>
      </div>
      <button type="button" class="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" title="Keluar" aria-label="Keluar" @click="$emit('logout')"><LogOut class="h-3.5 w-3.5" /></button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { Bell, LogOut, Menu } from "lucide-vue-next";

const props = defineProps<{ displayName: string }>();
defineEmits<{ logout: []; "toggle-menu": [] }>();
const initials = computed(() => props.displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join(""));
const currentTime = ref("");
const currentDate = ref("");
let timer: ReturnType<typeof setInterval> | undefined;
const updateDateTime = () => {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false });
  currentDate.value = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};
onMounted(() => { updateDateTime(); timer = setInterval(updateDateTime, 30000); });
onUnmounted(() => { if (timer) clearInterval(timer); });
</script>
