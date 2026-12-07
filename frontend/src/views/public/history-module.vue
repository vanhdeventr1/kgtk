<template>
  <PublicLayout :active-menu="moduleId" @logout="logout">
    <div class="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <button type="button" class="mb-2 text-xs font-medium text-blue-600 hover:text-blue-800" @click="router.push('/public/dashboard')">← Dashboard Pegawai</button>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">{{ module?.title || 'Riwayat Pegawai' }}</h1>
          <p class="mt-1 text-sm text-slate-500">{{ module?.description }}</p>
        </div>
        <span class="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">{{ records.length }} Data</span>
      </header>

      <p v-if="error" role="alert" class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>
      <div v-if="loading" class="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Memuat riwayat...</div>
      <div v-else-if="!records.length" class="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <component :is="module?.icon || FileText" class="mx-auto h-8 w-8 text-blue-400" />
        <h2 class="mt-3 text-sm font-semibold text-slate-800">Belum ada {{ module?.title?.toLowerCase() || 'data' }}</h2>
        <p class="mt-1 text-xs text-slate-500">Data yang Anda ajukan atau yang sudah disetujui akan tampil di sini.</p>
      </div>
      <section v-else class="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <article v-for="(record, index) in records" :key="record.id || index" class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <header class="mb-3 flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
            <h2 class="truncate text-sm font-bold text-slate-900">{{ recordTitle(record) }}</h2>
            <span v-if="record.approval_status" class="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold" :class="statusClass(record.approval_status)">{{ statusLabel(record.approval_status) }}</span>
          </header>
          <dl class="grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2">
            <div v-for="([key, value]) in recordFields(record)" :key="key" class="min-w-0 border-b border-slate-50 pb-1.5 last:border-0">
              <dt class="text-[10px] text-slate-400">{{ labelFor(key) }}</dt>
              <dd class="mt-0.5 break-words text-xs font-medium text-slate-700">
                <a v-if="isFile(key, value)" :href="String(value)" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:underline">Lihat berkas</a>
                <span v-else>{{ displayValue(value) }}</span>
              </dd>
            </div>
          </dl>
        </article>
      </section>
    </div>
  </PublicLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Activity, Archive, Award, BriefcaseBusiness, Building2, ClipboardCheck, ClipboardList, FileCheck2, FileText, GraduationCap, UserRound, UsersRound } from "lucide-vue-next";
import PublicLayout from "@/layout/public-layout.vue";
import { useAuth } from "@/composables/useAuth";
import api from "@/api/axios";

const route = useRoute();
const router = useRouter();
const { logout } = useAuth();
const modules: Record<string, { title: string; description: string; endpoint: string; collection: string; icon: any }> = {
  employee: { title: "Data Pegawai", description: "Identitas, kepangkatan, dan unit kerja.", endpoint: "employee-histories", collection: "employee_histories", icon: UserRound },
  family: { title: "Riwayat Keluarga", description: "Data anggota keluarga pegawai.", endpoint: "family-histories", collection: "family_histories", icon: UsersRound },
  education: { title: "Riwayat Pendidikan", description: "Riwayat pendidikan formal dan dokumen ijazah.", endpoint: "education-histories", collection: "education_histories", icon: GraduationCap },
  certificate: { title: "Riwayat Sertifikat", description: "Sertifikat pelatihan, profesional, kompetensi, dan akademik.", endpoint: "certificate-histories", collection: "certificate_histories", icon: FileCheck2 },
  profession: { title: "Riwayat Profesi", description: "Sertifikasi dan kualifikasi profesi.", endpoint: "profession-histories", collection: "profession_histories", icon: BriefcaseBusiness },
  achievement: { title: "Riwayat Penghargaan", description: "Penghargaan dan prestasi yang pernah diperoleh.", endpoint: "achievement-histories", collection: "achievement_histories", icon: Award },
  organization: { title: "Riwayat Organisasi", description: "Keanggotaan dan jabatan dalam organisasi.", endpoint: "organization-histories", collection: "organization_histories", icon: Building2 },
  position: { title: "Riwayat Jabatan", description: "Riwayat penempatan dan surat keputusan jabatan.", endpoint: "position-assignments", collection: "position_assignments", icon: ClipboardCheck },
  assignment: { title: "Riwayat Penugasan", description: "Penugasan kerja, ruang lingkup tim, dan peran.", endpoint: "work-assignments", collection: "work_assignments", icon: BriefcaseBusiness },
  "annual-performance": { title: "Riwayat Kinerja Tahunan", description: "Penilaian kinerja tahunan oleh admin.", endpoint: "performance-histories", collection: "performance_histories", icon: ClipboardList },
  "periodic-performance": { title: "Riwayat Kinerja Periodik", description: "Penilaian kinerja triwulan atau semester oleh admin.", endpoint: "periodic-performance-histories", collection: "periodic_performance_histories", icon: Activity },
  pppk: { title: "Arsip PPPK", description: "Dokumen PPPK dan dokumen pendidikan yang sudah disetujui.", endpoint: "pppk-documents", collection: "pppk_documents", icon: Archive },
  submissions: { title: "Pengajuan Saya", description: "Status pengajuan perubahan data dan catatan admin.", endpoint: "approvals/mine", collection: "approvals", icon: FileText },
};
const moduleId = computed(() => String(route.params.module || ""));
const module = computed(() => modules[moduleId.value]);
const records = ref<any[]>([]);
const loading = ref(false);
const error = ref("");
const hiddenFields = new Set(["id", "user_id", "created_at", "updated_at", "deleted_at", "approval_id", "approval_message"]);
const statusLabel = (status: string) => ({ PENDING: "Menunggu persetujuan", APPROVED: "Disetujui", REJECTED: "Ditolak", REVISION: "Perlu revisi" })[status] || status;
const statusClass = (status: string) => ({ PENDING: "bg-amber-50 text-amber-700", APPROVED: "bg-emerald-50 text-emerald-700", REJECTED: "bg-red-50 text-red-700", REVISION: "bg-orange-50 text-orange-700" })[status] || "bg-slate-100 text-slate-600";
const recordTitle = (record: any) => record.name || record.full_name || record.institution_name || record.certificate_name || record.profession_name || record.award_name || record.organization_name || record.position_name || record.work_assignment_name || record.document_type_label || record.evaluation_year || module.value?.title || "Riwayat Pegawai";
const recordFields = (record: Record<string, any>) => Object.entries(record).filter(([key]) => !hiddenFields.has(key));
const labelFor = (key: string) => key.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const isFile = (key: string, value: unknown) => typeof value === "string" && ["url", "file_path"].includes(key) && /^https?:\/\//.test(value);
const displayValue = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};
const loadRecords = async () => {
  if (!module.value) {
    await router.replace("/public/dashboard");
    return;
  }
  loading.value = true;
  error.value = "";
  records.value = [];
  try {
    const response = await api.get(`/${module.value.endpoint}`);
    const payload = response.data?.data;
    const rows = Array.isArray(payload) ? payload : payload?.[module.value.collection] || payload?.data || [];
    records.value = Array.isArray(rows) ? rows : [];
  } catch (cause: any) {
    error.value = cause.response?.data?.message || `Gagal memuat ${module.value.title.toLowerCase()}.`;
  } finally {
    loading.value = false;
  }
};
onMounted(loadRecords);
watch(moduleId, loadRecords);
</script>
