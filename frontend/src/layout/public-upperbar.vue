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
      <div class="relative" @keydown.esc="notificationOpen = false">
        <button type="button" class="relative rounded-full border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-blue-700" aria-label="Buka notifikasi" :aria-expanded="notificationOpen" @click="toggleNotifications">
          <Bell class="h-3.5 w-3.5" />
          <span v-if="unreadCount" class="absolute -right-1 -top-1 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[8px] font-bold text-white">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
        </button>
        <section v-if="notificationOpen" class="absolute right-0 top-full z-50 mt-2 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-800 shadow-xl">
          <header class="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div><h2 class="text-sm font-bold">Notifikasi</h2><p class="mt-0.5 text-[11px] text-slate-500">{{ unreadCount }} belum dibaca</p></div>
            <button v-if="unreadCount" type="button" class="text-[11px] font-semibold text-blue-700 hover:text-blue-900" @click="markAllRead">Tandai semua dibaca</button>
          </header>
          <div v-if="notificationsLoading" class="px-4 py-8 text-center text-xs text-slate-500">Memuat notifikasi...</div>
          <div v-else-if="notifications.length" class="max-h-[min(26rem,65vh)] overflow-y-auto">
            <button v-for="item in notifications" :key="item.id" type="button" class="flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left transition last:border-0 hover:bg-blue-50/70" :class="item.read_at ? 'bg-white' : 'bg-blue-50/40'" @click="openNotification(item)">
              <span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full" :class="item.read_at ? 'bg-slate-100 text-slate-500' : 'bg-blue-100 text-blue-700'"><Bell class="h-4 w-4" /></span>
              <span class="min-w-0 flex-1"><span class="flex items-center justify-between gap-2"><span class="truncate text-xs font-semibold">{{ notificationTitle(item) }}</span><span v-if="!item.read_at" class="h-2 w-2 shrink-0 rounded-full bg-blue-600"></span></span><span class="mt-1 block text-xs leading-5 text-slate-600">{{ item.message }}</span><span class="mt-1 block text-[10px] text-slate-400">{{ formatNotificationDate(item.created_at) }}</span></span>
            </button>
          </div>
          <div v-else class="px-4 py-8 text-center text-xs text-slate-500">Belum ada notifikasi.</div>
          <footer class="border-t border-slate-100 bg-slate-50 px-4 py-2.5"><button type="button" class="w-full text-center text-xs font-semibold text-blue-700 hover:text-blue-900" @click="goToSubmissions">Lihat Pengajuan Saya</button></footer>
        </section>
      </div>
      <div class="flex min-w-0 items-center gap-2 border-l border-slate-200 pl-2">
        <span class="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-[8px] font-bold text-white"><img v-if="profilePhotoUrl" :src="profilePhotoUrl" alt="" class="h-full w-full object-cover" /><template v-else>{{ initials }}</template></span>
        <div class="hidden max-w-40 leading-tight sm:block"><p class="truncate text-[9px] font-bold text-slate-800">{{ displayName }}</p><p class="truncate text-[8px] text-slate-400">Pegawai ASN · KGTK Kepri</p></div>
      </div>
      <button type="button" class="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" title="Keluar" aria-label="Keluar" @click="$emit('logout')"><LogOut class="h-3.5 w-3.5" /></button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";
import { getNotifications, markAllNotificationsAsRead, markNotificationAsRead } from "@/api/notification.api";
import { Bell, LogOut, Menu } from "lucide-vue-next";
import { useAuth } from "@/composables/useAuth";

const props = defineProps<{ displayName: string }>();
defineEmits<{ logout: []; "toggle-menu": [] }>();
const router = useRouter();
const { user } = useAuth();
const profilePhotoUrl = computed(() => user.value?.url || "");
const initials = computed(() => props.displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join(""));
const currentTime = ref("");
const currentDate = ref("");
const notifications = ref<any[]>([]);
const notificationOpen = ref(false);
const notificationsLoading = ref(false);
const unreadCount = computed(() => notifications.value.filter((item) => !item.read_at).length);
let timer: ReturnType<typeof setInterval> | undefined;
let notificationTimer: ReturnType<typeof setInterval> | undefined;
const updateDateTime = () => {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false });
  currentDate.value = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};

const loadNotifications = async () => {
  notificationsLoading.value = true;
  try {
    const response = await getNotifications({ limit: 100, page: 1, order_by: "created_at", direction: "DESC" });
    notifications.value = (response.data?.data?.notifications ?? []).filter((item) => item.type !== "APPROVAL_REQUEST");
  } catch (error) {
    console.error("Failed to load employee notifications", error);
  } finally {
    notificationsLoading.value = false;
  }
};

const toggleNotifications = async () => {
  notificationOpen.value = !notificationOpen.value;
  if (notificationOpen.value) await loadNotifications();
};

const notificationTitle = (item: any) => {
  if (item.type === "PERFORMANCE_HISTORY") return "Hasil penilaian kinerja tahunan tersedia";
  if (item.type === "PERIODIC_PERFORMANCE_HISTORY") return "Hasil penilaian kinerja periodik tersedia";
  if (item.type === "APPROVAL_DECISION") return "Status pengajuan berubah";
  return "Pembaruan data pegawai";
};
const formatNotificationDate = (value?: string) => value ? new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "";
const goToSubmissions = () => {
  notificationOpen.value = false;
  router.push("/public/submissions");
};
const openNotification = async (item: any) => {
  if (!item.read_at) {
    try {
      await markNotificationAsRead(item.id);
      item.read_at = new Date().toISOString();
    } catch (error) {
      console.error("Failed to mark notification as read", error);
    }
  }
  notificationOpen.value = false;
  const destination = item.type === "PERFORMANCE_HISTORY"
    ? "/public/annual-performance"
    : item.type === "PERIODIC_PERFORMANCE_HISTORY"
      ? "/public/periodic-performance"
      : "/public/submissions";
  router.push(destination);
};
const markAllRead = async () => {
  try {
    await markAllNotificationsAsRead();
    const readAt = new Date().toISOString();
    notifications.value.forEach((item) => { item.read_at = item.read_at || readAt; });
  } catch (error) {
    console.error("Failed to mark employee notifications as read", error);
  }
};

onMounted(() => {
  updateDateTime();
  loadNotifications();
  timer = setInterval(updateDateTime, 30000);
  notificationTimer = setInterval(loadNotifications, 60000);
});
onUnmounted(() => {
  if (timer) clearInterval(timer);
  if (notificationTimer) clearInterval(notificationTimer);
});
</script>
