<template>
  <AdminLayout :active-menu="'verifikasi'" @logout="logout">
    <div class="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Verifikasi Perubahan Data</h1>
          <p class="mt-1 text-sm text-slate-500">Tinjau data yang diajukan pegawai, lalu setujui, tolak, atau minta revisi.</p>
        </div>
        <div class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
          <p class="text-xs text-slate-500">Menunggu tindakan</p>
          <p class="mt-0.5 text-xl font-bold text-amber-600">{{ pendingCount }} <span class="text-xs font-medium text-slate-500">pengajuan</span></p>
        </div>
      </header>

      <p v-if="notice" role="status" class="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{{ notice }}</p>
      <p v-if="error" role="alert" class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>

      <section v-for="request in requests" :key="request.id" class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
          <div class="flex min-w-0 items-start gap-3">
            <span class="mt-0.5 rounded-md bg-slate-900 px-2 py-1 text-[10px] font-bold text-white">#{{ request.id }}</span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-sm font-bold text-slate-900">{{ titleFor(request.entity_type) }}</h2>
                <span class="rounded bg-blue-50 px-2 py-0.5 text-[9px] font-bold uppercase text-blue-700">{{ request.action }}</span>
              </div>
              <p class="mt-1 text-xs text-slate-500">{{ request.submitter?.name || `User #${request.submitted_by}` }}<span v-if="request.submitter?.username"> · @{{ request.submitter.username }}</span> · {{ formatDate(request.created_at) }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="rounded-full px-2.5 py-1 text-[10px] font-semibold" :class="statusClass(request.status)">{{ statusLabel(request.status) }}</span>
            <button v-if="request.status === 'PENDING'" type="button" class="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700" @click="openReview(request)">Periksa & Putuskan</button>
          </div>
        </header>

        <div class="grid grid-cols-1 gap-3 p-3 sm:p-4 lg:grid-cols-2">
          <SnapshotPanel title="Data Sebelumnya (old_data)" :data="request.old_data" empty-message="Penambahan data baru; belum ada data sebelumnya." muted />
          <SnapshotPanel title="Data Diajukan (new_data)" :data="request.new_data" empty-message="Tidak ada perubahan data." />
        </div>

        <div v-if="request.note" class="mx-3 mb-3 rounded-lg border px-3 py-2.5 sm:mx-4 sm:mb-4" :class="request.status === 'REJECTED' ? 'border-red-200 bg-red-50' : 'border-amber-200 bg-amber-50'">
          <p class="text-xs font-semibold" :class="request.status === 'REJECTED' ? 'text-red-800' : 'text-amber-800'">Catatan admin · {{ request.status === 'REJECTED' ? 'Pengajuan ditolak' : 'Perlu revisi' }}</p>
          <p class="mt-1 text-sm text-slate-700">{{ request.note }}</p>
        </div>
      </section>

      <div v-if="loading" class="rounded-xl border border-slate-200 bg-white px-4 py-14 text-center text-sm text-slate-500">Memuat pengajuan...</div>
      <div v-else-if="requests.length === 0" class="rounded-xl border border-slate-200 bg-white px-4 py-14 text-center text-sm text-slate-500">Belum ada pengajuan yang menunggu verifikasi.</div>
    </div>

    <div v-if="selectedRequest" class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 p-3 sm:p-6" @click.self="closeReview">
      <section class="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <header class="flex items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <span class="rounded bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700">{{ titleFor(selectedRequest.entity_type) }} · {{ selectedRequest.action }}</span>
            <h2 class="mt-2 text-lg font-bold text-slate-900">Periksa Pengajuan #{{ selectedRequest.id }}</h2>
            <p class="mt-1 text-xs text-slate-500">{{ selectedRequest.submitter?.name || `User #${selectedRequest.submitted_by}` }}</p>
          </div>
          <button type="button" class="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Tutup" @click="closeReview"><X class="h-4 w-4" /></button>
        </header>

        <div class="max-h-[65vh] space-y-4 overflow-y-auto p-4 sm:p-6">
          <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
            <SnapshotPanel title="Data Sebelumnya" :data="selectedRequest.old_data" empty-message="Tidak ada data sebelumnya." muted />
            <SnapshotPanel title="Data Diajukan" :data="selectedRequest.new_data" empty-message="Tidak ada data diajukan." />
          </div>
          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-slate-700">Catatan admin <span class="font-normal text-slate-400">(wajib untuk tolak atau revisi)</span></span>
            <textarea v-model.trim="decisionNote" rows="3" class="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-50" placeholder="Tuliskan alasan penolakan atau data yang perlu diperbaiki..."></textarea>
            <span v-if="formError" class="block text-xs font-medium text-red-600">{{ formError }}</span>
          </label>
        </div>

        <footer class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-4 sm:px-6">
          <button type="button" class="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50" @click="closeReview">Batal</button>
          <div class="flex flex-wrap gap-2">
            <button type="button" :disabled="saving" class="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-60" @click="decide('REVISION')">Minta Revisi</button>
            <button type="button" :disabled="saving" class="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60" @click="decide('REJECTED')">Tolak</button>
            <button type="button" :disabled="saving" class="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60" @click="decide('APPROVED')">{{ saving ? 'Menyimpan...' : 'Setujui' }}</button>
          </div>
        </footer>
      </section>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, onMounted, ref } from "vue";
import { X } from "lucide-vue-next";
import AdminLayout from "@/layout/adminlayout.vue";
import { useAuth } from "@/composables/useAuth";
import { approveSubmission, getPendingApprovals, rejectSubmission, requestSubmissionRevision } from "@/api/approvals.api";

