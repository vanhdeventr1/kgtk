<template>
  <AdminLayout :active-menu="'pegawai'" @logout="logout">
    <div class="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <header class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <RouterLink to="/admin/users" class="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50" aria-label="Kembali ke data pegawai">
            <ArrowLeft class="h-4 w-4" />
          </RouterLink>
          <div>
            <p class="text-xs font-medium text-blue-700">Profil Pegawai</p>
            <h1 class="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{{ profile?.employee_history?.name || profile?.user?.name || 'Memuat profil...' }}</h1>
            <p class="mt-1 text-xs text-slate-500">{{ profile?.employee_history?.nip ? `NIP. ${profile.employee_history.nip}` : profile?.user?.email }}</p>
          </div>
        </div>
        <span v-if="profile?.user" class="rounded-full px-3 py-1.5 text-xs font-semibold" :class="profile.user.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'">
          {{ profile.user.is_active ? 'Akun Aktif' : 'Akun Nonaktif' }}
        </span>
      </header>

      <p class="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-800">
        Riwayat pada tab ini hanya menampilkan versi yang sudah disetujui. Pengajuan yang masih menunggu persetujuan, ditolak, atau perlu diperbaiki tidak ditampilkan sebagai data profil.
      </p>
      <p v-if="error" role="alert" class="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>

      <section v-if="profile" class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <nav class="flex gap-1 overflow-x-auto border-b border-slate-200 p-2" aria-label="Bagian profil pegawai">
          <button v-for="item in tabs" :key="item.key" type="button" class="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition" :class="activeTab === item.key ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'" @click="activeTab = item.key">
            {{ item.label }}
            <span v-if="item.key !== 'employee'" class="ml-1 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">{{ recordsFor(item.key).length }}</span>
          </button>
        </nav>

        <div class="p-4 sm:p-6">
          <div v-if="activeTab === 'employee'" class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <div v-for="[key, value] in employeeFields" :key="key" class="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <p class="text-xs text-slate-500">{{ labelFor(key) }}</p>
              <p class="mt-1 break-words text-sm font-semibold text-slate-800">{{ employeeValue(key, value) }}</p>
            </div>
            <div class="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <p class="text-xs text-slate-500">Unit Kerja</p>
              <p class="mt-1 break-words text-sm font-semibold text-slate-800">{{ profile.work_unit?.unit_name || 'Belum ditentukan' }}</p>
            </div>
            <div v-if="!profile.employee_history" class="col-span-full rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
              Pegawai ini belum mengisi riwayat kepegawaian.
            </div>
          </div>

          <div v-else-if="currentRecords.length" class="grid grid-cols-1 gap-3 xl:grid-cols-2">
            <article v-for="(record, index) in currentRecords" :key="record.id || index" class="rounded-xl border border-slate-200 p-4">
              <div class="mb-3 flex items-start justify-between gap-3">
                <h2 class="font-semibold text-slate-900">{{ recordTitle(record) }}</h2>
                <span class="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">Disetujui</span>
              </div>
              <dl class="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                <template v-for="[key, value] in recordFields(record)" :key="key">
                  <div class="min-w-0 border-t border-slate-100 pt-2">
                    <dt class="text-xs text-slate-500">{{ labelFor(key) }}</dt>
                    <dd v-if="isLinkField(key, value)" class="mt-0.5 truncate text-sm font-medium text-blue-700">
                      <a :href="String(value)" target="_blank" rel="noopener noreferrer">Buka dokumen</a>
                    </dd>
                    <dd v-else class="mt-0.5 whitespace-pre-line break-words text-sm font-medium text-slate-800">{{ displayValue(value, key) }}</dd>
                  </div>
                </template>
              </dl>
            </article>
          </div>
          <div v-else-if="activeTab !== 'employee'" class="rounded-xl border border-dashed border-slate-300 px-5 py-14 text-center">
            <FileText class="mx-auto h-8 w-8 text-slate-300" />
            <p class="mt-3 text-sm font-semibold text-slate-700">Belum ada data yang disetujui</p>
            <p class="mt-1 text-xs text-slate-500">Data pending atau revisi dapat dilihat dari menu Verifikasi Perubahan.</p>
          </div>
        </div>
      </section>
      <div v-else-if="loading" class="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Memuat profil pegawai...</div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { ArrowLeft, FileText } from "lucide-vue-next";
