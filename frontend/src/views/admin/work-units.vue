<template>
  <AdminLayout :active-menu="'jabatan'" @logout="logout">
    <div class="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Jabatan Kerja per Unit Kerja
          </h1>
          <p class="mt-1 text-sm text-slate-500 sm:text-base">
            Kelola master jabatan kerja yang terikat langsung pada setiap unit kerja (<code class="text-[10px]">work_units</code>).
          </p>
          <p class="mt-1 text-xs text-slate-400">Preview lokal · perubahan hanya tersimpan selama halaman terbuka</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50" @click="resetFilters">
            <RotateCcw class="h-4 w-4" /> Reset
          </button>
          <button type="button" class="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700" @click="openCreate">
            <Plus class="h-4 w-4" /> Tambah Jabatan Kerja
          </button>
        </div>
      </header>

      <section class="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <button
          v-for="unit in workUnits"
          :key="unit.id"
          type="button"
          class="rounded-xl border bg-white p-3 text-left shadow-sm transition hover:border-blue-300"
          :class="selectedUnit === String(unit.id) ? 'border-blue-300 ring-2 ring-blue-100' : 'border-slate-200'"
          @click="selectedUnit = selectedUnit === String(unit.id) ? 'all' : String(unit.id)"
        >
          <div class="flex items-center justify-between gap-2">
          <span class="rounded bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600">{{ unit.code }}</span>
            <span class="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">{{ countByUnit(unit.id) }} Jabatan · {{ formasiByUnit(unit.id) }} Formasi</span>
          </div>
          <p class="mt-2 truncate text-sm font-semibold text-slate-800">{{ unit.name }}</p>
        </button>
      </section>

      <section class="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2.5 sm:flex-row">
        <label class="relative min-w-0 flex-1">
          <Search class="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <span class="sr-only">Cari jabatan</span>
          <input v-model.trim="searchText" type="search" placeholder="Cari kode atau nama jabatan kerja..." class="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50" />
        </label>
        <label class="sm:w-56">
          <span class="sr-only">Filter unit kerja</span>
          <select v-model="selectedUnit" class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-400">
            <option value="all">Semua Unit Kerja ({{ workUnits.length }})</option>
            <option v-for="unit in workUnits" :key="unit.id" :value="String(unit.id)">{{ unit.name }}</option>
          </select>
        </label>
      </section>

      <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead class="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th class="w-10 px-3 py-3">No</th>
                <th class="min-w-[250px] px-3 py-3">Kode & Nama Jabatan</th>
                <th class="min-w-[190px] px-3 py-3">Unit Kerja (Work Units)</th>
                <th class="min-w-[145px] px-3 py-3">Klasifikasi & Jenis</th>
                <th class="w-20 px-3 py-3 text-center">Formasi</th>
                <th class="w-20 px-3 py-3 text-center">Status</th>
                <th class="w-20 px-3 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="(position, index) in filteredPositions" :key="position.id" class="transition hover:bg-slate-50/70">
                <td class="px-3 py-4 text-slate-500">{{ index + 1 }}</td>
                <td class="px-3 py-3">
                  <p class="font-semibold text-slate-800">{{ position.name }}</p>
                  <p class="mt-0.5 text-xs text-slate-500">{{ position.code }}</p>
                  <p class="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{{ position.description }}</p>
                </td>
                <td class="px-3 py-3">
                  <p class="font-medium text-slate-800">{{ unitName(position.unitId) }}</p>
                  <p class="mt-0.5 text-xs text-blue-600">{{ unitCode(position.unitId) }}</p>
                </td>
                <td class="px-3 py-3">
                  <p class="text-xs font-semibold text-slate-700">{{ position.classification }}</p>
                  <span class="mt-1 inline-flex rounded bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700">{{ position.appointmentType }}</span>
                </td>
                <td class="px-3 py-3 text-center font-semibold text-slate-700">{{ position.quota }}</td>
                <td class="px-3 py-3 text-center">
                  <span class="rounded-full px-2.5 py-1 text-[11px] font-semibold" :class="position.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'">{{ position.active ? 'Aktif' : 'Nonaktif' }}</span>
                </td>
                <td class="px-3 py-3">
                  <div class="flex items-center justify-center gap-1.5">
                    <button type="button" class="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-blue-300 hover:text-blue-700" :aria-label="`Edit ${position.name}`" @click="openEdit(position)">
                      <Pencil class="h-3.5 w-3.5" />
                    </button>
                    <button type="button" class="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600" :aria-label="`Hapus ${position.name}`" @click="removePosition(position.id)">
                      <Trash2 class="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredPositions.length === 0">
                <td colspan="7" class="px-4 py-12 text-center text-xs text-slate-500">Tidak ada jabatan kerja yang cocok dengan filter.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <div v-if="isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-3 sm:p-6" @click.self="closeModal">
      <section class="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">
        <header class="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div>
              <p class="text-[11px] font-medium text-blue-600">Jabatan Kerja · job_positions - work_units</p>
            <h2 class="mt-1 text-lg font-bold text-slate-900">{{ editingId ? 'Edit Jabatan Kerja' : 'Tambah Jabatan Kerja Baru' }}</h2>
          </div>
          <button type="button" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Tutup" @click="closeModal"><X class="h-4 w-4" /></button>
        </header>

        <form class="max-h-[75vh] space-y-3 overflow-y-auto px-5 py-4" @submit.prevent="savePosition">
          <label class="block space-y-1">
            <span class="text-xs font-semibold text-slate-700">Unit Kerja (work_unit_id) <b class="text-red-500">*</b></span>
            <select v-model.number="form.unitId" required class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50">
              <option v-for="unit in workUnits" :key="unit.id" :value="unit.id">{{ unit.name }} ({{ unit.code }})</option>
            </select>
          </label>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label class="block space-y-1">
              <span class="text-xs font-semibold text-slate-700">Kode Jabatan <b class="text-red-500">*</b></span>
              <input v-model.trim="form.code" required class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-50" placeholder="Contoh: PIM-KGTK-06" />
            </label>
            <label class="block space-y-1">
              <span class="text-xs font-semibold text-slate-700">Kuota / Kebutuhan Formasi <b class="text-red-500">*</b></span>
              <input v-model.number="form.quota" type="number" min="1" required class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50" />
            </label>
          </div>

          <label class="block space-y-1">
            <span class="text-xs font-semibold text-slate-700">Nama Jabatan Kerja <b class="text-red-500">*</b></span>
            <input v-model.trim="form.name" required class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-50" placeholder="Contoh: Pengembang Teknologi Pembelajaran Ahli Muda" />
          </label>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label class="block space-y-1">
              <span class="text-xs font-semibold text-slate-700">Klasifikasi Jabatan <b class="text-red-500">*</b></span>
              <select v-model="form.classification" required class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50">
                <option>JABATAN PIMPINAN TINGGI</option>
                <option>JABATAN ADMINISTRASI</option>
                <option>JABATAN FUNGSIONAL</option>
              </select>
            </label>
            <label class="block space-y-1">
              <span class="text-xs font-semibold text-slate-700">Jenis Penetapan Jabatan <b class="text-red-500">*</b></span>
              <select v-model="form.appointmentType" required class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50">
                <option>DEFINITIF</option>
                <option>TUGAS TAMBAHAN</option>
                <option>PELAKSANA TUGAS</option>
                <option>PELAKSANA HARIAN</option>
                <option>PENJABAT</option>
              </select>
            </label>
          </div>

          <label class="block space-y-1">
            <span class="text-xs font-semibold text-slate-700">Uraian Tugas / Catatan Jabatan</span>
            <textarea v-model.trim="form.description" rows="3" class="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-50" placeholder="Uraian singkat tugas jabatan pada unit kerja..."></textarea>
          </label>

          <label class="flex items-center gap-2 text-xs text-slate-700">
            <input v-model="form.active" type="checkbox" class="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
            Jabatan kerja aktif tersedia pada unit kerja
          </label>

          <footer class="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button type="button" class="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50" @click="closeModal">Batal</button>
            <button type="submit" class="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Simpan Jabatan Kerja</button>
          </footer>
        </form>
      </section>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { Pencil, Plus, RotateCcw, Search, Trash2, X } from "lucide-vue-next";
