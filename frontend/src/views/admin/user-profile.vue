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
        Riwayat pada tab ini hanya menampilkan versi yang sudah disetujui. Pengajuan yang masih pending, ditolak, atau perlu revisi tidak ditampilkan sebagai data profil.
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
              <p class="mt-1 break-words text-sm font-semibold text-slate-800">{{ displayValue(value) }}</p>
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
                    <dd v-else class="mt-0.5 break-words text-sm font-medium text-slate-800">{{ displayValue(value) }}</dd>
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
  const excluded = new Set(["id", "user_id", "work_unit_id", "created_at", "updated_at", "deleted_at"]);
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

const labelFor = (key: string) => key.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const displayValue = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};
const isLinkField = (key: string, value: unknown) =>
  typeof value === "string" && (key === "url" || key === "file_path") && value.startsWith("http");
const recordFields = (record: Record<string, any>) => {
  const ignored = new Set(["id", "user_id", "created_at", "updated_at", "deleted_at"]);
  return Object.entries(record).filter(([key]) => !ignored.has(key));
};
const recordTitle = (record: Record<string, any>) =>
  record.name || record.full_name || record.institution_name || record.certificate_name || record.profession_name || record.award_name || record.organization_name || record.position_name || record.work_assignment_name || record.document_type_label || record.document_type || "Riwayat pegawai";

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
