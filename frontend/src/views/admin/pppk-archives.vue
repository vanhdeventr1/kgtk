<template>
  <AdminLayout active-menu="arsip-pppk" @logout="logout">
    <div class="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div><h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Arsip PPPK Pegawai</h1><p class="mt-1 text-sm text-slate-500">Pantau kelengkapan arsip utama dan lihat dokumen setiap pegawai.</p></div>
        <button type="button" class="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50" :disabled="loading" @click="loadArchives"><RefreshCw class="h-4 w-4" :class="loading ? 'animate-spin' : ''" />Muat ulang</button>
      </header>

      <p v-if="error" role="alert" class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>

      <section class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <article class="rounded-xl border border-blue-100 bg-blue-50/70 p-4"><p class="text-xs font-medium text-slate-500">Total Pegawai</p><p class="mt-2 text-2xl font-bold text-slate-900">{{ archives.length }}</p></article>
        <article class="rounded-xl border border-slate-200 bg-white p-4"><p class="text-xs font-medium text-slate-500">Rata-rata Kelengkapan Arsip Utama</p><p class="mt-2 text-2xl font-bold text-slate-900">{{ averageMainCompletion }}<span class="text-base">%</span></p></article>
        <article class="rounded-xl border border-slate-200 bg-white p-4"><p class="text-xs font-medium text-slate-500">Arsip Utama Lengkap</p><p class="mt-2 text-2xl font-bold text-slate-900">{{ fullyCompleteCount }} <span class="text-sm font-medium text-slate-500">pegawai</span></p></article>
        <article class="rounded-xl border border-slate-200 bg-white p-4"><p class="text-xs font-medium text-slate-500">Dokumen Berkas Tersedia</p><p class="mt-2 text-2xl font-bold text-slate-900">{{ totalFiles }}</p></article>
      </section>

      <section class="rounded-xl border border-slate-200 bg-white p-3">
        <label class="relative block max-w-lg"><Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><span class="sr-only">Cari pegawai</span><input v-model.trim="searchText" type="search" placeholder="Cari nama, username, atau email pegawai..." class="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-400" /></label>
      </section>

      <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[900px] text-left text-sm">
            <thead class="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500"><tr><th class="px-4 py-3">No</th><th class="px-4 py-3">Pegawai</th><th class="px-4 py-3">Arsip Utama</th><th class="px-4 py-3">Arsip Kondisional</th><th class="px-4 py-3 text-right">Aksi</th></tr></thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="(archive, index) in filteredArchives" :key="archive.user.id" class="hover:bg-slate-50/70">
                <td class="px-4 py-4 text-slate-500">{{ index + 1 }}</td>
                <td class="px-4 py-4"><p class="font-semibold text-slate-800">{{ archive.user.name }}</p><p class="mt-0.5 text-xs text-slate-500">@{{ archive.user.username }} · {{ archive.user.email }}</p><span class="mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold" :class="archive.user.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'">{{ archive.user.is_active ? 'Aktif' : 'Nonaktif' }}</span></td>
                <td class="px-4 py-4"><div class="flex items-center gap-3"><div class="h-2 w-32 overflow-hidden rounded-full bg-slate-100"><div class="h-full rounded-full bg-blue-600" :style="{ width: `${mainCompletion(archive)}%` }"></div></div><span class="text-xs font-semibold text-slate-700">{{ mainCompleted(archive) }}/8 · {{ mainCompletion(archive) }}%</span></div></td>
                <td class="px-4 py-4"><div class="flex flex-wrap gap-1.5"><span class="rounded-full px-2 py-1 text-[10px] font-medium" :class="archive.achievement_histories.length ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'">Penghargaan {{ archive.achievement_histories.length }}</span><span class="rounded-full px-2 py-1 text-[10px] font-medium" :class="archive.performance_histories.length ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'">SKP {{ archive.performance_histories.length }} tahun</span></div></td>
                <td class="px-4 py-4 text-right"><button type="button" class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700" @click="selectedArchive = archive"><Eye class="h-3.5 w-3.5" />Lihat arsip</button></td>
              </tr>
              <tr v-if="!loading && !filteredArchives.length"><td colspan="5" class="px-4 py-12 text-center text-sm text-slate-500">{{ archives.length ? 'Tidak ada pegawai yang cocok dengan pencarian.' : 'Belum ada data arsip PPPK.' }}</td></tr>
              <tr v-if="loading"><td colspan="5" class="px-4 py-12 text-center text-sm text-slate-500">Memuat data arsip PPPK...</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <div v-if="selectedArchive" class="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/45 p-3 sm:p-6" @click.self="selectedArchive = null">
      <section class="my-auto max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <header class="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4 sm:px-6"><div><p class="text-xs font-semibold text-blue-700">Arsip PPPK Pegawai</p><h2 class="mt-1 text-lg font-bold text-slate-900">{{ selectedArchive.user.name }}</h2><p class="mt-0.5 text-xs text-slate-500">@{{ selectedArchive.user.username }} · {{ selectedArchive.user.email }}</p></div><button type="button" class="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Tutup" @click="selectedArchive = null"><X class="h-4 w-4" /></button></header>
        <div class="space-y-5 p-4 sm:p-6">
          <section class="overflow-hidden rounded-xl border border-slate-200"><header class="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3"><div><h3 class="text-sm font-bold text-slate-800">Arsip Utama</h3><p class="text-xs text-slate-500">{{ mainCompleted(selectedArchive) }}/8 kategori · {{ mainCompletion(selectedArchive) }}%</p></div><Archive class="h-4 w-4 text-blue-600" /></header>
            <div class="divide-y divide-slate-100">
              <div v-for="category in mainCategories(selectedArchive)" :key="category.label" class="flex flex-wrap items-center justify-between gap-3 px-4 py-3"><div class="min-w-0"><p class="text-xs font-semibold text-slate-800">{{ category.label }}</p><p v-if="category.items.length" class="mt-0.5 text-[11px] text-slate-500">{{ category.items.length }} berkas/data</p><p v-else class="mt-0.5 text-[11px] text-slate-400">Belum tersedia</p></div><div class="flex flex-wrap gap-2"><a v-for="(item, itemIndex) in category.items.filter(fileUrl)" :key="item.id || itemIndex" :href="fileUrl(item)" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 hover:border-blue-300 hover:bg-blue-50"><FileText class="h-3.5 w-3.5" />{{ fileLabel(item, itemIndex) }}</a></div></div>
            </div>
          </section>

          <section class="overflow-hidden rounded-xl border border-slate-200"><header class="flex items-center justify-between border-b border-slate-100 bg-blue-50/60 px-4 py-3"><div><h3 class="text-sm font-bold text-slate-800">Arsip Kondisional</h3><p class="text-xs text-slate-500">Penghargaan dan SKP tahunan</p></div><Award class="h-4 w-4 text-blue-600" /></header>
            <div class="divide-y divide-slate-100">
              <div class="px-4 py-3"><p class="text-xs font-semibold text-slate-800">Penghargaan <span class="font-normal text-slate-400">({{ selectedArchive.achievement_histories.length }})</span></p><div v-if="selectedArchive.achievement_histories.length" class="mt-2 space-y-2"><div v-for="item in selectedArchive.achievement_histories" :key="item.id" class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"><div><p class="text-xs font-semibold text-slate-700">{{ item.award_name }}</p><p class="text-[10px] text-slate-500">{{ item.achievement_level_label }} · {{ item.provider_institution }} · {{ item.year_acquired }}</p></div><a v-if="item.url" :href="item.url" target="_blank" rel="noopener noreferrer" class="text-xs font-semibold text-blue-700 hover:underline">Lihat berkas</a></div></div><p v-else class="mt-1 text-[11px] text-slate-400">Belum ada penghargaan disetujui.</p></div>
              <div class="px-4 py-3"><p class="text-xs font-semibold text-slate-800">SKP <span class="font-normal text-slate-400">({{ selectedArchive.performance_histories.length }} tahun)</span></p><div v-if="selectedArchive.performance_histories.length" class="mt-2 space-y-2"><details v-for="item in selectedArchive.performance_histories" :key="item.id" class="rounded-lg border border-slate-200"><summary class="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2"><span class="text-xs font-semibold text-slate-700">SKP Tahun {{ item.evaluation_year }} · {{ item.organization_performance_rating }}</span><span class="text-[10px] text-blue-600">Lihat rincian</span></summary><div class="grid gap-3 border-t border-slate-100 p-3 sm:grid-cols-2"><p class="text-[11px] text-slate-600">Jabatan: {{ item.employee_position || '—' }}<br />Unit kerja: {{ item.agency_name || '—' }}<br />Rating hasil kerja: {{ item.work_result_rating || '—' }}</p><div><p class="mb-1 text-[11px] font-semibold text-slate-700">Rincian hasil kerja</p><ul class="list-inside list-disc space-y-1 text-[11px] text-slate-600"><li v-for="(work, workIndex) in parseArray(item.work_result_items)" :key="workIndex">{{ work.work_plan }}<span v-if="work.individual_performance_indicator"> · {{ work.individual_performance_indicator }}</span></li></ul><p class="mb-1 mt-2 text-[11px] font-semibold text-slate-700">Perilaku kerja</p><ul class="list-inside list-disc space-y-1 text-[11px] text-slate-600"><li v-for="(behavior, behaviorIndex) in parseArray(item.work_behavior_items)" :key="behaviorIndex">{{ behavior.behavior_type }}<span v-if="behavior.continuous_feedback"> · {{ behavior.continuous_feedback }}</span></li></ul></div></div></details></div><p v-else class="mt-1 text-[11px] text-slate-400">Belum ada penilaian tahunan.</p></div>
            </div>
          </section>
        </div>
      </section>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { Archive, Award, Eye, FileText, RefreshCw, Search, X } from "lucide-vue-next";