import AdminLayout from "@/layout/adminlayout.vue";
import { useAuth } from "@/composables/useAuth";

type WorkUnit = { id: number; code: string; name: string };
type Position = {
  id: number;
  unitId: number;
  code: string;
  name: string;
  description: string;
  classification: string;
  appointmentType: string;
  quota: number;
  active: boolean;
};

const { logout } = useAuth();
const workUnits: WorkUnit[] = [
  { id: 1, code: "PIM-KGTK", name: "Pimpinan Kantor GTK Provinsi Kepulauan Riau" },
  { id: 2, code: "TU-SDM", name: "Subbagian Tata Usaha & Kepegawaian" },
  { id: 3, code: "PPG-KGTK", name: "Pokja Pembelajaran & Peningkatan Kompetensi" },
  { id: 4, code: "TI-SIM", name: "Tim Sistem Informasi & Transformasi Digital" },
];

const positions = ref<Position[]>([
  { id: 1, unitId: 1, code: "JAB-PIM-01", name: "Kepala Kantor GTK Provinsi Kepulauan Riau", description: "Memimpin dan mengoordinasikan pelaksanaan tugas teknis dan administrasi KGTK Kepulauan Riau.", classification: "JABATAN PIMPINAN TINGGI", appointmentType: "DEFINITIF", quota: 1, active: true },
  { id: 2, unitId: 2, code: "JAB-SDM-01", name: "Analis Kepegawaian Ahli Muda", description: "Pengelolaan administrasi aparatur, mutasi, formasi, dan pembinaan karier ASN.", classification: "JABATAN FUNGSIONAL", appointmentType: "DEFINITIF", quota: 3, active: true },
  { id: 3, unitId: 2, code: "JAB-SDM-02", name: "Bendahara Pengeluaran", description: "Pengelolaan anggaran, pembayaran belanja pegawai, dan pertanggungjawaban keuangan unit.", classification: "JABATAN ADMINISTRASI", appointmentType: "TUGAS TAMBAHAN", quota: 1, active: true },
  { id: 4, unitId: 3, code: "JAB-PPK-01", name: "Widyaprada Ahli Muda", description: "Fasilitasi peningkatan kompetensi guru, kepala sekolah, dan tenaga kependidikan.", classification: "JABATAN FUNGSIONAL", appointmentType: "DEFINITIF", quota: 4, active: true },
  { id: 5, unitId: 4, code: "JAB-TI-01", name: "Pranata Komputer Ahli Pertama", description: "Pengembangan aplikasi internal, tata kelola basis data, dan keamanan sistem informasi.", classification: "JABATAN FUNGSIONAL", appointmentType: "DEFINITIF", quota: 2, active: true },
]);