import AdminLayout from "@/layout/adminlayout.vue";
import { useAuth } from "@/composables/useAuth";
import { getAdminUserProfile } from "@/api/users.api";

const route = useRoute();
const { logout } = useAuth();
const profile = ref<any>(null);
const loading = ref(true);
const error = ref("");
const activeTab = ref("employee");

const tabs = [
  { key: "employee", label: "Pegawai" },
  { key: "family_histories", label: "Keluarga" },
  { key: "education_histories", label: "Pendidikan" },
  { key: "certificate_histories", label: "Sertifikat" },
  { key: "profession_histories", label: "Profesi" },
  { key: "achievement_histories", label: "Prestasi" },
  { key: "organization_histories", label: "Organisasi" },
  { key: "position_assignments", label: "Jabatan" },
  { key: "work_assignments", label: "Penugasan" },
  { key: "performance_histories", label: "Kinerja Tahunan" },
  { key: "periodic_performance_histories", label: "Kinerja Periodik" },
  { key: "pppk_documents", label: "Arsip PPPK" },
];

const employeeFields = computed(() => {
  if (!profile.value?.employee_history) return [];
  const excluded = new Set([
    "id", "user_id", "work_unit_id", "created_at", "updated_at", "deleted_at",
    "gender_label", "marital_status_label", "rank_type_label",
    "employment_type_label", "employment_status_label",
  ]);
  return Object.entries(profile.value.employee_history).filter(([key]) => !excluded.has(key));
});

const normalizeRecord = (record: unknown): Record<string, any> | null => {
  let value = record;
  while (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return { data: value };
    }
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, any>;
  }
  return value === null || value === undefined ? null : { data: value };
};

const recordsFor = (key: string) =>
  (profile.value?.histories?.[key] ?? [])
    .map(normalizeRecord)
    .filter((record: Record<string, any> | null): record is Record<string, any> => record !== null);
const currentRecords = computed(() => recordsFor(activeTab.value));

