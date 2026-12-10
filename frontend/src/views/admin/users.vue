<template>
  <AdminLayout :active-menu="'pegawai'" @logout="logout">
    <div class="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Data Pegawai</h1>
          <p class="mt-1 text-sm text-slate-500">Kelola akun dan lihat profil pegawai beserta riwayat yang telah disetujui.</p>
        </div>
        <button type="button" class="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700" @click="openCreate">
          <UserPlus class="h-4 w-4" /> Tambah Pegawai
        </button>
      </header>

      <p class="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-800">
        Akun pegawai dibuat di sini. Riwayat keluarga, pendidikan, sertifikat, dan data lainnya akan tampil pada profil setelah disetujui admin.
      </p>

      <p v-if="notice" role="status" class="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{{ notice }}</p>
      <p v-if="error" role="alert" class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>

      <section class="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 xl:grid-cols-4">
        <label class="relative xl:col-span-1">
          <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <span class="sr-only">Cari pegawai</span>
          <input v-model.trim="searchText" type="search" placeholder="Cari nama, NIP, username..." class="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-400" />
        </label>
        <label>
          <span class="sr-only">Filter jenis pegawai</span>
          <select v-model="selectedEmploymentType" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-400">
            <option value="all">Semua Jenis Pegawai</option>
            <option value="0">CPNS</option><option value="1">PNS</option><option value="2">PPPK</option>
          </select>
        </label>
        <label>
          <span class="sr-only">Filter status akun</span>
          <select v-model="selectedStatus" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-400">
            <option value="all">Semua Status</option><option value="active">Aktif</option><option value="inactive">Nonaktif</option>
          </select>
        </label>
        <label>
          <span class="sr-only">Filter unit kerja</span>
          <select v-model="selectedWorkUnit" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-400">
            <option value="all">Semua Unit Kerja</option>
            <option v-for="unit in workUnitOptions" :key="unit.id" :value="String(unit.id)">{{ unit.name }}</option>
          </select>
        </label>
      </section>

      <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[980px] text-left text-sm">
            <thead class="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th class="px-4 py-3">No</th><th class="px-4 py-3">Nama & NIP Pegawai</th><th class="px-4 py-3">Unit Kerja & Jabatan</th><th class="px-4 py-3">Pangkat / Golongan</th><th class="px-4 py-3">Status Akun</th><th class="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="(employee, index) in filteredUsers" :key="employee.id" class="hover:bg-slate-50/70">
                <td class="px-4 py-4 text-slate-500">{{ index + 1 }}</td>
                <td class="px-4 py-4">
                  <p class="font-semibold text-slate-800">{{ employee.employee_history?.name || employee.name }}</p>
                  <p class="mt-0.5 text-xs text-slate-500">{{ employee.employee_history?.nip ? `NIP. ${employee.employee_history.nip}` : `@${employee.username} · ${employee.email}` }}</p>
                </td>
                <td class="px-4 py-4">
                  <p class="font-medium text-slate-800">{{ employee.work_unit?.unit_name || 'Belum ada unit kerja' }}</p>
                  <p class="mt-0.5 text-xs text-slate-500">{{ employee.position_assignment?.position_name || 'Belum ada jabatan disetujui' }}</p>
                </td>
                <td class="px-4 py-4 text-slate-600">{{ employee.employee_history?.rank_type_label || 'Belum ada data pangkat' }}</td>
                <td class="px-4 py-4">
                  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" :class="employee.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'">
                    <span class="h-1.5 w-1.5 rounded-full" :class="employee.is_active ? 'bg-emerald-500' : 'bg-slate-400'"></span>
                    {{ employee.is_active ? 'Aktif' : 'Nonaktif' }}
                  </span>
                </td>
                <td class="px-4 py-4">
                  <div class="flex justify-end gap-2">
                    <RouterLink :to="`/admin/users/${employee.id}`" class="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-blue-300 hover:text-blue-700" :aria-label="`Lihat profil ${employee.name}`" title="Lihat profil">
                      <Eye class="h-4 w-4" />
                    </RouterLink>
                    <button type="button" class="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-blue-300 hover:text-blue-700" :disabled="busyUserId === employee.id" :aria-label="`Edit ${employee.name}`" title="Edit akun" @click="openEdit(employee)">
                      <Pencil class="h-4 w-4" />
                    </button>
                    <button type="button" class="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-red-300 hover:text-red-600 disabled:opacity-50" :disabled="busyUserId === employee.id" :aria-label="`Hapus ${employee.name}`" title="Hapus akun" @click="requestDelete(employee)">
                      <Trash2 class="h-4 w-4" />
                    </button>
                    <button type="button" class="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-blue-300 hover:text-blue-700" :disabled="busyUserId === employee.id" @click="toggleStatus(employee)">
                      {{ busyUserId === employee.id ? '...' : employee.is_active ? 'Nonaktifkan' : 'Aktifkan' }}
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="loading">
                <td colspan="6" class="px-4 py-12 text-center text-sm text-slate-500">Memuat akun pegawai...</td>
              </tr>
              <tr v-else-if="filteredUsers.length === 0">
                <td colspan="6" class="px-4 py-12 text-center text-sm text-slate-500">Tidak ada pegawai yang cocok dengan filter.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-3 sm:p-6" @click.self="closeCreate">
      <section class="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <header class="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div><p class="text-xs font-semibold text-blue-700">Akun Pegawai</p><h2 class="mt-1 text-lg font-bold text-slate-900">Tambah Pegawai</h2></div>
          <button type="button" class="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Tutup" @click="closeCreate"><X class="h-4 w-4" /></button>
        </header>
        <form class="space-y-4 p-5" @submit.prevent="submitCreate">
          <label class="block space-y-1"><span class="text-sm font-medium text-slate-700">Nama <b class="text-red-500">*</b></span><input v-model.trim="form.name" required class="account-input" autocomplete="name" /></label>
          <div class="grid gap-4 sm:grid-cols-2">
            <label class="block space-y-1"><span class="text-sm font-medium text-slate-700">Email <b class="text-red-500">*</b></span><input v-model.trim="form.email" required type="email" class="account-input" autocomplete="email" /></label>
            <label class="block space-y-1"><span class="text-sm font-medium text-slate-700">Username <b class="text-red-500">*</b></span><input v-model.trim="form.username" required minlength="3" class="account-input" autocomplete="username" /></label>
          </div>
          <label class="block space-y-1"><span class="text-sm font-medium text-slate-700">Password awal <b class="text-red-500">*</b></span><input v-model="form.password" required minlength="8" type="password" class="account-input" autocomplete="new-password" /><span class="block text-xs text-slate-500">Minimal 8 karakter. Password akan di-hash oleh server.</span></label>
          <label class="flex items-center gap-2 text-sm text-slate-700"><input v-model="form.is_active" type="checkbox" class="rounded border-slate-300 text-blue-600 focus:ring-blue-500" /> Akun aktif dan boleh login</label>
          <p v-if="error" role="alert" class="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{{ error }}</p>
          <footer class="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" class="rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600" @click="closeCreate">Batal</button>
            <button type="submit" :disabled="saving" class="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{{ saving ? 'Menyimpan...' : 'Buat Akun Pegawai' }}</button>
          </footer>
        </form>
      </section>
    </div>

    <div v-if="showEditModal" class="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/40 p-3 sm:p-6" @click.self="closeEdit">
      <section class="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <header class="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div><p class="text-xs font-semibold text-blue-700">Akun Pegawai</p><h2 class="mt-1 text-lg font-bold text-slate-900">Edit Data Akun</h2><p class="mt-1 text-xs text-slate-500">Hanya nama, username, dan email yang dapat diubah.</p></div>
          <button type="button" class="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Tutup" @click="closeEdit"><X class="h-4 w-4" /></button>
        </header>
        <form class="space-y-4 p-5" @submit.prevent="submitEdit">
          <label class="block space-y-1"><span class="text-sm font-medium text-slate-700">Nama <b class="text-red-500">*</b></span><input v-model.trim="editForm.name" required class="account-input" autocomplete="name" /></label>
          <label class="block space-y-1"><span class="text-sm font-medium text-slate-700">Username <b class="text-red-500">*</b></span><input v-model.trim="editForm.username" required minlength="3" class="account-input" autocomplete="username" /></label>
          <label class="block space-y-1"><span class="text-sm font-medium text-slate-700">Email <b class="text-red-500">*</b></span><input v-model.trim="editForm.email" required type="email" class="account-input" autocomplete="email" /></label>
          <p v-if="error" role="alert" class="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{{ error }}</p>
          <footer class="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" class="rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600" @click="closeEdit">Batal</button>
            <button type="submit" :disabled="saving" class="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}</button>
          </footer>
        </form>
      </section>
    </div>

    <div v-if="employeeToDelete" class="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4" @click.self="cancelDelete">
      <section role="alertdialog" aria-modal="true" aria-labelledby="delete-dialog-title" class="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header class="flex items-start gap-3 border-b border-slate-100 px-5 py-4">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600"><Trash2 class="h-5 w-5" /></span>
          <div class="min-w-0 flex-1"><h2 id="delete-dialog-title" class="text-base font-bold text-slate-900">Hapus akun pegawai?</h2><p class="mt-1 text-sm leading-5 text-slate-500">Akun ini tidak dapat digunakan lagi untuk login.</p></div>
          <button type="button" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Tutup" :disabled="busyUserId === employeeToDelete.id" @click="cancelDelete"><X class="h-4 w-4" /></button>
        </header>
        <div class="space-y-3 px-5 py-4">
          <div class="rounded-xl bg-slate-50 px-4 py-3"><p class="font-semibold text-slate-800">{{ employeeToDelete.name }}</p><p class="mt-0.5 text-sm text-slate-500">@{{ employeeToDelete.username }} · {{ employeeToDelete.email }}</p></div>
          <p v-if="deleteError" role="alert" class="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">{{ deleteError }}</p>
        </div>
        <footer class="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
          <button type="button" class="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50" :disabled="busyUserId === employeeToDelete.id" @click="cancelDelete">Batal</button>
          <button type="button" class="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-wait disabled:opacity-60" :disabled="busyUserId === employeeToDelete.id" @click="confirmDelete">
            <Trash2 class="h-4 w-4" />{{ busyUserId === employeeToDelete.id ? 'Menghapus...' : 'Hapus akun' }}
          </button>
        </footer>
      </section>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { Eye, Pencil, Search, Trash2, UserPlus, X } from "lucide-vue-next";
