<template>
  <PublicLayout active-menu="dashboard" @logout="logout">
    <div class="mx-auto flex w-full max-w-[1332px] flex-col gap-6">
      <header class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">Dashboard Pegawai</h1>
          <p class="mt-1 text-[11px] text-slate-500">
            {{ employee?.name || user?.name || 'Pegawai' }}<span v-if="employee?.nip"> · NIP. {{ employee.nip }}</span><span v-if="employee?.rank_type_label"> · {{ employee.rank_type_label }}</span>
          </p>
        </div>
        <button type="button" class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-[11px] font-semibold text-white shadow-sm hover:bg-blue-700" @click="openSummary">
          <Printer class="h-3.5 w-3.5" /> Cetak Rekap Riwayat (A4)
        </button>
      </header>

      <section class="flex min-h-[66px] flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[11px] shadow-sm">
        <p class="text-slate-600"><span class="font-medium text-slate-400">Unit Kerja</span><span class="mx-2 text-slate-300">|</span><span class="font-semibold text-slate-800">{{ employee?.work_unit?.unit_name || (employee?.work_unit_id ? `Unit Kerja #${employee.work_unit_id}` : 'Unit kerja belum terdaftar') }}</span><span v-if="employee?.work_unit?.description" class="hidden text-slate-500 sm:inline"> · {{ employee.work_unit.description }}</span></p>
        <p class="text-[10px] text-blue-600">Profil dan Riwayat v1.0</p>
      </section>

      <p v-if="error" role="status" class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{{ error }}</p>

      <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button v-for="(module, index) in modules" :key="module.id" type="button" class="group flex min-h-[200px] flex-col rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition duration-150 hover:-translate-y-0.5 hover:border-blue-600 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2" @click="openModule(module.id)">
          <div class="flex items-center justify-between">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white"><component :is="module.icon" class="h-4 w-4" /></span>
            <span class="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold text-slate-500">{{ module.count }} Data</span>
          </div>
          <p class="mt-3 text-[10px] font-semibold text-blue-600">Modul #{{ String(index + 1).padStart(2, '0') }}</p>
          <h2 class="mt-0.5 text-[13px] font-bold text-slate-900">{{ module.title }}</h2>
          <p class="mt-1 flex-1 text-[11px] leading-relaxed text-slate-500">{{ module.description }}</p>
          <span class="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] font-semibold text-blue-600">Kelola <ChevronRight class="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" /></span>
        </button>
      </section>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { Activity, Archive, Award, BriefcaseBusiness, Building2, ChevronRight, ClipboardCheck, ClipboardList, FileCheck2, GraduationCap, Printer, UserRound, UsersRound } from "lucide-vue-next";
import PublicLayout from "@/layout/public-layout.vue";
import { useAuth } from "@/composables/useAuth";
import api from "@/api/axios";

const router = useRouter();
const { user, logout } = useAuth();
const employee = ref<any>(null);
const error = ref("");
const modules = ref([
  { id: "employee", endpoint: "employee-histories", collection: "employee_histories", title: "Data Pegawai", description: "Identitas, kepangkatan, dan unit kerja.", icon: UserRound, count: 0 },
  { id: "family", endpoint: "family-histories", collection: "family_histories", title: "Riwayat Keluarga", description: "Data anggota keluarga pegawai.", icon: UsersRound, count: 0 },
  { id: "education", endpoint: "education-histories", collection: "education_histories", title: "Riwayat Pendidikan", description: "Riwayat pendidikan formal dan dokumen ijazah.", icon: GraduationCap, count: 0 },
  { id: "certificate", endpoint: "certificate-histories", collection: "certificate_histories", title: "Riwayat Sertifikat", description: "Sertifikat pelatihan, profesional, kompetensi, dan akademik.", icon: FileCheck2, count: 0 },
  { id: "profession", endpoint: "profession-histories", collection: "profession_histories", title: "Riwayat Profesi", description: "Sertifikasi dan kualifikasi profesi.", icon: BriefcaseBusiness, count: 0 },
  { id: "achievement", endpoint: "achievement-histories", collection: "achievement_histories", title: "Riwayat Penghargaan", description: "Penghargaan dan prestasi yang pernah diperoleh.", icon: Award, count: 0 },
  { id: "organization", endpoint: "organization-histories", collection: "organization_histories", title: "Riwayat Organisasi", description: "Keanggotaan dan jabatan dalam organisasi.", icon: Building2, count: 0 },
  { id: "position", endpoint: "position-assignments", collection: "position_assignments", title: "Riwayat Jabatan", description: "Riwayat penempatan dan surat keputusan jabatan.", icon: ClipboardCheck, count: 0 },
  { id: "assignment", endpoint: "work-assignments", collection: "work_assignments", title: "Riwayat Penugasan", description: "Penugasan kerja, ruang lingkup tim, dan peran.", icon: BriefcaseBusiness, count: 0 },
  { id: "annual-performance", endpoint: "performance-histories", collection: "performance_histories", title: "Riwayat Kinerja Tahunan", description: "Penilaian kinerja tahunan oleh admin.", icon: ClipboardList, count: 0 },
  { id: "periodic-performance", endpoint: "periodic-performance-histories", collection: "periodic_performance_histories", title: "Riwayat Kinerja Periodik", description: "Penilaian kinerja triwulan atau semester oleh admin.", icon: Activity, count: 0 },
  { id: "pppk", endpoint: "pppk-documents", collection: "pppk_documents", title: "Arsip PPPK", description: "Dokumen PPPK dan dokumen pendidikan yang sudah disetujui.", icon: Archive, count: 0 },
]);

const readCount = (responseData: any, collection: string) => {
  const data = responseData?.data;
  if (typeof data?.count === "number") return data.count;
  if (Array.isArray(data)) return data.length;
  const rows = data?.[collection];
  return Array.isArray(rows) ? rows.length : 0;
};

const loadDashboardData = async () => {
  const requests = modules.value.map(async (module) => {
    const response = await api.get(`/${module.endpoint}`);
    module.count = readCount(response.data, module.collection);
    if (module.id === "employee") {
      const record = response.data?.data?.employee_histories?.[0];
      if (record) employee.value = record;
    }
  });
  const results = await Promise.allSettled(requests);
  if (results.some((result) => result.status === "rejected")) {
    error.value = "Sebagian jumlah data belum dapat dimuat. Pilih modul untuk membuka riwayat Anda.";
  }
};

const openModule = (id: string) => router.push(`/public/${id}`);
const openSummary = () => window.print();
onMounted(loadDashboardData);
</script>

<style scoped>
@media print {
  :deep(aside), :deep(header), button { display: none !important; }
  :deep(main) { padding: 0 !important; }
}
</style>
