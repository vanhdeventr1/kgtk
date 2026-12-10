<template>
  <aside
    :class="[
      'fixed inset-y-0 left-0 z-30 flex h-screen w-[250px] -translate-x-full flex-col justify-between border-r border-slate-200 bg-white transition-all duration-300 select-none md:sticky md:top-0 md:z-auto md:translate-x-0',
      isMobileOpen ? 'translate-x-0 shadow-xl md:shadow-none' : '',
      isCollapsed ? 'md:w-16' : 'md:w-[250px]',
    ]"
  >
    <!-- Top: Brand & Navigation -->
    <div class="flex flex-1 flex-col overflow-y-auto">
      <!-- Brand / Header -->
      <div
        class="flex h-[80px] shrink-0 items-center gap-2.5 border-b border-slate-100 px-3 py-3"
      >
        <div
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm"
        >
          <svg
            class="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <circle cx="12" cy="12" r="10" />
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="m8.5 12 2.2 2.2 4.8-5"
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

        <button
          type="button"
          class="ml-auto rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 md:hidden"
          aria-label="Tutup menu"
          @click="$emit('close-mobile')"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <!-- Menu Navigation -->
      <nav class="flex-1 space-y-0.5 px-2 py-3">
        <button
          v-for="item in primaryItems"
          :key="item.id"
          type="button"
          :class="menuClass(item.id)"
          :title="isCollapsed ? item.label : ''"
          @click="select(item.id)"
        >
          <div class="flex items-center gap-3 overflow-hidden">
            <component
              :is="item.icon"
              :class="[
                'h-4 w-4 shrink-0',
                activeMenu === item.id ? 'text-blue-600' : 'text-slate-500',
              ]"
            />
            <span v-if="!isCollapsed" class="truncate">{{ item.label }}</span>
          </div>

          <span
            v-if="!isCollapsed && item.badge !== undefined"
            class="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600"
          >
            {{ item.badge }}
          </span>
        </button>

        <div
          v-if="!isCollapsed"
          class="px-2.5 pb-1 pt-3 text-[9px] font-semibold uppercase tracking-wider text-slate-400"
        >
          12 Modul Riwayat ASN
        </div>

        <button
          v-for="item in historyItems"
          :key="item.id"
          type="button"
          :class="menuClass(item.id)"
          :title="isCollapsed ? item.label : ''"
          @click="select(item.id)"
        >
          <div class="flex items-center gap-3 overflow-hidden">
            <component
              :is="item.icon"
              :class="[
                'h-4 w-4 shrink-0',
                activeMenu === item.id ? 'text-blue-600' : 'text-slate-500',
              ]"
            />
            <span v-if="!isCollapsed" class="truncate">{{ item.label }}</span>
          </div>

          <span
            v-if="!isCollapsed && item.badge !== undefined"
            class="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600"
          >
            {{ item.badge }}
          </span>
        </button>
      </nav>
    </div>

    <!-- Bottom: Profile Card & Collapse Button -->
    <div class="space-y-2 border-t border-slate-100 p-2">
      <div
        v-if="!isCollapsed"
        class="space-y-2 rounded-lg border border-slate-200/80 bg-slate-50/80 p-2"
      >
        <div
          class="text-[9px] font-semibold uppercase tracking-wider text-slate-400"
        >
          MASUK SEBAGAI
        </div>

        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 overflow-hidden">
            <div
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white"
            >
              <img v-if="profilePhotoUrl" :src="profilePhotoUrl" alt="" class="h-full w-full rounded-full object-cover" />
              <span v-else>{{ initials }}</span>
            </div>
            <div class="flex flex-col overflow-hidden">
              <span class="truncate text-[11px] font-bold text-slate-800">
                {{ displayName }}
              </span>
              <span class="truncate text-[9px] text-slate-500">
                Pegawai ASN · KGTK
              </span>
            </div>
          </div>

          <button
            type="button"
            class="rounded-lg p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
            title="Keluar"
            aria-label="Keluar"
            @click="$emit('logout')"
          >
            <LogOut class="h-4 w-4" />
          </button>
        </div>

        <div
          class="flex items-center justify-between border-t border-slate-200 pt-1.5 text-[9px] text-slate-400"
        >
          <span>RuangASN</span>
          <span>Pegawai ASN</span>
        </div>
      </div>

      <button
        type="button"
        class="hidden w-full items-center justify-center gap-2 rounded-lg py-2 text-[10px] font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 md:flex"
        :title="isCollapsed ? 'Buka Sidebar' : 'Tutup Sidebar'"
        @click="$emit('toggle-collapse')"
      >
        <ChevronLeft
          :class="[
            'h-4 w-4 transition-transform duration-300',
            isCollapsed ? 'rotate-180' : '',
          ]"
        />
        <span v-if="!isCollapsed">Tutup Sidebar</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import {
  Activity,
  Archive,
  Award,
  BriefcaseBusiness,
  Building2,
  ChevronLeft,
  ClipboardCheck,
  ClipboardList,
  FileCheck2,
  FileClock,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  UserRound,
  UsersRound,
  X,
} from "lucide-vue-next";
import { computed } from "vue";
import { useAuth } from "@/composables/useAuth";

const props = withDefaults(
  defineProps<{
    activeMenu: string;
    displayName: string;
    isMobileOpen: boolean;
    isCollapsed?: boolean;
  }>(),
  {
    isCollapsed: false,
  },
);

const emit = defineEmits<{
  "select-menu": [id: string];
  "toggle-collapse": [];
  logout: [];
  "close-mobile": [];
}>();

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

const primaryItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "submissions", label: "Pengajuan Saya", icon: FileClock, badge: 1 },
  { id: "settings", label: "Pengaturan", icon: Settings },
];

const historyItems = [
  { id: "employee", label: "1. Data Pegawai", icon: UserRound, badge: 1 },
  { id: "family", label: "2. Riwayat Keluarga", icon: UsersRound, badge: 2 },
  {
    id: "education",
    label: "3. Riwayat Pendidikan",
    icon: GraduationCap,
    badge: 1,
  },
  {
    id: "certificate",
    label: "4. Riwayat Sertifikat",
    icon: FileCheck2,
    badge: 1,
  },
  {
    id: "profession",
    label: "5. Riwayat Profesi",
    icon: BriefcaseBusiness,
    badge: 1,
  },
  { id: "achievement", label: "6. Riwayat Penghargaan", icon: Award, badge: 1 },
  {
    id: "organization",
    label: "7. Riwayat Organisasi",
    icon: Building2,
    badge: 1,
  },
  {
    id: "position",
    label: "8. Riwayat Jabatan",
    icon: ClipboardCheck,
    badge: 1,
  },
  {
    id: "assignment",
    label: "9. Riwayat Penugasan",
    icon: BriefcaseBusiness,
    badge: 1,
  },
  {
    id: "annual-performance",
    label: "10. Riwayat Kinerja Tahunan",
    icon: ClipboardList,
    badge: 1,
  },
  {
    id: "periodic-performance",
    label: "11. Riwayat Kinerja Periodik",
    icon: Activity,
    badge: 1,
  },
  { id: "pppk", label: "12. Arsip PPPK", icon: Archive, badge: 0 },
];

const menuClass = (id: string) => [
  "flex w-full items-center justify-between rounded-lg px-2.5 py-2.5 text-[12px] font-medium transition-colors",
  props.activeMenu === id
    ? "bg-blue-50 text-blue-600"
    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
];

const select = (id: string) => {
  emit("select-menu", id);
  emit("close-mobile");
};
</script>