import AdminLayout from "@/layout/adminlayout.vue";
import { useAuth } from "@/composables/useAuth";
import { getAllPppkArchivesForAdmin } from "@/api/pppk-documents.api";

type ArchiveRecord = {
  user: { id: number; name: string; username: string; email: string; is_active: boolean };
  pppk_documents: any[]; education_histories: any[]; certificate_histories: any[];
  achievement_histories: any[]; performance_histories: any[];
};

const { logout } = useAuth();
const archives = ref<ArchiveRecord[]>([]);
const selectedArchive = ref<ArchiveRecord | null>(null);
const searchText = ref("");
const loading = ref(false);
const error = ref("");
const mainDocumentTypes = ["Daftar Riwayat Hidup", "Persetujuan Teknis NI PPPK", "SK Calon PPPK", "SK PPPK", "Surat Pernyataan Rencana Penempatan", "Kontrak"];
const trainingFor = (archive: ArchiveRecord) => archive.certificate_histories.filter((item) => Number(item.certificate_type) === 0 || String(item.certificate_type_label || "").toLowerCase() === "training");
const mainCategories = (archive: ArchiveRecord) => [
  ...mainDocumentTypes.map((label) => ({ label, items: archive.pppk_documents.filter((item) => String(item.document_type_label || "").toLowerCase() === label.toLowerCase()) })),
  { label: "Diklat", items: trainingFor(archive) },
  { label: "Pendidikan", items: archive.education_histories },
];
const mainCompleted = (archive: ArchiveRecord) => mainCategories(archive).filter((category) => category.items.length > 0).length;
const mainCompletion = (archive: ArchiveRecord) => Math.round(mainCompleted(archive) / 8 * 100);
const filteredArchives = computed(() => {
  const search = searchText.value.trim().toLocaleLowerCase("id-ID");
  return archives.value.filter(({ user }) => !search || [user.name, user.username, user.email].some((value) => String(value || "").toLocaleLowerCase("id-ID").includes(search)));
});
const averageMainCompletion = computed(() => archives.value.length ? Math.round(archives.value.reduce((total, archive) => total + mainCompletion(archive), 0) / archives.value.length) : 0);
const fullyCompleteCount = computed(() => archives.value.filter((archive) => mainCompleted(archive) === 8).length);
const totalFiles = computed(() => archives.value.reduce((sum, archive) => sum + archive.pppk_documents.length + archive.education_histories.length + trainingFor(archive).length + archive.achievement_histories.length, 0));
const fileUrl = (item: any) => item.url || "";
const fileLabel = (item: any, index: number) => item.file_path?.split(/[\\/]/).pop() || item.certificate_name || item.institution_name || item.award_name || `Berkas ${index + 1}`;
const parseArray = (value: unknown): any[] => {
  while (typeof value === "string") { try { value = JSON.parse(value); } catch { return []; } }
  return Array.isArray(value) ? value : [];
};
const loadArchives = async () => {
  loading.value = true;
  error.value = "";
  try {
    const response = await getAllPppkArchivesForAdmin();
    const payload = response.data?.data ?? response.data;
    archives.value = Array.isArray(payload?.employees) ? payload.employees : [];
  } catch (cause: any) {
    error.value = cause.response?.data?.message || "Gagal memuat arsip PPPK pegawai.";
  } finally { loading.value = false; }
};
onMounted(loadArchives);
</script>
