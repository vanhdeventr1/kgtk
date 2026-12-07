<template>
  <AdminLayout
    :active-menu="currentMenu"
    @select-menu="currentMenu = $event"
    @logout="logout"
  >
    <div class="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <section class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Ringkasan Kepegawaian KGTK Kepulauan Riau
            </h1>
            <span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              Sinkron BKN Aktif
            </span>
          </div>
          <p class="mt-1 text-sm text-slate-500">
            Pantau statistik ASN, validasi riwayat kepegawaian, formasi jabatan kerja, dan capaian kinerja Tahun Anggaran 2026.
          </p>
          <span class="mt-1 inline-block text-[10px] font-medium text-slate-400">Tampilan demo · data contoh</span>
        </div>
        <div class="flex items-center gap-2">
          <label class="sr-only" for="period-select">Periode laporan</label>
          <select
            id="period-select"
            v-model="selectedPeriod"
            class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 shadow-sm outline-none focus:border-blue-400"
          >
            <option>Tahun 2026</option>
            <option>Tahun 2025</option>
          </select>
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            @click="showDemoNotice"
          >
            <Download class="h-4 w-4" />
            Ekspor Rekap
          </button>
        </div>
      </section>

      <p v-if="notice" role="status" class="rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700">
        {{ notice }}
      </p>

      <section class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <article
          v-for="stat in stats"
          :key="stat.title"
          class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          :class="stat.outlined ? 'border-emerald-200 ring-1 ring-emerald-100' : ''"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs font-medium text-slate-500">{{ stat.title }}</p>
              <div class="mt-2 flex items-baseline gap-2">
                <span class="text-2xl font-bold tracking-tight text-slate-900">{{ stat.value }}</span>
                <span class="text-[11px] text-slate-500">{{ stat.unit }}</span>
              </div>
            </div>
            <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :class="stat.iconBg">
              <component :is="stat.icon" class="h-4 w-4" :class="stat.iconColor" />
            </div>
          </div>
          <div class="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[10px]">
            <span class="text-slate-500">{{ stat.footer }}</span>
            <span class="font-semibold" :class="stat.footerColor">{{ stat.trend }}</span>
          </div>
        </article>
      </section>

      <section class="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-12">
        <article class="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm xl:col-span-7">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 class="text-sm font-bold text-slate-900">Tren Capaian Kinerja Periodik 2026</h2>
              <p class="mt-1 text-[11px] text-slate-500">
                Persentase ketepatan pelaporan SKP & indeks kinerja unit KGTK Kepri
              </p>
            </div>
            <div class="flex items-center gap-3 text-[10px] text-slate-500">
              <span class="flex items-center gap-1.5"><i class="h-2 w-2 rounded-full bg-blue-700"></i>Realisasi SKP</span>
              <span class="flex items-center gap-1.5"><i class="h-2 w-2 rounded-full bg-blue-200"></i>Target Minimal</span>
            </div>
          </div>

          <div class="mt-5 overflow-x-auto overscroll-x-contain pb-2">
            <div class="grid min-w-[560px] grid-cols-[32px_1fr] gap-2">
              <div class="flex h-48 flex-col justify-between pb-5 text-right text-[9px] text-slate-400">
                <span v-for="label in chartLabels" :key="label">{{ label }}%</span>
              </div>
              <div class="relative h-48">
                <div class="absolute inset-x-0 top-0 flex h-[calc(100%-20px)] flex-col justify-between">
                  <div v-for="label in chartLabels" :key="label" class="border-t border-slate-100"></div>
                </div>
                <div class="relative flex h-full items-end justify-between gap-1.5 pb-5 sm:gap-2">
                  <div v-for="month in performanceMonths" :key="month.name" class="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                    <div class="flex h-[calc(100%-16px)] w-full items-end justify-center gap-1">
                      <div class="w-3 rounded-t-md bg-blue-700" :style="{ height: `${month.actual}%` }"></div>
                      <div class="w-3 rounded-t-md bg-blue-100" :style="{ height: `${month.target}%` }"></div>
                    </div>
                    <span class="absolute bottom-0 text-[9px] text-slate-500">{{ month.name }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>

        <article class="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm xl:col-span-5">
          <div class="flex items-start justify-between">
            <div>
              <h2 class="text-sm font-bold text-slate-900">Komposisi Pegawai ASN</h2>
              <p class="mt-1 text-[11px] text-slate-500">Distribusi status kepegawaian & golongan ruang aktif</p>
            </div>
            <span class="text-[10px] text-slate-400">Update Des 2026</span>
          </div>

          <div class="mt-3 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <div class="relative h-36 w-36 shrink-0 rounded-full" :style="donutStyle">
              <div class="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-white">
                <span class="text-2xl font-bold text-slate-900">142</span>
                <span class="text-[9px] font-medium uppercase tracking-wide text-slate-400">Total ASN</span>
              </div>
            </div>
            <div class="w-full space-y-2 sm:max-w-[220px]">
              <div v-for="group in employeeGroups" :key="group.label" class="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2 text-[10px]">
                <span class="flex items-center gap-2 text-slate-600"><i class="h-2 w-2 rounded-full" :style="{ backgroundColor: group.color }"></i>{{ group.label }}</span>
                <span class="font-semibold text-slate-800">{{ group.count }} ({{ group.percent }}%)</span>
              </div>
            </div>
          </div>

          <div class="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
            <div v-for="rank in rankGroups" :key="rank.label" class="rounded-lg bg-slate-50 px-2 py-2 text-center">
              <p class="text-[9px] text-slate-500">{{ rank.label }}</p>
              <p class="mt-0.5 text-xs font-bold text-slate-800">{{ rank.count }} Orang</p>
            </div>
          </div>
        </article>
      </section>

      <section class="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <article class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-7">
          <div class="flex items-center justify-between gap-3 px-4 py-4">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold text-slate-900">Verifikasi Perubahan Terbaru</h2>
              <span class="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700">2 Menunggu</span>
            </div>
            <button type="button" class="text-[10px] font-semibold text-blue-700" @click="handleMenuChange('verifikasi')">
              Semua Antrean →
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full min-w-[560px] text-left text-[10px]">
              <thead class="bg-slate-50 uppercase tracking-wide text-slate-400">
                <tr>
                  <th class="px-4 py-2.5 font-semibold">Pegawai ASN</th>
                  <th class="px-3 py-2.5 font-semibold">Jenis Perubahan</th>
                  <th class="px-3 py-2.5 font-semibold">Waktu</th>
                  <th class="px-4 py-2.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="request in verificationRequests" :key="request.initials" class="hover:bg-slate-50/70">
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-2.5">
                      <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[9px] font-bold text-blue-700">{{ request.initials }}</span>
                      <div>
                        <p class="font-semibold text-slate-800">{{ request.name }}</p>
                        <p class="mt-0.5 text-slate-400">{{ request.position }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-3 py-3"><span class="rounded-full bg-amber-50 px-2 py-1 font-semibold text-amber-700">{{ request.change }}</span></td>
                  <td class="px-3 py-3 text-slate-500">{{ request.age }}</td>
                  <td class="px-4 py-3 text-right">
                    <button type="button" class="rounded-lg bg-blue-50 px-3 py-1.5 font-semibold text-blue-700" @click="showDemoNotice">Tinjau</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>

        <article class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm xl:col-span-5">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 class="text-sm font-bold text-slate-900">Log Aktivitas Terkini</h2>
              <p class="mt-1 text-[10px] text-slate-400">Aktivitas admin dan pegawai</p>
            </div>
            <button type="button" class="text-[10px] font-semibold text-blue-700" @click="handleMenuChange('log')">Riwayat Log</button>
          </div>
          <div class="mt-4 space-y-3.5">
            <div v-for="activity in recentActivities" :key="activity.title" class="flex gap-2.5">
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl" :class="activity.iconBg">
                <component :is="activity.icon" class="h-3.5 w-3.5" :class="activity.iconColor" />
              </span>
              <div class="min-w-0">
                <p class="text-[10px] font-medium leading-4 text-slate-700">{{ activity.title }}</p>
                <p class="mt-0.5 text-[9px] text-slate-400">{{ activity.time }}</p>
              </div>
            </div>
          </div>
        </article>
      </section>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import {
  Activity,
  BriefcaseBusiness,
  CheckCircle2,
  Download,
  FileClock,
  UsersRound,
} from "lucide-vue-next";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/composables/useAuth";
import AdminLayout from "@/layout/adminlayout.vue";

const { logout } = useAuth();
const router = useRouter();
const currentMenu = ref("dashboard");
const selectedPeriod = ref("Tahun 2026");
const notice = ref("");

const stats = [
  { title: "Total Pegawai ASN", value: "142", unit: "Pegawai", footer: "98 PNS · 44 PPPK", trend: "↗ +4 Tahun ini", footerColor: "text-emerald-600", icon: UsersRound, iconBg: "bg-blue-50", iconColor: "text-blue-600" },
  { title: "Menunggu Verifikasi", value: "2", unit: "Pengajuan", footer: "Perlu tinjauan HRD", trend: "Tinjau sekarang →", footerColor: "text-blue-700", icon: FileClock, iconBg: "bg-amber-50", iconColor: "text-amber-600" },
  { title: "Jabatan Kerja Aktif", value: "5", unit: "Formasi Terbuka", footer: "28 Peta Jabatan Terisi", trend: "94% Terpenuhi", footerColor: "text-blue-700", icon: BriefcaseBusiness, iconBg: "bg-blue-50", iconColor: "text-blue-600" },
  { title: "Rata-rata Capaian Kinerja", value: "94,8%", unit: "Sangat Baik", footer: "SKP Periodik Tw. IV", trend: "↗ +1,4% vs Tw. III", footerColor: "text-emerald-600", icon: Activity, iconBg: "bg-emerald-50", iconColor: "text-emerald-600", outlined: true },
];

const chartLabels = [100, 95, 90, 85, 80, 75];
const performanceMonths = [
  { name: "Jan", actual: 67, target: 46 }, { name: "Feb", actual: 70, target: 46 },
  { name: "Mar", actual: 75, target: 46 }, { name: "Apr", actual: 73, target: 46 },
  { name: "Mei", actual: 76, target: 46 }, { name: "Jun", actual: 79, target: 46 },
  { name: "Jul", actual: 78, target: 46 }, { name: "Agu", actual: 80, target: 46 },
  { name: "Sep", actual: 75, target: 46 }, { name: "Okt", actual: 79, target: 46 },
  { name: "Nov", actual: 81, target: 46 }, { name: "Des", actual: 83, target: 46 },
];

const employeeGroups = [
  { label: "PNS Aktif", count: 98, percent: 69, color: "#1d4ed8" },
  { label: "PPPK", count: 38, percent: 27, color: "#38bdf8" },
  { label: "CPNS / Orientasi", count: 6, percent: 4, color: "#facc15" },
];

const donutStyle = computed(() => ({
  background: "conic-gradient(#1d4ed8 0% 69%, #38bdf8 69% 96%, #facc15 96% 100%)",
}));

const rankGroups = [
  { label: "Golongan IV", count: 24 },
  { label: "Golongan III", count: 104 },
  { label: "Golongan II", count: 14 },
];

const verificationRequests = [
  { initials: "RN", name: "Rina Novita, S.Pd., M.M.", position: "PTP Ahli Muda", change: "Kenaikan Pangkat (III/d)", age: "14 mnt lalu" },
  { initials: "DK", name: "Dedi Kurniawan, S.Kom.", position: "Pranata Komputer Ahli Pertama", change: "Sertifikat Diklat Teknis", age: "1 jam lalu" },
];

const recentActivities = [
  { title: "Admin HRD menyetujui pembaruan Riwayat Pendidikan Hendra Wijaya, S.Pd.", time: "Hari ini, 13:40 WIB", icon: CheckCircle2, iconBg: "bg-blue-50", iconColor: "text-blue-600" },
  { title: "Rina Novita, S.Pd., M.M. mengunggah berkas usulan Kenaikan Pangkat Gol. III/d.", time: "Hari ini, 14:38 WIB", icon: FileClock, iconBg: "bg-amber-50", iconColor: "text-amber-600" },
  { title: "Pembaruan peta 5 Jabatan Kerja fungsional PTP & Widyaiswara KGTK Kepri.", time: "Kemarin, 16:15 WIB", icon: BriefcaseBusiness, iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
];

const handleMenuChange = (menuId: string) => {
  currentMenu.value = menuId;
  if (menuId === "verifikasi") router.push("/admin/approvals");
  if (menuId === "jabatan") router.push("/admin/work-units");
  if (menuId === "pegawai") router.push("/admin/users");
};

const showDemoNotice = () => {
  notice.value = "Ini adalah pratinjau lokal. Data dan aksi belum terhubung ke backend.";
  window.setTimeout(() => (notice.value = ""), 3500);
};
</script>
