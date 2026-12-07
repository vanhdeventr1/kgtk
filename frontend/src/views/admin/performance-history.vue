<template>
  <AdminLayout :active-menu="'kinerja-tahunan'" @logout="logout">
    <div class="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Riwayat Kinerja Tahunan</h1>
          <p class="mt-1 text-sm text-slate-500">Penilaian kinerja tahunan. Data pegawai diambil otomatis dari profil.</p>
        </div>
        <button type="button" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700" @click="openForm">
          + Input Penilaian Kinerja
        </button>
      </header>

      <section class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <article class="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3">
          <p class="text-xs font-medium text-slate-500">Total Penilaian</p>
          <p class="mt-1 text-xl font-bold text-slate-900">{{ assessments.length }} <span class="text-xs font-medium text-slate-500">penilaian</span></p>
        </article>
        <article class="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p class="text-xs font-medium text-slate-500">Pegawai Dinilai</p>
          <p class="mt-1 text-xl font-bold text-slate-900">{{ assessedEmployeeCount }} <span class="text-xs font-medium text-slate-500">pegawai</span></p>
        </article>
        <article class="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p class="text-xs font-medium text-slate-500">Tahun Penilaian</p>
          <p class="mt-1 text-xl font-bold text-slate-900">{{ assessmentYearSummary }}</p>
        </article>
      </section>

      <p v-if="error" role="alert" class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>
      <p v-if="notice" role="status" class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{{ notice }}</p>

      <section class="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1.5fr)_minmax(160px,0.7fr)_minmax(190px,0.8fr)_auto]">
        <label class="relative">
          <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <span class="sr-only">Cari penilaian</span>
          <input v-model.trim="searchText" type="search" placeholder="Cari nama, NIP, atau jabatan..." class="filter-control pl-9" />
        </label>
        <label>
          <span class="sr-only">Filter tahun</span>
          <select v-model="selectedYear" class="filter-control"><option value="all">Semua Tahun</option><option v-for="year in assessmentYearOptions" :key="year" :value="String(year)">{{ year }}</option></select>
        </label>
        <label>
          <span class="sr-only">Filter capaian kinerja</span>
          <select v-model="selectedRating" class="filter-control"><option value="all">Semua Capaian</option><option v-for="rating in ratingOptions" :key="rating" :value="rating">{{ rating }}</option></select>
        </label>
        <button type="button" class="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-blue-700" @click="resetFilters">Reset filter</button>
      </section>

      <section class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table class="w-full min-w-[1050px] text-left text-xs">
          <thead class="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-400">
            <tr>
              <th class="px-4 py-3">No</th><th class="px-4 py-3">Tahun Penilaian</th><th class="px-4 py-3">Nama Pegawai</th><th class="px-4 py-3">Jabatan Pegawai</th><th class="px-4 py-3">Capaian Kinerja Organisasi</th><th class="px-4 py-3">Rincian Hasil & Perilaku</th><th class="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="(assessment, index) in filteredAssessments" :key="assessment.id" class="text-slate-700 hover:bg-slate-50/70">
              <td class="px-4 py-3">{{ index + 1 }}</td>
              <td class="px-4 py-3">{{ assessment.evaluation_year }}</td>
              <td class="px-4 py-3 font-semibold">{{ assessment.employee_name }}<span class="mt-1 block font-normal text-slate-400">NIP. {{ assessment.employee_nip }}</span></td>
              <td class="px-4 py-3">{{ assessment.employee_position }}</td>
              <td class="px-4 py-3">{{ assessment.organization_performance_rating }}</td>
              <td class="px-4 py-3">{{ parseArray(assessment.work_result_items).length }} Hasil Kerja · {{ parseArray(assessment.work_behavior_items).length }} Perilaku Kerja</td>
              <td class="px-4 py-3">
                <div class="flex justify-center gap-1.5">
                  <button type="button" class="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-blue-300 hover:text-blue-700" title="Lihat penilaian" aria-label="Lihat penilaian" @click="viewAssessment(assessment)"><Eye class="h-3.5 w-3.5" /></button>
                  <button type="button" class="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-blue-300 hover:text-blue-700" title="Edit penilaian" aria-label="Edit penilaian" @click="editAssessment(assessment)"><Pencil class="h-3.5 w-3.5" /></button>
                  <button type="button" class="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600 disabled:cursor-wait disabled:opacity-50" title="Hapus penilaian" aria-label="Hapus penilaian" :disabled="deletingId === assessment.id" @click="removeAssessment(assessment)"><Trash2 class="h-3.5 w-3.5" /></button>
                </div>
              </td>
            </tr>
            <tr v-if="!loading && filteredAssessments.length === 0"><td colspan="7" class="px-4 py-12 text-center text-slate-500">{{ assessments.length ? 'Tidak ada penilaian yang cocok dengan filter.' : 'Belum ada penilaian tahunan.' }}</td></tr>
            <tr v-if="loading"><td colspan="7" class="px-4 py-12 text-center text-slate-500">Memuat penilaian...</td></tr>
          </tbody>
        </table>
      </section>
    </div>

    <div v-if="viewingAssessment" class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 p-3 sm:p-6" @click.self="viewingAssessment = null">
      <section class="my-auto max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <header class="sticky top-0 flex items-start justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div><span class="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">Penilaian Tahunan {{ viewingAssessment.evaluation_year }}</span><h2 class="mt-2 text-lg font-bold text-slate-900">{{ viewingAssessment.employee_name }}</h2><p class="mt-1 text-xs text-slate-500">NIP. {{ viewingAssessment.employee_nip }} · {{ viewingAssessment.employee_position }}</p></div>
          <button type="button" class="rounded-lg px-2 py-1 text-lg text-slate-400 hover:bg-slate-100" aria-label="Tutup" @click="viewingAssessment = null">×</button>
        </header>
        <div class="space-y-5 p-4 sm:p-6">
          <dl class="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div><dt class="text-xs text-slate-500">Instansi</dt><dd class="mt-1 font-semibold">{{ viewingAssessment.agency_name }}</dd></div>
            <div><dt class="text-xs text-slate-500">Pangkat / Golongan</dt><dd class="mt-1 font-semibold">{{ viewingAssessment.rank_type_label }}</dd></div>
            <div><dt class="text-xs text-slate-500">Periode Penilaian</dt><dd class="mt-1 font-semibold">{{ viewingAssessment.period_start_date }} – {{ viewingAssessment.period_end_date }}</dd></div>
            <div><dt class="text-xs text-slate-500">Capaian Kinerja Organisasi</dt><dd class="mt-1 font-semibold">{{ viewingAssessment.organization_performance_rating }}</dd></div>
            <div><dt class="text-xs text-slate-500">Rating Hasil Kerja</dt><dd class="mt-1 font-semibold">{{ viewingAssessment.work_result_rating }}</dd></div>
            <div><dt class="text-xs text-slate-500">Pola Distribusi</dt><dd class="mt-1 font-semibold">{{ viewingAssessment.distribution_pattern || '—' }}</dd></div>
          </dl>
          <section>
            <h3 class="mb-2 text-sm font-bold text-slate-800">Rincian Hasil Kerja</h3>
            <div class="space-y-2">
              <article v-for="(item, index) in parseArray(viewingAssessment.work_result_items)" :key="index" class="rounded-xl border border-slate-200 p-3">
                <p class="text-xs font-semibold text-blue-700">{{ item.category }} · {{ item.work_plan }}</p>
                <dl class="mt-2 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2"><div><dt class="text-slate-400">Indikator</dt><dd>{{ item.individual_performance_indicator }}</dd></div><div><dt class="text-slate-400">Target</dt><dd>{{ item.target }}</dd></div><div><dt class="text-slate-400">Perspektif</dt><dd>{{ item.perspective }}</dd></div><div><dt class="text-slate-400">Realisasi / Bukti</dt><dd>{{ item.realization_evidence }}</dd></div><div class="sm:col-span-2"><dt class="text-slate-400">Umpan Balik</dt><dd>{{ item.continuous_feedback }}</dd></div></dl>
              </article>
            </div>
          </section>
          <section>
            <h3 class="mb-2 text-sm font-bold text-slate-800">Perilaku Kerja</h3>
            <div class="grid grid-cols-1 gap-2 md:grid-cols-2">
              <article v-for="(item, index) in parseArray(viewingAssessment.work_behavior_items)" :key="index" class="rounded-xl border border-slate-200 p-3 text-xs"><p class="font-semibold text-blue-700">{{ item.behavior_type }}</p><p class="mt-2"><span class="text-slate-400">Ekspektasi:</span> {{ item.leader_expectation }}</p><p class="mt-1"><span class="text-slate-400">Umpan balik:</span> {{ item.continuous_feedback }}</p></article>
            </div>
          </section>
        </div>
        <footer class="sticky bottom-0 flex justify-end border-t border-slate-100 bg-white px-5 py-3"><button type="button" class="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50" @click="viewingAssessment = null">Tutup</button></footer>
      </section>
    </div>

    <div v-if="showForm" class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 p-3 sm:p-6" @click.self="closeForm">
      <form class="my-auto flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" @submit.prevent="submit">
        <header class="flex items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div><span class="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">Riwayat Kinerja Tahunan</span><h2 class="mt-2 text-lg font-bold text-slate-900">{{ editingId ? 'Edit Penilaian Kinerja' : 'Input Penilaian Kinerja' }} (Admin HRD)</h2></div>
          <button type="button" class="rounded-lg px-2 py-1 text-lg text-slate-400 hover:bg-slate-100" aria-label="Tutup" @click="closeForm">×</button>
        </header>

        <div class="space-y-5 overflow-y-auto p-4 sm:p-6">
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label class="field"><span>Pegawai <b>*</b></span><select v-model.number="form.user_id" required :disabled="!!editingId"><option :value="0" disabled>Pilih pegawai</option><option v-for="employee in employees" :key="employee.id" :value="employee.id">{{ employee.employee_history?.name || employee.name }} (NIP. {{ employee.employee_history?.nip || 'belum tersedia' }})</option></select></label>
            <label class="field"><span>Tahun Penilaian <b>*</b></span><input v-model.number="form.evaluation_year" type="number" min="1900" max="2100" required :readonly="!editingId" :class="!editingId ? 'bg-slate-50 text-slate-500' : ''" @change="syncYearDates"><small v-if="!editingId" class="text-[11px] text-slate-400">Otomatis mengikuti tahun berjalan.</small></label>
            <label class="field"><span>Tanggal Mulai Periode <b>*</b></span><input v-model="form.period_start_date" type="date" required></label>
            <label class="field"><span>Tanggal Akhir Periode <b>*</b></span><input v-model="form.period_end_date" type="date" required></label>
          </div>

          <section v-if="selectedEmployee" class="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <p class="mb-3 text-xs font-semibold text-blue-800">Data pegawai terisi otomatis dari profil pegawai</p>
            <dl class="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div><dt class="text-xs text-slate-500">Nama Pegawai · NIP</dt><dd class="mt-1 font-semibold text-slate-800">{{ selectedEmployee.employee_history?.name || selectedEmployee.name }} <span class="font-normal">· {{ selectedEmployee.employee_history?.nip || 'NIP belum diisi' }}</span></dd></div>
              <div><dt class="text-xs text-slate-500">Instansi / Unit Kerja</dt><dd class="mt-1 font-semibold text-slate-800">{{ selectedEmployee.work_unit?.unit_name || 'Unit kerja belum diisi' }}</dd></div>
              <div><dt class="text-xs text-slate-500">Pangkat / Golongan</dt><dd class="mt-1 font-semibold text-slate-800">{{ selectedEmployee.employee_history?.rank_type_label || 'Pangkat belum diisi' }}</dd></div>
              <div><dt class="text-xs text-slate-500">Jabatan Pegawai</dt><dd class="mt-1 font-semibold text-slate-800">{{ selectedEmployee.position_assignment?.position_name || 'Jabatan belum disetujui' }}</dd></div>
            </dl>
          </section>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label class="field md:col-span-2"><span>Capaian Kinerja Organisasi <b>*</b></span><select v-model="form.organization_performance_rating" required><option value="" disabled>Pilih capaian</option><option v-for="rating in finalRatings" :key="rating" :value="rating">{{ rating }}</option></select></label>
            <label class="field md:col-span-2"><span>Pola Distribusi</span><textarea v-model="form.distribution_pattern" rows="2" placeholder="Deskripsi pola distribusi kinerja"></textarea></label>
          </div>

          <section class="space-y-3">
            <div class="flex items-center justify-between"><h3 class="text-sm font-bold text-slate-800">Rincian Hasil Kerja <b class="text-red-500">*</b></h3><button type="button" class="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100" @click="addWorkItem">+ Tambah Rincian</button></div>
            <article v-for="(item, index) in form.work_result_items" :key="index" class="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
              <p class="text-xs font-semibold text-blue-700 sm:col-span-2">Rincian Hasil Kerja #{{ index + 1 }} <button v-if="form.work_result_items.length > 1" type="button" class="ml-2 text-red-600" @click="form.work_result_items.splice(index, 1)">Hapus</button></p>
              <label class="field"><span>Kategori <b>*</b></span><select v-model="item.category"><option value="UTAMA">UTAMA</option><option value="TAMBAHAN">TAMBAHAN</option></select></label>
              <label class="field"><span>Perspektif <b>*</b></span><input v-model="item.perspective" required></label>
              <label class="field"><span>Rencana Hasil Kerja <b>*</b></span><input v-model="item.work_plan" required></label>
              <label class="field"><span>Indikator Kinerja Individu <b>*</b></span><input v-model="item.individual_performance_indicator" required></label>
              <label class="field"><span>Target <b>*</b></span><input v-model="item.target" required></label>
              <label class="field"><span>Realisasi berdasarkan bukti dukung <b>*</b></span><input v-model="item.realization_evidence" required></label>
              <label class="field sm:col-span-2"><span>Umpan Balik Berkelanjutan <b>*</b></span><textarea v-model="item.continuous_feedback" rows="2" required></textarea></label>
            </article>
            <label class="field max-w-sm"><span>Rating Hasil Kerja <b>*</b></span><select v-model="form.work_result_rating" required><option value="" disabled>Pilih rating</option><option v-for="rating in workRatings" :key="rating" :value="rating">{{ rating }}</option></select></label>
          </section>

          <section class="space-y-3">
            <h3 class="text-sm font-bold text-slate-800">Perilaku Kerja <b class="text-red-500">*</b></h3>
            <article v-for="item in form.work_behavior_items" :key="item.behavior_type" class="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
              <p class="text-xs font-semibold text-blue-700 sm:col-span-2">{{ item.behavior_type }}</p>
              <label class="field"><span>Ekspektasi Khusus Pimpinan <b>*</b></span><textarea v-model="item.leader_expectation" rows="2" required></textarea></label>
              <label class="field"><span>Umpan Balik Berkelanjutan <b>*</b></span><textarea v-model="item.continuous_feedback" rows="2" required></textarea></label>
            </article>
          </section>
          <p v-if="formError" role="alert" class="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{{ formError }}</p>
        </div>

        <footer class="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-4 sm:px-6">
          <button type="button" class="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600" @click="closeForm">Batal</button>
          <button type="submit" :disabled="saving || !canSubmit" class="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{{ saving ? 'Menyimpan...' : 'Simpan Penilaian' }}</button>
        </footer>
      </form>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { Eye, Pencil, Search, Trash2 } from "lucide-vue-next";
