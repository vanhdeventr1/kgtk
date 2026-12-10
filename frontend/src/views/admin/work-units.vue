<template>
  <AdminLayout :active-menu="'jabatan'" @logout="logout">
    <div class="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1
            class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Jabatan Kerja
          </h1>
          <p class="mt-1 text-sm text-slate-500">
            Kelola unit kerja KGTK yang digunakan pada profil dan riwayat
            pegawai.
          </p>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          @click="openCreate"
        >
          <Plus class="h-4 w-4" />
          Tambah Jabatan Kerja
        </button>
      </header>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <article
          class="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3"
        >
          <p class="text-xs font-medium text-slate-500">Total Unit Kerja</p>
          <p class="mt-1 text-xl font-bold text-slate-900">
            {{ workUnits.length }}
          </p>
        </article>
        <article class="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p class="text-xs font-medium text-slate-500">Unit Aktif</p>
          <p class="mt-1 text-xl font-bold text-emerald-700">
            {{ activeCount }}
          </p>
        </article>
        <article class="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p class="text-xs font-medium text-slate-500">Unit Nonaktif</p>
          <p class="mt-1 text-xl font-bold text-slate-600">
            {{ workUnits.length - activeCount }}
          </p>
        </article>
      </div>

      <p
        v-if="notice"
        role="status"
        class="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
      >
        {{ notice }}
      </p>
      <p
        v-if="error"
        role="alert"
        class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        {{ error }}
      </p>

      <section
        class="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-[minmax(240px,1fr)_220px_auto]"
      >
        <label class="relative">
          <Search
            class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <span class="sr-only">Cari jabatan kerja</span>
          <input
            v-model.trim="searchText"
            type="search"
            placeholder="Cari kode atau nama jabatan kerja..."
            class="filter-control pl-9"
          />
        </label>
        <label>
          <span class="sr-only">Filter status jabatan kerja</span>
          <select v-model="selectedStatus" class="filter-control">
            <option value="all">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </label>
        <button
          type="button"
          class="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-blue-700"
          @click="resetFilters"
        >
          Reset filter
        </button>
      </section>

      <section
        class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      >
        <div class="overflow-x-auto">
          <table class="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead
              class="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500"
            >
              <tr>
                <th class="w-14 px-4 py-3">No</th>
                <th class="min-w-[170px] px-4 py-3">Kode Jabatan</th>
                <th class="min-w-[280px] px-4 py-3">Nama Jabatan Kerja</th>
                <th class="min-w-[260px] px-4 py-3">Deskripsi</th>
                <th class="w-28 px-4 py-3 text-center">Status</th>
                <th class="w-24 px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr
                v-for="(unit, index) in filteredWorkUnits"
                :key="unit.id"
                class="transition hover:bg-slate-50/70"
              >
                <td class="px-4 py-4 text-slate-500">{{ index + 1 }}</td>
                <td class="px-4 py-4">
                  <span
                    class="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700"
                  >
                    {{ unit.unit_code }}
                  </span>
                </td>
                <td class="px-4 py-4 font-semibold text-slate-800">
                  {{ unit.unit_name }}
                </td>
                <td class="px-4 py-4 text-xs leading-5 text-slate-500">
                  {{ unit.description || "—" }}
                </td>
                <td class="px-4 py-4 text-center">
                  <span
                    class="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                    :class="
                      unit.is_active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    "
                  >
                    {{ unit.is_active ? "Aktif" : "Nonaktif" }}
                  </span>
                </td>
                <td class="px-4 py-4">
                  <div
                    class="flex min-w-[300px] items-center justify-center gap-1.5"
                  >
                    <button
                      type="button"
                      class="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-blue-300 hover:text-blue-700"
                      :aria-label="`Edit ${unit.unit_name}`"
                      title="Edit jabatan kerja"
                      @click="openEdit(unit)"
                    >
                      <Pencil class="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      class="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600 disabled:cursor-wait disabled:opacity-50"
                      :aria-label="`Hapus ${unit.unit_name}`"
                      title="Hapus jabatan kerja"
                      :disabled="deletingId === unit.id"
                      @click="removeUnit(unit)"
                    >
                      <Trash2 class="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      class="whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-blue-300 hover:text-blue-700 disabled:cursor-wait disabled:opacity-50"
                      :disabled="statusUpdatingId === unit.id"
                      @click="toggleStatus(unit)"
                    >
                      {{
                        statusUpdatingId === unit.id
                          ? "Menyimpan..."
                          : unit.is_active
                            ? "Nonaktifkan"
                            : "Aktifkan"
                      }}
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="loading">
                <td
                  colspan="6"
                  class="px-4 py-12 text-center text-sm text-slate-500"
                >
                  Memuat jabatan kerja...
                </td>
              </tr>
              <tr v-else-if="filteredWorkUnits.length === 0">
                <td
                  colspan="6"
                  class="px-4 py-12 text-center text-sm text-slate-500"
                >
                  {{
                    workUnits.length
                      ? "Tidak ada jabatan kerja yang cocok dengan filter."
                      : "Belum ada jabatan kerja. Tambahkan jabatan kerja pertama."
                  }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <div
      v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-3 sm:p-6"
      @click.self="closeModal"
    >
      <section
        class="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header
          class="flex items-start justify-between border-b border-slate-100 px-5 py-4"
        >
          <div>
            <p class="text-[11px] font-medium text-blue-600">
              Jabatan Kerja · work_units
            </p>
            <h2 class="mt-1 text-lg font-bold text-slate-900">
              {{
                editingId ? "Edit Jabatan Kerja" : "Tambah Jabatan Kerja Baru"
              }}
            </h2>
          </div>
          <button
            type="button"
            class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label="Tutup"
            @click="closeModal"
          >
            <X class="h-4 w-4" />
          </button>
        </header>
        <form class="space-y-4 p-5" @submit.prevent="saveUnit">
          <label class="block space-y-1">
            <span class="text-xs font-semibold text-slate-700">
              Kode Jabatan Kerja
              <b class="text-red-500">*</b>
            </span>
            <input
              v-model.trim="form.unit_code"
              required
              maxlength="100"
              class="form-control"
              placeholder="Contoh: TU-SDM"
            />
          </label>
          <label class="block space-y-1">
            <span class="text-xs font-semibold text-slate-700">
              Nama Jabatan Kerja
              <b class="text-red-500">*</b>
            </span>
            <input
              v-model.trim="form.unit_name"
              required
              maxlength="255"
              class="form-control"
              placeholder="Nama jabatan kerja"
            />
          </label>
          <label class="block space-y-1">
            <span class="text-xs font-semibold text-slate-700">Deskripsi</span>
            <textarea
              v-model.trim="form.description"
              rows="3"
              class="form-control resize-y"
              placeholder="Uraian jabatan kerja (opsional)"
            ></textarea>
          </label>
          <label class="flex items-center gap-2 text-xs text-slate-700">
            <input
              v-model="form.is_active"
              type="checkbox"
              class="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Jabatan kerja aktif
          </label>
          <p
            v-if="formError"
            role="alert"
            class="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700"
          >
            {{ formError }}
          </p>
          <footer class="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              class="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              @click="closeModal"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            >
              {{
                saving
                  ? "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan"
                    : "Tambah Jabatan Kerja"
              }}
            </button>
          </footer>
        </form>
      </section>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import {
  createWorkUnit,
  deleteWorkUnit,
  getWorkUnits,
  updateWorkUnit,
} from "@/api/work-units.api";
import { useAuth } from "@/composables/useAuth";
import AdminLayout from "@/layout/adminlayout.vue";
import { Pencil, Plus, Search, Trash2, X } from "lucide-vue-next";
import { computed, onMounted, reactive, ref } from "vue";

type WorkUnit = {
  id: number;
  unit_code: string;
  unit_name: string;
  description?: string | null;
  is_active: boolean;
};
const { logout } = useAuth();
const workUnits = ref<WorkUnit[]>([]);
const loading = ref(false);
const saving = ref(false);
const deletingId = ref<number | null>(null);
const statusUpdatingId = ref<number | null>(null);
const isModalOpen = ref(false);
const editingId = ref<number | null>(null);
const searchText = ref("");
const selectedStatus = ref("all");
const error = ref("");
const notice = ref("");
const formError = ref("");
const blankForm = () => ({
  unit_code: "",
  unit_name: "",
  description: "",
  is_active: true,
});
const form = reactive(blankForm());
const activeCount = computed(
  () => workUnits.value.filter((unit) => unit.is_active).length,
);
const filteredWorkUnits = computed(() => {
  const query = searchText.value.trim().toLocaleLowerCase("id-ID");
  return workUnits.value.filter((unit) => {
    const matchesSearch =
      !query ||
      `${unit.unit_code} ${unit.unit_name} ${unit.description || ""}`
        .toLocaleLowerCase("id-ID")
        .includes(query);
    const matchesStatus =
      selectedStatus.value === "all" ||
      (selectedStatus.value === "active" ? unit.is_active : !unit.is_active);
    return matchesSearch && matchesStatus;
  });
});

const loadWorkUnits = async () => {
  loading.value = true;
  error.value = "";
  try {
    const response = await getWorkUnits({ limit: 100, page: 1 });
    workUnits.value = response.data?.data?.work_units || [];
  } catch (cause: any) {
    error.value =
      cause.response?.data?.message ||
      "Gagal memuat jabatan kerja. Pastikan API berjalan dan Anda masuk sebagai admin.";
  } finally {
    loading.value = false;
  }
};
const resetFilters = () => {
  searchText.value = "";
  selectedStatus.value = "all";
};
const openCreate = () => {
  editingId.value = null;
  Object.assign(form, blankForm());
  formError.value = "";
  isModalOpen.value = true;
};
const openEdit = (unit: WorkUnit) => {
  editingId.value = unit.id;
  Object.assign(form, {
    unit_code: unit.unit_code,
    unit_name: unit.unit_name,
    description: unit.description || "",
    is_active: unit.is_active,
  });
  formError.value = "";
  isModalOpen.value = true;
};
const closeModal = () => {
  isModalOpen.value = false;
  formError.value = "";
};
const saveUnit = async () => {
  saving.value = true;
  formError.value = "";
  error.value = "";
  try {
    const payload = { ...form, description: form.description.trim() || "" };
    if (editingId.value !== null) {
      await updateWorkUnit(editingId.value, payload);
      notice.value = "Jabatan kerja berhasil diperbarui.";
    } else {
      await createWorkUnit(payload);
      notice.value = "Jabatan kerja berhasil ditambahkan.";
    }
    closeModal();
    await loadWorkUnits();
  } catch (cause: any) {
    formError.value =
      cause.response?.data?.message || "Gagal menyimpan jabatan kerja.";
  } finally {
    saving.value = false;
  }
};
const removeUnit = async (unit: WorkUnit) => {
  if (!window.confirm(`Hapus jabatan kerja “${unit.unit_name}”?`)) return;
  deletingId.value = unit.id;
  error.value = "";
  try {
    await deleteWorkUnit(unit.id);
    notice.value = "Jabatan kerja  berhasil dihapus.";
    await loadWorkUnits();
  } catch (cause: any) {
    error.value =
      cause.response?.data?.message || "Gagal menghapus jabatan kerja.";
  } finally {
    deletingId.value = null;
  }
};
const toggleStatus = async (unit: WorkUnit) => {
  statusUpdatingId.value = unit.id;
  error.value = "";
  try {
    await updateWorkUnit(unit.id, {
      unit_code: unit.unit_code,
      unit_name: unit.unit_name,
      description: unit.description || "",
      is_active: !unit.is_active,
    });
    notice.value = `Jabatan kerja berhasil ${unit.is_active ? "dinonaktifkan" : "diaktifkan"}.`;
    await loadWorkUnits();
  } catch (cause: any) {
    error.value =
      cause.response?.data?.message || "Gagal mengubah status jabatan kerja.";
  } finally {
    statusUpdatingId.value = null;
  }
};
onMounted(loadWorkUnits);
</script>

<style scoped>
.filter-control,
.form-control {
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  background: white;
  padding: 0.625rem 0.75rem;
  color: #475569;
  font-size: 0.875rem;
  outline: none;
}
.filter-control:focus,
.form-control:focus {
  border-color: #60a5fa;
  box-shadow: 0 0 0 2px #eff6ff;
}
</style>
