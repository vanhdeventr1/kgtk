<template>
  <aside
    :class="[
      'fixed inset-y-0 left-0 z-30 flex h-screen w-64 -translate-x-full flex-col justify-between border-r border-slate-200 bg-white transition-all duration-300 select-none md:sticky md:top-0 md:z-auto md:translate-x-0',
      isMobileOpen ? 'translate-x-0 shadow-xl md:shadow-none' : '',
      isCollapsed ? 'md:w-16' : 'md:w-60',
    ]"
  >
    <!-- Bagian Atas: Logo & Menu -->
    <div class="flex flex-col flex-1 overflow-y-auto">
      <!-- Brand / Header -->
      <div
        class="flex items-center gap-2.5 px-3 py-3 border-b border-slate-100"
      >
        <div
          class="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white shrink-0 shadow-sm"
        >
          <!-- Custom Logo SVG -->
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"
            />
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M9 12l2 2 4-4"
            />
          </svg>
        </div>

        <div v-if="!isCollapsed" class="flex flex-col overflow-hidden">
          <span class="truncate text-sm font-bold leading-tight text-slate-800">
            RuangASN
          </span>
          <span class="truncate text-[10px] text-slate-500">
            KGTK Kepulauan Riau
          </span>
          <span
            class="mt-1 inline-block w-fit rounded-md bg-blue-50 px-1.5 py-0.5 text-[9px] font-medium text-blue-600"
          >
            Profil & Riwayat v1.0
          </span>
        </div>
      </div>

      <!-- Menu Navigasi -->
      <nav class="flex-1 px-2 py-3 space-y-0.5">
        <button
          v-for="item in menuItems"
          :key="item.id"
          @click="
            $emit('select-menu', item.id);
            $emit('close-mobile');
          "
          :class="[
            'w-full flex items-center justify-between rounded-lg px-2.5 py-2.5 text-xs font-medium transition-colors',
            activeMenu === item.id
              ? 'bg-blue-50 text-blue-600'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
          ]"
          :title="isCollapsed ? item.label : ''"
        >
          <div class="flex items-center gap-3 overflow-hidden">
            <component
              :is="item.icon"
              :class="[
                'h-4 w-4 shrink-0',
                activeMenu === item.id ? 'text-blue-600' : 'text-slate-400',
              ]"
            />
            <span v-if="!isCollapsed" class="truncate">{{ item.label }}</span>
          </div>
          <span
            v-if="!isCollapsed && item.badge"
            class="rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
            :class="
              item.badgeColor === 'amber'
                ? 'bg-amber-100 text-amber-700'
                : 'bg-blue-50 text-blue-600'
            "
          >
            {{ item.badge }}
          </span>
        </button>
      </nav>
    </div>

    <!-- Bagian Bawah: Kartu Profil & Tombol Tutup Sidebar -->
    <div class="p-2 border-t border-slate-100 space-y-2">
      <!-- Kartu Masuk Sebagai -->
      <div
        v-if="!isCollapsed"
        class="p-2 bg-slate-50/80 border border-slate-200/80 rounded-lg space-y-2"
      >
        <div
          class="text-[9px] font-semibold tracking-wider text-slate-400 uppercase"
        >
          MASUK SEBAGAI
        </div>

        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 overflow-hidden">
            <div
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white"
            >
              <img
                v-if="profilePhotoUrl"
                :src="profilePhotoUrl"
                alt=""
                class="h-full w-full rounded-full object-cover"
              />
              <span v-else>{{ initials }}</span>
            </div>
            <div class="flex flex-col overflow-hidden">
              <span class="truncate text-[11px] font-bold text-slate-800">
                {{ displayName }}
              </span>
              <span class="text-[8px] text-slate-500 truncate">
                Admin HRD · KGTK
              </span>
            </div>
          </div>

          <button
            @click="$emit('logout')"
            class="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Keluar"
          >
            <LogOut class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Tombol Collapse Sidebar -->
      <button
        @click="$emit('toggle-collapse')"
        class="hidden w-full items-center justify-center gap-2 rounded-lg py-2 text-[10px] font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 md:flex"
      >
        <ChevronLeft
          :class="[
            'w-4 h-4 transition-transform duration-300',
            isCollapsed ? 'rotate-180' : '',
          ]"
        />
        <span v-if="!isCollapsed">Tutup Sidebar</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { useAuth } from "@/composables/useAuth";
import {
  Activity,
  Archive,
  Briefcase,
  ChevronLeft,
  ClipboardList,
  FileCheck2,
  History,
  LayoutGrid,
  LogOut,
  Settings,
  Users,
} from "lucide-vue-next";
import { computed } from "vue";

const props = defineProps({
  isCollapsed: {
    type: Boolean,
    default: false,
  },
  isMobileOpen: {
    type: Boolean,
    default: false,
  },
  activeMenu: {
    type: String,
    default: "dashboard",
  },
  displayName: {
    type: String,
    default: "Admin HRD",
  },
});

defineEmits(["toggle-collapse", "select-menu", "close-mobile", "logout"]);

const initials = computed(() =>
  props.displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join(""),
);
const { user } = useAuth();
const profilePhotoUrl = computed(() => user.value?.url || "");

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  {
    id: "verifikasi",
    label: "Verifikasi Perubahan",
    icon: FileCheck2,
    badge: 3,
    badgeColor: "amber",
  },
  { id: "pegawai", label: "Data Pegawai", icon: Users },
  {
    id: "jabatan",
    label: "Jabatan Kerja",
    icon: Briefcase,
    badge: 5,
    badgeColor: "blue",
  },
  { id: "kinerja-tahunan", label: "Kinerja Tahunan", icon: ClipboardList },
  { id: "kinerja-periodik", label: "Kinerja Periodik", icon: Activity },
  { id: "arsip-pppk", label: "Arsip PPPK", icon: Archive },
  { id: "log", label: "Log Aktivitas", icon: History },
  { id: "pengaturan", label: "Pengaturan", icon: Settings },
];
</script>