const searchText = ref("");
const selectedUnit = ref("all");
const isModalOpen = ref(false);
const editingId = ref<number | null>(null);
const blankForm = () => ({ unitId: 1, code: "", name: "", description: "", classification: "JABATAN FUNGSIONAL", appointmentType: "DEFINITIF", quota: 1, active: true });
const form = reactive(blankForm());

const filteredPositions = computed(() => {
  const query = searchText.value.toLowerCase();
  return positions.value.filter((position) => {
    const matchesUnit = selectedUnit.value === "all" || position.unitId === Number(selectedUnit.value);
    const matchesSearch = !query || `${position.code} ${position.name} ${position.description}`.toLowerCase().includes(query);
    return matchesUnit && matchesSearch;
  });
});

const countByUnit = (unitId: number) => positions.value.filter((position) => position.unitId === unitId).length;
const formasiByUnit = (unitId: number) => positions.value.filter((position) => position.unitId === unitId).reduce((total, position) => total + position.quota, 0);
const unitName = (unitId: number) => workUnits.find((unit) => unit.id === unitId)?.name || "-";
const unitCode = (unitId: number) => workUnits.find((unit) => unit.id === unitId)?.code || "";

const resetFilters = () => {
  searchText.value = "";
  selectedUnit.value = "all";
};

const openCreate = () => {
  editingId.value = null;
  Object.assign(form, blankForm());
  isModalOpen.value = true;
};

const openEdit = (position: Position) => {
  editingId.value = position.id;
  Object.assign(form, position);
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
};

const savePosition = () => {
  const payload = { ...form };
  if (editingId.value !== null) {
    const index = positions.value.findIndex((position) => position.id === editingId.value);
    if (index !== -1) positions.value[index] = { id: editingId.value, ...payload };
  } else {
    const nextId = Math.max(0, ...positions.value.map((position) => position.id)) + 1;
    positions.value.push({ id: nextId, ...payload });
  }
  closeModal();
};

const removePosition = (id: number) => {
  positions.value = positions.value.filter((position) => position.id !== id);
};

</script>