import AdminLayout from "@/layout/adminlayout.vue";
import { useAuth } from "@/composables/useAuth";
import { createUser, deleteUser, getUsers, setUserActive, updateUser } from "@/api/users.api";

type EmployeeAccount = {
  id: number; name: string; email: string; username: string; is_active: boolean;
  employee_history?: any; work_unit?: any; position_assignment?: any;
};

const { logout } = useAuth();
const users = ref<EmployeeAccount[]>([]);
const loading = ref(false);
const saving = ref(false);
const error = ref("");
const notice = ref("");
const searchText = ref("");
const selectedEmploymentType = ref("all");
const selectedStatus = ref("all");
const selectedWorkUnit = ref("all");
const busyUserId = ref<number | null>(null);
const showCreateModal = ref(false);
const showEditModal = ref(false);
const editingEmployee = ref<EmployeeAccount | null>(null);
const employeeToDelete = ref<EmployeeAccount | null>(null);
const deleteError = ref("");
const form = reactive({ name: "", email: "", username: "", password: "", is_active: true });
const editForm = reactive({ name: "", email: "", username: "" });

const workUnitOptions = computed(() => {
  const units = new Map<number, string>();
  for (const user of users.value) {
    const unit = user.work_unit;
    if (unit) units.set(Number(unit.id), unit.unit_name);
  }
  return [...units].map(([id, name]) => ({ id, name }));
});