type Snapshot = Record<string, unknown> | string | null;
type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED" | "REVISION";
type ApprovalItem = {
  id: number; entity_type: string; entity_id: number; submitted_by: number;
  status: ReviewStatus; action: "CREATE" | "UPDATE"; old_data: Snapshot;
  new_data: Snapshot; note: string | null; created_at: string;
  submitter?: { id: number; name: string; email: string; username: string };
};

const SnapshotPanel = defineComponent({
  props: {
    title: { type: String, required: true },
    data: { type: [Object, String] as any, default: null },
    emptyMessage: { type: String, required: true },
    muted: { type: Boolean, default: false },
  },
  setup(props) {
    const normalizedData = () => {
      let value: unknown = props.data;
      while (typeof value === "string") {
        try {
          value = JSON.parse(value);
        } catch {
          return { data: value };
        }
      }
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        return value === null || value === undefined ? null : { data: value };
      }
      return value as Record<string, unknown>;
    };

    return () => {
      const data = normalizedData();
      return h("section", { class: ["min-w-0 rounded-xl border p-3 sm:p-4", props.muted ? "border-slate-200 bg-slate-50/80" : "border-blue-200 bg-white"] }, [
      h("h3", { class: ["mb-2 text-[10px] font-bold uppercase tracking-wide", props.muted ? "text-slate-500" : "text-blue-700"] }, props.title),
      !data || Object.keys(data).length === 0
        ? h("p", { class: "py-2 text-xs italic text-slate-400" }, props.emptyMessage)
        : h("dl", { class: "space-y-2" }, Object.entries(data).map(([label, rawValue]) => {
            const value = rawValue === null || rawValue === undefined || rawValue === "" ? "-" : typeof rawValue === "object" ? JSON.stringify(rawValue) : String(rawValue);
            return h("div", { class: "flex items-start justify-between gap-3 border-b border-slate-100 pb-1.5 last:border-0 last:pb-0" }, [
              h("dt", { class: "text-xs text-slate-500" }, label.replace(/_/g, " ")),
              h("dd", { class: "max-w-[65%] break-words text-right text-xs font-semibold text-slate-800" }, value),
            ]);
          })),
    ]);
    };
  },
});

const { logout } = useAuth();
const requests = ref<ApprovalItem[]>([]);
const loading = ref(false);
const saving = ref(false);
const error = ref("");
const notice = ref("");
const selectedRequest = ref<ApprovalItem | null>(null);
const decisionNote = ref("");
const formError = ref("");
const pendingCount = computed(() => requests.value.filter((request) => request.status === "PENDING").length);

const labels: Record<string, string> = {
  EMPLOYEE_HISTORY: "Data Pegawai", FAMILY_HISTORY: "Riwayat Keluarga",
  EDUCATION_HISTORY: "Riwayat Pendidikan", CERTIFICATE_HISTORY: "Sertifikat",
  PROFESSION_HISTORY: "Riwayat Profesi", ACHIEVEMENT_HISTORY: "Riwayat Prestasi",
  ORGANIZATION_HISTORY: "Riwayat Organisasi", POSITION_ASSIGNMENT: "Jabatan",
  WORK_ASSIGNMENT: "Penugasan Kerja",
};
const titleFor = (type: string) => labels[type] || type.replace(/_/g, " ");
const statusLabel = (status: ReviewStatus) => ({ PENDING: "PENDING", APPROVED: "DISETUJUI", REJECTED: "DITOLAK", REVISION: "PERLU REVISI" })[status];
const statusClass = (status: ReviewStatus) => ({ PENDING: "bg-amber-50 text-amber-700", APPROVED: "bg-emerald-50 text-emerald-700", REJECTED: "bg-red-50 text-red-700", REVISION: "bg-orange-50 text-orange-700" })[status];
const formatDate = (value: string) => new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

const loadPending = async () => {
  loading.value = true;
  error.value = "";
  try {
    const response = await getPendingApprovals();
    requests.value = response.data?.data ?? [];
  } catch (cause: any) {
    error.value = cause.response?.data?.message || "Gagal memuat pengajuan. Pastikan backend berjalan dan Anda masuk sebagai admin.";
  } finally {
    loading.value = false;
  }
};

const openReview = (request: ApprovalItem) => {
  selectedRequest.value = request;
  decisionNote.value = "";
  formError.value = "";
  error.value = "";
};
const closeReview = () => { selectedRequest.value = null; formError.value = ""; };

const decide = async (status: Exclude<ReviewStatus, "PENDING">) => {
  if (!selectedRequest.value) return;
  if ((status === "REJECTED" || status === "REVISION") && !decisionNote.value.trim()) {
    formError.value = "Catatan wajib diisi untuk menolak atau meminta revisi.";
    return;
  }
  saving.value = true;
  formError.value = "";
  try {
    if (status === "APPROVED") await approveSubmission(selectedRequest.value.id, decisionNote.value.trim());
    else if (status === "REJECTED") await rejectSubmission(selectedRequest.value.id, decisionNote.value.trim());
    else await requestSubmissionRevision(selectedRequest.value.id, decisionNote.value.trim());
    selectedRequest.value.status = status;
    selectedRequest.value.note = decisionNote.value.trim() || null;
    notice.value = status === "APPROVED" ? "Pengajuan disetujui." : status === "REJECTED" ? "Pengajuan ditolak dan catatan disimpan." : "Revisi diminta dan catatan disimpan.";
    closeReview();
    await loadPending();
    window.setTimeout(() => (notice.value = ""), 3500);
  } catch (cause: any) {
    formError.value = cause.response?.data?.message || "Gagal menyimpan keputusan.";
  } finally {
    saving.value = false;
  }
};

onMounted(loadPending);
</script>
