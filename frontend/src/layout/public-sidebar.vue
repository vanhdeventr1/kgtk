<template>
  <aside :class="['fixed inset-y-0 left-0 z-40 flex h-screen w-[248px] shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-300 md:sticky md:top-0 md:translate-x-0', isMobileOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full']">
    <div class="flex h-[62px] items-center gap-2.5 border-b border-slate-100 px-3">
      <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm">
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path stroke-linecap="round" stroke-linejoin="round" d="m8.5 12 2.2 2.2 4.8-5"/></svg>
      </div>
      <div class="min-w-0 leading-tight">
        <p class="truncate text-xs font-bold text-slate-900">RuangASN</p>
        <p class="truncate text-[9px] text-slate-500">KGTK Kepulauan Riau</p>
        <span class="mt-0.5 inline-block rounded bg-blue-50 px-1 py-0.5 text-[8px] font-medium text-blue-600">Profil & Riwayat v1.0</span>
      </div>
      <button type="button" class="ml-auto rounded-md p-1 text-slate-400 hover:bg-slate-100 md:hidden" aria-label="Tutup menu" @click="$emit('close-mobile')"><X class="h-4 w-4" /></button>
    </div>

    <nav class="flex-1 space-y-1 overflow-y-auto px-2 py-3">
      <button v-for="item in primaryItems" :key="item.id" type="button" :class="menuClass(item.id)" @click="select(item.id)">
        <component :is="item.icon" class="h-4 w-4 shrink-0" :class="activeMenu === item.id ? 'text-blue-600' : 'text-slate-400'" />
        <span class="min-w-0 flex-1 truncate text-left">{{ item.label }}</span>
        <span v-if="item.badge !== undefined" class="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">{{ item.badge }}</span>
      </button>

      <div class="px-2 pb-1 pt-3 text-[9px] font-semibold uppercase tracking-wide text-slate-400">12 Modul Riwayat ASN</div>
      <button v-for="item in historyItems" :key="item.id" type="button" :class="menuClass(item.id)" @click="select(item.id)">
        <component :is="item.icon" class="h-3.5 w-3.5 shrink-0" :class="activeMenu === item.id ? 'text-blue-600' : 'text-slate-400'" />
        <span class="min-w-0 flex-1 truncate text-left">{{ item.label }}</span>
        <span class="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">{{ item.badge }}</span>
      </button>
    </nav>

    <div class="border-t border-slate-100 p-2">
      <div class="rounded-lg border border-slate-200 bg-slate-50/80 p-2">
        <p class="mb-1.5 text-[8px] font-semibold tracking-wide text-slate-400">MASUK SEBAGAI</p>
        <div class="flex min-w-0 items-center gap-2">
          <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white">{{ initials }}</span>
          <div class="min-w-0 flex-1 leading-tight">
            <p class="truncate text-[10px] font-semibold text-slate-800">{{ displayName }}</p>
            <p class="truncate text-[8px] text-slate-500">Pegawai ASN · KGTK</p>
          </div>
          <button type="button" class="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600" title="Keluar" aria-label="Keluar" @click="$emit('logout')"><LogOut class="h-3.5 w-3.5" /></button>
        </div>
        <div class="mt-2 flex items-center justify-between border-t border-slate-200 pt-1.5 text-[8px] text-slate-400">
          <span>RuangASN</span><button type="button" class="hover:text-blue-600" @click="$emit('toggle-collapse')">Tutup Sidebar</button>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Activity, Archive, Award, BellRing, BriefcaseBusiness, Building2, ClipboardCheck, ClipboardList, FileBadge, FileCheck2, GraduationCap, Heart, LayoutDashboard, LogOut, Send, UserRound, UsersRound, X } from "lucide-vue-next";

const props = defineProps<{ activeMenu: string; displayName: string; isMobileOpen: boolean }>();
const emit = defineEmits<["select-menu", "logout", "close-mobile", "toggle-collapse"]>();
const initials = computed(() => props.displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join(""));
const primaryItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "submissions", label: "Pengajuan Saya", icon: Send, badge: 1 },
];
const historyItems = [
  { id: "employee", label: "1. Data Pegawai", icon: UserRound, badge: 1 },
  { id: "family", label: "2. Riwayat Keluarga", icon: UsersRound, badge: 2 },
  { id: "education", label: "3. Riwayat Pendidikan", icon: GraduationCap, badge: 1 },
  { id: "certificate", label: "4. Riwayat Sertifikat", icon: FileCheck2, badge: 1 },
  { id: "profession", label: "5. Riwayat Profesi", icon: BriefcaseBusiness, badge: 1 },
  { id: "achievement", label: "6. Riwayat Penghargaan", icon: Award, badge: 1 },
  { id: "organization", label: "7. Riwayat Organisasi", icon: Building2, badge: 1 },
  { id: "position", label: "8. Riwayat Jabatan", icon: ClipboardCheck, badge: 1 },
  { id: "assignment", label: "9. Riwayat Penugasan", icon: BriefcaseBusiness, badge: 1 },
  { id: "annual-performance", label: "10. Riwayat Kinerja Tahunan", icon: ClipboardList, badge: 1 },
  { id: "periodic-performance", label: "11. Riwayat Kinerja Periodik", icon: Activity, badge: 1 },
  { id: "pppk", label: "12. Arsip PPPK", icon: Archive, badge: 0 },
];
const menuClass = (id: string) => [
  "flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-[10px] font-medium transition-colors",
  props.activeMenu === id ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
];
const select = (id: string) => { emit("select-menu", id); emit("close-mobile"); };
</script>