const filteredUsers = computed(() => users.value.filter((user) => {
  const term = searchText.value.toLowerCase();
  const matchesSearch = !term || [user.name, user.username, user.email, user.employee_history?.nip]
    .some((value) => String(value || "").toLowerCase().includes(term));
  const matchesStatus = selectedStatus.value === "all" || (selectedStatus.value === "active") === user.is_active;
  const matchesUnit = selectedWorkUnit.value === "all" || String(user.work_unit?.id) === selectedWorkUnit.value;
  const employmentType = user.employee_history?.employment_type;
  const matchesType = selectedEmploymentType.value === "all" || String(employmentType) === selectedEmploymentType.value;
  return matchesSearch && matchesStatus && matchesUnit && matchesType;
}));

const loadUsers = async () => {
  loading.value = true;
  error.value = "";
  try {
    const response = await getUsers({ limit: 100, page: 1 });
    users.value = response.data?.data?.users ?? [];
  } catch (cause: any) {
    error.value = cause.response?.data?.message || "Tidak dapat memuat data pegawai. Pastikan Anda masuk sebagai admin.";
  } finally {
    loading.value = false;
  }
};

const openCreate = () => {
  Object.assign(form, { name: "", email: "", username: "", password: "", is_active: true });
  error.value = "";
  showCreateModal.value = true;
};