import AdminLayout from "@/layout/adminlayout.vue";
import { useAuth } from "@/composables/useAuth";
import { getUsers } from "@/api/users.api";
import { createPerformanceHistory, deletePerformanceHistory, getPerformanceHistories, updatePerformanceHistory } from "@/api/performance-history.api";

const { logout } = useAuth();
const assessments = ref<any[]>([]);
const employees = ref<any[]>([]);
const loading = ref(false);
const saving = ref(false);
const showForm = ref(false);
const error = ref("");
const notice = ref("");
const formError = ref("");
const editingId = ref<number | null>(null);
const viewingAssessment = ref<any | null>(null);
const deletingId = ref<number | null>(null);
const searchText = ref("");
const selectedYear = ref("all");
const selectedRating = ref("all");
const currentYear = new Date().getFullYear();
const behaviorTypes = ["Berorientasi Pelayanan", "Akuntabel", "Kompeten", "Harmonis", "Loyal", "Adaptif"];
const finalRatings = ["Sangat Kurang", "Kurang", "Butuh Perbaikan", "Baik", "Istimewa"];
const workRatings = ["Di Bawah Ekspektasi", "Sesuai Ekspektasi", "Di Atas Ekspektasi"];
const blankWorkItem = () => ({ category: "UTAMA", work_plan: "", individual_performance_indicator: "", target: "", perspective: "", realization_evidence: "", continuous_feedback: "" });
const blankBehaviorItems = () => behaviorTypes.map((behavior_type) => ({ behavior_type, leader_expectation: "", continuous_feedback: "" }));
const form = reactive({ user_id: 0, evaluation_year: currentYear, period_start_date: `${currentYear}-01-01`, period_end_date: `${currentYear}-12-31`, organization_performance_rating: "", distribution_pattern: "", work_result_items: [blankWorkItem()], work_result_rating: "", work_behavior_items: blankBehaviorItems() });
const selectedEmployee = computed(() => employees.value.find((employee) => Number(employee.id) === Number(form.user_id)) || null);
const assessedEmployeeCount = computed(() => new Set(assessments.value.map((assessment) => assessment.user_id)).size);
const assessmentYearSummary = computed(() => {
  const years = [...new Set(assessments.value.map((assessment) => Number(assessment.evaluation_year)).filter(Number.isFinite))].sort((a, b) => a - b);
  if (!years.length) return "Belum ada";
  return years.length === 1 ? String(years[0]) : `${years[0]}–${years[years.length - 1]}`;
});
const assessmentYearOptions = computed(() => [...new Set(assessments.value.map((assessment) => Number(assessment.evaluation_year)).filter(Number.isFinite))].sort((a, b) => b - a));
const ratingOptions = computed(() => [...new Set(assessments.value.map((assessment) => String(assessment.organization_performance_rating || "")).filter(Boolean))].sort());
const filteredAssessments = computed(() => {
  const query = searchText.value.trim().toLocaleLowerCase("id-ID");
  return assessments.value.filter((assessment) => {
    const matchesQuery = !query || [assessment.employee_name, assessment.employee_nip, assessment.employee_position]
      .some((value) => String(value || "").toLocaleLowerCase("id-ID").includes(query));
    const matchesYear = selectedYear.value === "all" || String(assessment.evaluation_year) === selectedYear.value;
    const matchesRating = selectedRating.value === "all" || String(assessment.organization_performance_rating) === selectedRating.value;
    return matchesQuery && matchesYear && matchesRating;
  });
});
const parseArray = (value: unknown): any[] => {
  while (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  return Array.isArray(value) ? value : [];
};
const canSubmit = computed(() => {
  const employee = selectedEmployee.value;
  return !!employee?.employee_history?.nip && Number.isInteger(Number(employee.employee_history?.rank_type)) && !!employee?.work_unit?.unit_name && !!employee?.position_assignment?.position_name;
});
const resetFilters = () => { searchText.value = ""; selectedYear.value = "all"; selectedRating.value = "all"; };

const loadData = async () => {
  loading.value = true;
  error.value = "";
  try {
    const [userResponse, assessmentResponse] = await Promise.all([getUsers({ limit: 500 }), getPerformanceHistories()]);
    employees.value = (userResponse.data?.data?.users || []).filter((employee: any) => employee.employee_history);
    assessments.value = assessmentResponse.data?.data?.performance_histories || [];
  } catch (cause: any) {
    error.value = cause.response?.data?.message || "Gagal memuat data penilaian dan pegawai.";
  } finally {
    loading.value = false;
  }
};
const syncYearDates = () => {
  const year = Number(form.evaluation_year);
  if (year >= 1900 && year <= 2100) {
    form.period_start_date = `${year}-01-01`;
    form.period_end_date = `${year}-12-31`;
  }
};
const addWorkItem = () => form.work_result_items.push(blankWorkItem());
const resetForm = () => {
  form.user_id = 0;
  form.evaluation_year = currentYear;
  form.period_start_date = `${currentYear}-01-01`;
  form.period_end_date = `${currentYear}-12-31`;
  form.organization_performance_rating = "";
  form.distribution_pattern = "";
  form.work_result_items = [blankWorkItem()];
  form.work_result_rating = "";
  form.work_behavior_items = blankBehaviorItems();
  formError.value = "";
};
const openForm = () => { resetForm(); editingId.value = null; showForm.value = true; };
const dateInputValue = (value: unknown) => {
  if (!value) return "";
  const text = String(value);
  return text.length >= 10 ? text.slice(0, 10) : text;
};
const editAssessment = (assessment: any) => {
  resetForm();
  editingId.value = Number(assessment.id);
  form.user_id = Number(assessment.user_id);
  form.evaluation_year = Number(assessment.evaluation_year);
  form.period_start_date = dateInputValue(assessment.period_start_date);
  form.period_end_date = dateInputValue(assessment.period_end_date);
  form.organization_performance_rating = assessment.organization_performance_rating || "";
  form.distribution_pattern = assessment.distribution_pattern || "";
  form.work_result_items = parseArray(assessment.work_result_items).map((item: any) => ({ ...item }));
  if (!form.work_result_items.length) form.work_result_items = [blankWorkItem()];
  form.work_result_rating = assessment.work_result_rating || "";
  form.work_behavior_items = parseArray(assessment.work_behavior_items).map((item: any) => ({ ...item }));
  showForm.value = true;
};
const viewAssessment = (assessment: any) => { viewingAssessment.value = assessment; };
const removeAssessment = async (assessment: any) => {
  if (!window.confirm(`Hapus penilaian tahun ${assessment.evaluation_year} untuk ${assessment.employee_name}?`)) return;
  deletingId.value = Number(assessment.id);
  error.value = "";
  try {
    await deletePerformanceHistory(Number(assessment.id));
    notice.value = "Penilaian berhasil dihapus.";
    await loadData();
  } catch (cause: any) {
    error.value = cause.response?.data?.message || "Gagal menghapus penilaian.";
  } finally {
    deletingId.value = null;
  }
};
const closeForm = () => { showForm.value = false; };
const submit = async () => {
  if (!selectedEmployee.value) {
    formError.value = "Pilih pegawai terlebih dahulu.";
    return;
  }
  saving.value = true;
  formError.value = "";
  try {
    const payload = {
      evaluation_year: Number(form.evaluation_year),
      period_start_date: form.period_start_date,
      period_end_date: form.period_end_date,
      organization_performance_rating: form.organization_performance_rating,
      distribution_pattern: form.distribution_pattern || null,
      work_result_items: form.work_result_items,
      work_result_rating: form.work_result_rating,
      work_behavior_items: form.work_behavior_items,
    };
    if (editingId.value) await updatePerformanceHistory(editingId.value, payload);
    else await createPerformanceHistory({ user_id: form.user_id, ...payload });
    closeForm();
    notice.value = editingId.value ? "Penilaian kinerja tahunan berhasil diperbarui." : "Penilaian kinerja tahunan berhasil disimpan dan notifikasi dikirim ke pegawai.";
    editingId.value = null;
    await loadData();
  } catch (cause: any) {
    formError.value = cause.response?.data?.message || "Gagal menyimpan penilaian kinerja.";
  } finally {
    saving.value = false;
  }
};

onMounted(loadData);
</script>

<style scoped>
.field { display: flex; min-width: 0; flex-direction: column; gap: .4rem; }
.field > span { color: #475569; font-size: .75rem; font-weight: 600; }
.field b { color: #ef4444; }
.field input, .field select, .field textarea { width: 100%; border: 1px solid #dbe3ef; border-radius: .65rem; background: #fff; padding: .65rem .75rem; color: #334155; font-size: .8rem; outline: none; }
.field input:focus, .field select:focus, .field textarea:focus { border-color: #60a5fa; box-shadow: 0 0 0 3px #eff6ff; }
.filter-control { width: 100%; border: 1px solid #e2e8f0; border-radius: .5rem; background: #fff; padding: .625rem .75rem; color: #475569; font-size: .875rem; outline: none; }
.filter-control:focus { border-color: #60a5fa; }
</style>
