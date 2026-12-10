<template>
  <AdminLayout :active-menu="'kinerja-tahunan'" @logout="logout">
    <div class="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Riwayat Kinerja Tahunan</h1>
          <p class="mt-1 text-sm text-slate-500">Statistik dan rincian penilaian tahunan gabungan seluruh pegawai.</p>
        </div>
        <button type="button" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700" @click="openForm">
          + Input Penilaian Kinerja
        </button>
      </header>

      <section class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <article class="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3"><p class="text-xs font-medium text-slate-500">Total Penilaian</p><p class="mt-2 text-2xl font-bold text-slate-900">{{ statisticsAssessments.length }} <span class="text-sm font-medium text-slate-500">penilaian</span></p></article>
        <article class="rounded-xl border border-slate-200 bg-white px-4 py-3"><p class="text-xs font-medium text-slate-500">Pegawai Dinilai</p><p class="mt-2 text-2xl font-bold text-slate-900">{{ statisticsEmployeeCount }} <span class="text-sm font-medium text-slate-500">pegawai</span></p></article>
        <article class="rounded-xl border border-slate-200 bg-white px-4 py-3"><p class="text-xs font-medium text-slate-500">Rata-rata Rincian Hasil</p><p class="mt-2 text-2xl font-bold text-slate-900">{{ averageWorkItems }} <span class="text-sm font-medium text-slate-500">hasil / penilaian</span></p></article>
        <article class="rounded-xl border border-slate-200 bg-white px-4 py-3"><p class="text-xs font-medium text-slate-500">Aspek Perilaku Dinilai</p><p class="mt-2 text-2xl font-bold text-slate-900">{{ averageBehaviorItems }} <span class="text-sm font-medium text-slate-500">aspek / penilaian</span></p></article>
      </section>

      <p v-if="error" role="alert" class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>
      <p v-if="notice" role="status" class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{{ notice }}</p>

      <section class="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1.5fr)_minmax(170px,0.8fr)_minmax(190px,0.9fr)_auto]">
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
        <button type="button" class="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700" @click="resetFilters"><RotateCcw class="h-4 w-4" />Reset</button>
      </section>

      <section class="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <header class="mb-5"><h2 class="text-sm font-bold text-slate-900">Tren Predikat Tahunan</h2><p class="mt-1 text-xs text-slate-500">Rata-rata capaian kinerja organisasi per tahun untuk seluruh pegawai.</p></header>
          <div v-if="yearTrend.length" class="flex min-h-48 items-end gap-4 overflow-x-auto border-b border-slate-200 px-2">
            <div v-for="point in yearTrend" :key="point.year" class="flex min-w-16 flex-1 flex-col items-center justify-end gap-2" :title="`${point.year}: ${point.count} penilaian`">
              <span class="text-[10px] font-semibold text-slate-600">{{ point.ratingLabel }}</span>
              <div class="flex h-32 w-full max-w-14 items-end overflow-hidden rounded-t-lg bg-slate-100"><div class="w-full rounded-t-lg bg-blue-600 transition-all" :style="{ height: `${point.height}%` }"></div></div>
              <span class="pb-2 text-center text-[10px] font-semibold text-slate-500">{{ point.year }}</span>
              <span class="text-[9px] text-slate-400">{{ point.count }} penilaian</span>
            </div>
          </div>
          <div v-else class="flex h-44 items-center justify-center text-sm text-slate-400">Belum ada penilaian pada filter ini.</div>
          <div class="mt-3 flex justify-between text-[10px] text-slate-400"><span>Seluruh pegawai</span><span>Predikat lebih tinggi = lebih baik</span></div>
        </article>

        <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <header class="mb-5 flex items-start justify-between gap-3"><div><h2 class="text-sm font-bold text-slate-900">Ringkasan Rating Hasil Kerja</h2><p class="mt-1 text-xs text-slate-500">Sebaran rating pada penilaian tahunan yang ditampilkan.</p></div><span class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{{ statisticsAssessments.length }} penilaian</span></header>
          <div class="space-y-4">
            <div v-for="item in workRatingStats" :key="item.label"><div class="mb-1.5 flex items-center justify-between gap-3 text-xs"><span class="text-slate-600">{{ item.label }}</span><span class="font-semibold text-slate-700">{{ item.count }} <span class="font-normal text-slate-400">({{ item.percent }}%)</span></span></div><div class="h-2.5 overflow-hidden rounded-full bg-slate-100"><div class="h-full rounded-full transition-all" :class="item.color" :style="{ width: `${item.barPercent}%` }"></div></div></div>
            <div v-if="!statisticsAssessments.length" class="py-8 text-center text-sm text-slate-400">Belum ada rating hasil kerja.</div>
          </div>
        </article>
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
                  <button type="button" class="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-blue-300 hover:text-blue-700" title="Cetak atau simpan sebagai PDF" aria-label="Cetak atau simpan sebagai PDF" @click="printAssessment(assessment)"><Printer class="h-3.5 w-3.5" /></button>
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
        <footer class="sticky bottom-0 flex justify-end gap-2 border-t border-slate-100 bg-white px-5 py-3"><button type="button" class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700" @click="printAssessment(viewingAssessment)"><Printer class="h-4 w-4" />Cetak PDF</button><button type="button" class="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50" @click="viewingAssessment = null">Tutup</button></footer>
      </section>
    </div>

    <article v-if="printAssessmentData" class="print-report">
      <header class="print-letterhead">
        <div class="print-brand-mark">KGTK</div>
        <div class="print-brand-name"><strong><span>Kemen</span><em>dikdasmen</em></strong><small>Kementerian Pendidikan Dasar dan Menengah</small></div>
        <div class="print-letterhead-divider"></div>
        <div class="print-office"><strong>Kantor Guru dan Tenaga Kependidikan</strong><b>Provinsi Kepulauan Riau</b><small>RuangASN · KGTK Provinsi Kepulauan Riau</small></div>
      </header>

      <h1 class="print-title">HASIL EVALUASI KINERJA PEGAWAI</h1>
      <h2 class="print-subtitle">PENDEKATAN HASIL KERJA KUANTITATIF</h2>
      <h3 class="print-subtitle">PENILAIAN KINERJA TAHUNAN</h3>
      <p class="print-period">TAHUN PENILAIAN {{ printAssessmentData.evaluation_year }} · {{ formatDate(printAssessmentData.period_start_date) }} s.d. {{ formatDate(printAssessmentData.period_end_date) }}</p>

      <table class="print-info-table">
        <tbody>
          <tr><th colspan="4">PEGAWAI YANG DINILAI</th></tr>
          <tr><th>Nama</th><td>{{ printAssessmentData.employee_name || '-' }}</td><th>NIP</th><td>{{ printAssessmentData.employee_nip || '-' }}</td></tr>
          <tr><th>Pangkat / Golongan</th><td>{{ printAssessmentData.rank_type_label || '-' }}</td><th>Jabatan</th><td>{{ printAssessmentData.employee_position || '-' }}</td></tr>
          <tr><th>Unit Kerja / Instansi</th><td colspan="3">{{ printAssessmentData.agency_name || '-' }}</td></tr>
        </tbody>
      </table>

      <table class="print-rating-table">
        <tbody>
          <tr><th>CAPAIAN KINERJA ORGANISASI</th><td>{{ printAssessmentData.organization_performance_rating || '-' }}</td></tr>
          <tr><th>POLA DISTRIBUSI</th><td>{{ printAssessmentData.distribution_pattern || '-' }}</td></tr>
        </tbody>
      </table>

      <h3 class="print-section-title">HASIL KERJA</h3>
      <table class="print-grid-table">
        <thead><tr><th>No.</th><th>Kategori</th><th>Rencana Hasil Kerja</th><th>Indikator Kinerja Individu</th><th>Target</th><th>Perspektif</th><th>Realisasi / Bukti Dukung</th><th>Umpan Balik Berkelanjutan</th></tr></thead>
        <tbody>
          <tr v-for="(item, index) in parseArray(printAssessmentData.work_result_items)" :key="`print-work-${index}`"><td>{{ index + 1 }}</td><td>{{ item.category }}</td><td>{{ item.work_plan }}</td><td>{{ item.individual_performance_indicator }}</td><td>{{ item.target }}</td><td>{{ item.perspective }}</td><td>{{ item.realization_evidence }}</td><td>{{ item.continuous_feedback }}</td></tr>
          <tr v-if="parseArray(printAssessmentData.work_result_items).length === 0"><td colspan="8">Tidak ada rincian hasil kerja.</td></tr>
          <tr><th colspan="7" class="print-final-rating">RATING HASIL KERJA</th><td><strong>{{ printAssessmentData.work_result_rating || '-' }}</strong></td></tr>
        </tbody>
      </table>

      <h3 class="print-section-title">PERILAKU KERJA</h3>
      <table class="print-grid-table print-behavior-table">
        <thead><tr><th>No.</th><th>Perilaku Kerja</th><th>Ekspektasi Khusus Pimpinan</th><th>Umpan Balik Berkelanjutan</th></tr></thead>
        <tbody><tr v-for="(item, index) in parseArray(printAssessmentData.work_behavior_items)" :key="`print-behavior-${index}`"><td>{{ index + 1 }}</td><td>{{ item.behavior_type }}</td><td>{{ item.leader_expectation || '-' }}</td><td>{{ item.continuous_feedback || '-' }}</td></tr></tbody>
      </table>
      <p class="print-footnote">Dokumen ini dicetak dari sistem RuangASN KGTK Provinsi Kepulauan Riau.</p>
    </article>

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
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from "vue";
import { Eye, Pencil, Printer, RotateCcw, Search, Trash2 } from "lucide-vue-next";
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
const printAssessmentData = ref<any | null>(null);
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
const statisticsAssessments = computed(() => assessments.value.filter((assessment) => selectedYear.value === "all" || String(assessment.evaluation_year) === selectedYear.value));
const statisticsEmployeeCount = computed(() => new Set(statisticsAssessments.value.map((assessment) => Number(assessment.user_id)).filter(Number.isFinite)).size);
const averageWorkItems = computed(() => {
  const total = statisticsAssessments.value.reduce((sum, assessment) => sum + parseArray(assessment.work_result_items).length, 0);
  return statisticsAssessments.value.length ? (total / statisticsAssessments.value.length).toFixed(1) : "0.0";
});
const averageBehaviorItems = computed(() => {
  const total = statisticsAssessments.value.reduce((sum, assessment) => sum + parseArray(assessment.work_behavior_items).length, 0);
  return statisticsAssessments.value.length ? (total / statisticsAssessments.value.length).toFixed(1) : "0.0";
});
const yearTrend = computed(() => {
  const groups = new Map<number, any>();
  statisticsAssessments.value.forEach((assessment) => {
    const year = Number(assessment.evaluation_year);
    if (!Number.isFinite(year)) return;
    const group = groups.get(year) || { year, count: 0, scores: [] };
    const rating = String(assessment.organization_performance_rating || "").toLocaleLowerCase("id-ID");
    const ratingIndex = finalRatings.findIndex((item) => item.toLocaleLowerCase("id-ID") === rating);
    if (ratingIndex >= 0) group.scores.push(ratingIndex + 1);
    group.count += 1;
    groups.set(year, group);
  });
  return [...groups.values()].sort((a, b) => a.year - b.year).map((group) => {
    const average = group.scores.length ? group.scores.reduce((sum: number, score: number) => sum + score, 0) / group.scores.length : 0;
    return { ...group, ratingLabel: average ? `${average.toFixed(1)} / 5` : "-", height: average ? Math.max(8, (average / finalRatings.length) * 100) : 0 };
  });
});
const workRatingStats = computed(() => {
  const rated = statisticsAssessments.value.filter((assessment) => workRatings.some((rating) => rating.toLowerCase() === String(assessment.work_result_rating || "").toLowerCase()));
  return workRatings.map((label, index) => {
    const count = rated.filter((assessment) => String(assessment.work_result_rating || "").toLowerCase() === label.toLowerCase()).length;
    return { label, count, percent: rated.length ? Math.round((count / rated.length) * 100) : 0, barPercent: rated.length ? Math.max(count ? 2 : 0, (count / rated.length) * 100) : 0, color: index === 0 ? "bg-amber-400" : index === 1 ? "bg-blue-500" : "bg-emerald-500" };
  });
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
const formatDate = (value: unknown) => {
  if (!value) return "-";
  const dateOnly = String(value).slice(0, 10);
  const date = new Date(`${dateOnly}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" }).format(date);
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
const printAssessment = async (assessment: any) => {
  printAssessmentData.value = assessment;
  await nextTick();
  window.print();
};
const clearPrintAssessment = () => { printAssessmentData.value = null; };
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

onMounted(() => {
  loadData();
  window.addEventListener("afterprint", clearPrintAssessment);
});
onUnmounted(() => window.removeEventListener("afterprint", clearPrintAssessment));
</script>

<style scoped>
.field { display: flex; min-width: 0; flex-direction: column; gap: .4rem; }
.field > span { color: #475569; font-size: .75rem; font-weight: 600; }
.field b { color: #ef4444; }
.field input, .field select, .field textarea { width: 100%; border: 1px solid #dbe3ef; border-radius: .65rem; background: #fff; padding: .65rem .75rem; color: #334155; font-size: .8rem; outline: none; }
.field input:focus, .field select:focus, .field textarea:focus { border-color: #60a5fa; box-shadow: 0 0 0 3px #eff6ff; }
.filter-control { width: 100%; border: 1px solid #e2e8f0; border-radius: .5rem; background: #fff; padding: .625rem .75rem; color: #475569; font-size: .875rem; outline: none; }
.filter-control:focus { border-color: #60a5fa; }

.print-report { display: none; }
@media print {
  @page { size: A4 landscape; margin: 10mm; }
  :global(body) { background: #fff !important; color: #111827 !important; }
  :global(body *) { visibility: hidden !important; }
  .print-report, .print-report * { visibility: visible !important; }
  .print-report { display: block !important; position: absolute; inset: 0; width: 100%; color: #111827; background: #fff; font-family: Arial, sans-serif; font-size: 8pt; }
  .print-letterhead { display: flex; align-items: center; gap: 12px; border-bottom: 2px solid #1685c5; padding: 0 0 9px; margin-bottom: 12px; }
  .print-brand-mark { display: flex; width: 56px; height: 56px; flex: 0 0 56px; align-items: center; justify-content: center; border: 3px solid #0877ba; border-radius: 50%; color: #0877ba; font-size: 10pt; font-weight: 800; }
  .print-brand-name { min-width: 185px; }
  .print-brand-name strong { display: block; font-size: 21pt; letter-spacing: -1px; line-height: 1; }
  .print-brand-name strong span { color: #0877ba; }
  .print-brand-name strong em { color: #f59e0b; font-style: normal; }
  .print-brand-name small, .print-office small { display: block; margin-top: 4px; color: #4b5563; font-size: 7pt; }
  .print-letterhead-divider { width: 2px; height: 52px; margin: 0 3px; background: #1685c5; }
  .print-office { display: flex; flex-direction: column; font-size: 9pt; }
  .print-office strong { color: #0877ba; font-size: 11pt; }
  .print-office b { font-size: 9pt; }
  .print-title, .print-subtitle { margin: 2px 0; text-align: center; font-weight: 700; }
  .print-title { font-size: 13pt; }
  .print-subtitle { font-size: 10pt; }
  .print-period { margin: 8px 0 5px; text-align: center; font-size: 9pt; font-weight: 700; }
  .print-info-table, .print-rating-table, .print-grid-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  .print-info-table th, .print-info-table td, .print-rating-table th, .print-rating-table td, .print-grid-table th, .print-grid-table td { border: 1px solid #374151; padding: 4px 5px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  .print-info-table th, .print-grid-table thead th, .print-section-title, .print-rating-table th { background: #e5eef6 !important; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .print-info-table th { width: 16%; }
  .print-info-table td { width: 34%; }
  .print-info-table tr:first-child th { text-align: center; }
  .print-rating-table { margin-top: 6px; }
  .print-rating-table th { width: 27%; }
  .print-section-title { margin: 7px 0 0; border: 1px solid #374151; padding: 4px 5px; font-size: 9pt; }
  .print-grid-table { font-size: 7pt; }
  .print-grid-table thead th { text-align: center; vertical-align: middle; }
  .print-grid-table th:nth-child(1) { width: 4%; }
  .print-grid-table td:first-child { text-align: center; }
  .print-final-rating { text-align: right !important; }
  .print-behavior-table { font-size: 8pt; }
  .print-behavior-table th:first-child { width: 4%; }
  .print-behavior-table th:nth-child(2) { width: 19%; }
  .print-behavior-table th:nth-child(3) { width: 38%; }
  .print-behavior-table th:nth-child(4) { width: 39%; }
  .print-footnote { margin-top: 8px; color: #6b7280; font-size: 7pt; text-align: right; }
}
</style>