const closeCreate = () => { showCreateModal.value = false; };

const openEdit = (employee: EmployeeAccount) => {
  editingEmployee.value = employee;
  Object.assign(editForm, { name: employee.name, email: employee.email, username: employee.username });
  error.value = "";
  showEditModal.value = true;
};

const closeEdit = () => {
  showEditModal.value = false;
  editingEmployee.value = null;
};

const submitEdit = async () => {
  if (!editingEmployee.value) return;
  saving.value = true;
  error.value = "";
  try {
    await updateUser(editingEmployee.value.id, { ...editForm });
    closeEdit();
    notice.value = "Nama, username, dan email pegawai berhasil diperbarui.";
    await loadUsers();
    window.setTimeout(() => (notice.value = ""), 4500);
  } catch (cause: any) {
    error.value = cause.response?.data?.message || "Gagal memperbarui akun pegawai.";
  } finally {
    saving.value = false;
  }
};

const requestDelete = (employee: EmployeeAccount) => {
  employeeToDelete.value = employee;
  deleteError.value = "";
};

const cancelDelete = () => {
  if (busyUserId.value !== employeeToDelete.value?.id) employeeToDelete.value = null;
};

const confirmDelete = async () => {
  const employee = employeeToDelete.value;
  if (!employee) return;
  busyUserId.value = employee.id;
  deleteError.value = "";
  try {
    await deleteUser(employee.id);
    users.value = users.value.filter((user) => user.id !== employee.id);
    employeeToDelete.value = null;
    notice.value = "Akun pegawai berhasil dihapus.";
    window.setTimeout(() => (notice.value = ""), 4500);
  } catch (cause: any) {
    deleteError.value = cause.response?.data?.message || "Gagal menghapus akun pegawai.";
  } finally {
    busyUserId.value = null;
  }
};

const submitCreate = async () => {
  saving.value = true;
  error.value = "";
  try {
    await createUser({ ...form });
    showCreateModal.value = false;
    notice.value = "Akun pegawai berhasil dibuat. Pegawai sekarang dapat masuk dan mengisi riwayatnya.";
    await loadUsers();
    window.setTimeout(() => (notice.value = ""), 4500);
  } catch (cause: any) {
    error.value = cause.response?.data?.message || "Gagal membuat akun pegawai.";
  } finally {
    saving.value = false;
  }
};

const toggleStatus = async (employee: EmployeeAccount) => {
  busyUserId.value = employee.id;
  error.value = "";
  try {
    await setUserActive(employee.id, !employee.is_active);
    employee.is_active = !employee.is_active;
    notice.value = employee.is_active ? "Akun pegawai diaktifkan." : "Akun pegawai dinonaktifkan.";
    window.setTimeout(() => (notice.value = ""), 3500);
  } catch (cause: any) {
    error.value = cause.response?.data?.message || "Gagal mengubah status akun.";
  } finally {
    busyUserId.value = null;
  }
};

onMounted(loadUsers);
</script>

<style scoped>
.account-input {
  width: 100%;
  border: 1px solid #cbd5e1;
  border-radius: 0.625rem;
  padding: 0.625rem 0.875rem;
  font-size: 0.875rem;
  outline: none;
}
.account-input:focus { border-color: #60a5fa; box-shadow: 0 0 0 3px rgb(219 234 254); }
</style>
