<template>
  <header class="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
    <div class="flex items-center gap-2.5">
      <button type="button" class="rounded-lg border border-slate-200 p-2 text-slate-600 md:hidden" aria-label="Buka menu" @click="$emit('toggle-menu')">
        <Menu class="h-4 w-4" />
      </button>
      <div class="flex flex-col leading-tight">
        <span class="text-xs font-bold text-slate-800">{{ currentTime }} WIB</span>
        <span class="mt-0.5 text-[10px] text-slate-500">{{ currentDate }}</span>
      </div>
    </div>

    <div class="flex items-center gap-2 sm:gap-3">
      <div class="hidden items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 sm:flex">
        <span class="rounded-md bg-white px-2.5 py-1 text-[10px] font-semibold text-blue-700 shadow-sm">Admin HRD</span>
        <span class="px-2.5 py-1 text-[10px] text-slate-500">Pegawai ASN</span>
      </div>
      <button type="button" class="relative rounded-lg border border-slate-200 p-2 text-slate-500" aria-label="Notifikasi demo">
        <Bell class="h-3.5 w-3.5" />
        <span class="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-400 text-[8px] font-bold text-white">1</span>
      </button>
      <div class="flex items-center gap-2 border-l border-slate-200 pl-2.5">
        <span class="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white">{{ initials }}</span>
        <div class="hidden leading-tight md:block">
          <p class="text-[10px] font-bold text-slate-800">{{ userName }}</p>
          <p class="mt-0.5 text-[9px] text-slate-400">KGTK Prov. Kepri</p>
        </div>
      </div>
      <button type="button" class="rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600" title="Keluar" @click="$emit('logout')">
        <LogOut class="h-3.5 w-3.5" />
      </button>
    </div>
  </header>
</template>

<script setup>
import { Bell, LogOut, Menu } from "lucide-vue-next";
import { computed, onMounted, onUnmounted, ref } from "vue";

const props = defineProps({
  userName: { type: String, default: "Admin HRD" },
});

defineEmits(["logout", "toggle-menu"]);

const initials = computed(() =>
  props.userName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join(""),
);

const currentTime = ref("");
const currentDate = ref("");
let timer;

const updateDateTime = () => {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  currentDate.value = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

onMounted(() => {
  updateDateTime();
  timer = setInterval(updateDateTime, 30000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>