const fieldLabels: Record<string, string> = {
  nik: "NIK", nip: "NIP", name: "Nama", gender: "Jenis Kelamin",
  birth_date: "Tanggal Lahir", birth_place: "Tempat Lahir", religion: "Agama",
  marital_status: "Status Pernikahan", rank_type: "Pangkat / Golongan",
  city: "Kota / Kabupaten", province: "Provinsi", subdistrict: "Kecamatan",
  address: "Alamat", postal_code: "Kode Pos", employment_type: "Jenis Kepegawaian",
  employment_status: "Status Kepegawaian", education_level: "Jenjang Pendidikan",
  institution_name: "Nama Institusi Pendidikan", institution: "Institusi", major: "Jurusan / Program Studi",
  graduation_year: "Tanggal / Tahun Lulus", front_title: "Gelar Depan", back_title: "Gelar Belakang",
  certificate_name: "Nama Sertifikat", certificate_type: "Jenis Sertifikat", certificate_number: "Nomor Sertifikat",
  organizer: "Penyelenggara", issued_date: "Tanggal Terbit", expired_date: "Tanggal Kedaluwarsa",
  issued_place: "Tempat Terbit", score: "Nilai", note: "Catatan", certificate_date: "Tanggal Sertifikat",
  organization_name: "Nama Organisasi", organization_no: "Nomor Organisasi", organization_type: "Jenis Organisasi",
  organization_position: "Jabatan dalam Organisasi", position_name: "Nama Jabatan", position_type: "Jenis Jabatan",
  position_assignment_type: "Kategori Jabatan", position_date: "Tanggal Jabatan", start_date: "Tanggal Mulai", end_date: "Tanggal Selesai",
  work_unit_id: "Unit Kerja", relationship_status: "Hubungan Keluarga", full_name: "Nama Lengkap",
  occupation: "Pekerjaan", award_name: "Nama Penghargaan", achievement_level: "Tingkat Penghargaan",
  achievement_group: "Kelompok Penghargaan", achievement_type: "Jenis Penghargaan", provider_institution: "Instansi Pemberi",
  number_sk: "Nomor Surat Keputusan", year_acquired: "Tahun Perolehan", profession_name: "Nama Profesi",
  profession_classification: "Klasifikasi Profesi", document_type: "Jenis Dokumen", url: "Dokumen",
  file_path: "Lokasi Berkas", evaluation_year: "Tahun Penilaian", assessment_year: "Tahun Penilaian",
  assessment_period_type: "Periode Penilaian", period_start_date: "Tanggal Mulai Periode", period_end_date: "Tanggal Akhir Periode",
  agency_name: "Nama Instansi", employee_name: "Nama Pegawai", employee_nip: "NIP Pegawai",
  employee_position: "Jabatan Pegawai", distribution_pattern: "Pola Distribusi", work_result_items: "Rincian Hasil Kerja",
  work_result_rating: "Penilaian Hasil Kerja", work_behavior_items: "Rincian Perilaku Kerja",
  organization_performance_rating: "Predikat Kinerja Organisasi", work_behavior_rating: "Penilaian Perilaku Kerja",
  final_performance_rating: "Predikat Kinerja Akhir", work_plan: "Rencana Hasil Kerja",
  individual_performance_indicator: "Indikator Kinerja Individu", target: "Target", perspective: "Perspektif",
  realization_evidence: "Realisasi Berdasarkan Bukti Dukung", continuous_feedback: "Umpan Balik Berkelanjutan",
  behavior_type: "Perilaku Kerja", leader_expectation: "Ekspektasi Khusus Pimpinan",
  team_scope_type: "Cakupan Tim", role_in_team: "Peran dalam Tim", work_assignment_name: "Nama Penugasan",
  sk_number: "Nomor Surat Keputusan", sk_date: "Tanggal Surat Keputusan",
};
const labelFor = (key: string) => fieldLabels[key] || key.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const displayValue = (value: unknown, key?: string): string => {
  if (value === null || value === undefined || value === "") return "-";
  if (key === "gender" && typeof value === "string") {
    const gender = value.trim().toLocaleLowerCase("id-ID");
    if (["male", "laki-laki", "laki laki", "pria"].includes(gender)) return "Laki-laki";
    if (["female", "perempuan", "wanita"].includes(gender)) return "Perempuan";
    if (["others", "other", "lainnya"].includes(gender)) return "Lainnya";
  }
  const labels = enumLabels[key || ""];
  const numericValue = Number(value);
  if (labels && value !== null && value !== "" && Number.isInteger(numericValue)) {
    return labels[numericValue] ?? "Tidak diketahui";
  }
  if (Array.isArray(value)) {
    return value.map((item, index) => {
      if (item && typeof item === "object") {
        return `${index + 1}. ${Object.entries(item).map(([field, fieldValue]) => `${labelFor(field)}: ${displayValue(fieldValue, field)}`).join(" · ")}`;
      }
      return `${index + 1}. ${displayValue(item)}`;
    }).join("\n");
  }
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([field, fieldValue]) => `${labelFor(field)}: ${displayValue(fieldValue, field)}`)
      .join(" · ");
  }
  return String(value);
};
const enumLabels: Record<string, string[]> = {
  gender: ["Lainnya", "Perempuan", "Laki-laki"],
  marital_status: ["Belum Menikah", "Menikah", "Cerai", "Cerai Mati"],
  rank_type: [
    "Juru Muda (I/a)", "Juru Muda Tk. I (I/b)", "Juru (I/c)", "Juru Tk. I (I/d)",
    "Pengatur Muda (II/a)", "Pengatur Muda Tk. I (II/b)", "Pengatur (II/c)", "Pengatur Tk. I (II/d)",
    "Penata Muda (III/a)", "Penata Muda Tk. I (III/b)", "Penata (III/c)", "Penata Tk. I (III/d)",
    "Pembina (IV/a)", "Pembina Tk. I (IV/b)", "Pembina Utama Muda (IV/c)", "Pembina Utama Madya (IV/d)", "Pembina Utama (IV/e)",
    ...["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII"].map((grade) => `PPPK Golongan ${grade}`),
  ],
  employment_type: ["CPNS", "PNS", "PPPK"],
  employment_status: ["Aktif", "Pensiun", "Mengundurkan Diri", "Diberhentikan", "Cuti"],
  education_level: ["Tidak Ada Pendidikan", "SD", "SMP", "SMA", "SMK", "D1", "D2", "D3", "D4", "S1", "S2", "S3", "Profesi"],
  certificate_type: ["Pelatihan", "Profesional", "Kompetensi", "Akademik"],
  relationship_status: ["Ayah", "Ibu", "Pasangan", "Anak", "Saudara"],
  achievement_level: ["Instansi", "Kabupaten/Kota", "Provinsi", "Nasional", "Internasional"],
  achievement_group: ["Tanda Kehormatan", "Satyalancana Karya Satya", "Penghargaan Prestasi Kinerja", "Penghargaan Inovasi", "Penghargaan Lomba Kompetisi", "Penghargaan Lainnya"],
  achievement_type: ["Satyalancana Karya Satya 10 Tahun", "Satyalancana Karya Satya 20 Tahun", "Satyalancana Karya Satya 30 Tahun", "Satyalancana Pembangunan", "Satyalancana Kebaktian Sosial", "Satyalancana Wirakarya", "Bintang Jasa", "ASN Teladan", "ASN Berprestasi", "ASN Inovatif", "ASN Inspiratif", "Juara Kompetisi Kedinasan", "Penghargaan Pimpinan Instansi", "Lainnya"],
  organization_type: ["Anggota", "Pengurus Inti", "Pengurus Bidang"],
  position_type: ["Pelaksana Tugas", "Pelaksana Harian", "Penjabat", "Tugas Tambahan", "Definitif"],
  position_assignment_type: ["Jabatan Pimpinan Tinggi", "Jabatan Administrasi", "Jabatan Fungsional"],
  profession_classification: ["Pendidikan", "Kesehatan", "Teknik", "Ekonomi dan Keuangan", "Hukum", "Sosial dan Humaniora", "Pertanian dan Peternakan", "Lainnya"],
  team_scope_type: ["Internal Unit Kerja", "Lintas Unit Kerja", "Lintas Instansi"],
  role_in_team: ["Pengarah", "Ketua", "Sekretaris", "Anggota"],
  assessment_period_type: ["Triwulan I", "Triwulan II", "Triwulan III", "Triwulan IV", "Semester I", "Semester II"],
  final_performance_rating: ["Sangat Kurang", "Kurang", "Butuh Perbaikan", "Baik", "Istimewa"],
  organization_performance_rating: ["Sangat Kurang", "Kurang", "Butuh Perbaikan", "Baik", "Istimewa"],
  work_result_rating: ["Di Bawah Ekspektasi", "Sesuai Ekspektasi", "Di Atas Ekspektasi"],
  work_behavior_rating: ["Di Bawah Ekspektasi", "Sesuai Ekspektasi", "Di Atas Ekspektasi"],
  document_type: ["Daftar Riwayat Hidup", "Persetujuan Teknis NI PPPK", "SK Calon PPPK", "SK PPPK", "Surat Pernyataan Rencana Penempatan", "Kontrak"],
};
const employeeValue = (key: string, value: unknown) => {
  return displayValue(value, key);
};
const isLinkField = (key: string, value: unknown) =>
  typeof value === "string" && (key === "url" || key === "file_path") && value.startsWith("http");
const recordFields = (record: Record<string, any>) => {
  const ignored = new Set(["id", "user_id", "work_unit_id", "created_by", "created_at", "updated_at", "deleted_at", "file_path"]);
  return Object.entries(record).filter(([key]) => !ignored.has(key) && !key.endsWith("_label"));
};
const recordTitle = (record: Record<string, any>) =>
  record.name || record.full_name || record.institution_name || record.certificate_name || record.profession_name || record.award_name || record.organization_name || record.position_name || record.work_assignment_name || record.document_type_label || (record.document_type !== undefined ? displayValue(record.document_type, "document_type") : null) || "Riwayat pegawai";

const loadProfile = async () => {
  loading.value = true;
  error.value = "";
  try {
    const response = await getAdminUserProfile(Number(route.params.id));
    profile.value = response.data?.data;
  } catch (cause: any) {
    error.value = cause.response?.data?.message || "Gagal memuat profil. Pastikan akun masih tersedia dan Anda masuk sebagai admin.";
  } finally {
    loading.value = false;
  }
};

onMounted(loadProfile);
</script>
