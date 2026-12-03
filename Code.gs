/**
 * ============================================================================
 * SISTEM PENDATAAN ULANG SANTRI - TPQ AL-QOMAR (DENPASAR, BALI)
 * Google Apps Script backend untuk formulir publik dan daftar admin terbatas.
 * ============================================================================
 */

const SPREADSHEET_ID = '1naYiJwP2DBBp31j_82pQXRZs11GdsrI9kL4QLOu8MSI';
const SHEET_NAME = 'Data Santri';
const DATA_START_ROW = 6;

/**
 * Isi dengan email Google pengurus yang diizinkan melihat daftar santri.
 * Endpoint daftar akan ditolak jika email aktif tidak tersedia atau tidak ada
 * dalam daftar ini. Jangan pernah mengirim nama santri ke endpoint publik.
 */
const ALLOWED_VIEWER_EMAILS = [
  // 'admin@example.com'
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🕌 TPQ Al-Qomar')
    .addItem('⚙️ Setup Format Tabel Awal', 'setupInitialSheet')
    .addToUi();
}

function getTargetSpreadsheet() {
  try {
    return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID);
  } catch (err) {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
}

/** Membuat format header dan validasi spreadsheet, jika diperlukan. */
function setupInitialSheet() {
  const ss = getTargetSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    sheet.setName(SHEET_NAME);
  }

  sheet.getRange('A1:S5').breakApart().clearContent().clearFormat();
  sheet.getRange('A1:S1').merge()
    .setValue('DATA SANTRI TPQ AL-QOMAR (PENDATAAN ULANG)')
    .setBackground('#0b462c').setFontColor('#ffffff').setFontWeight('bold')
    .setFontSize(13).setHorizontalAlignment('center').setVerticalAlignment('middle');
  sheet.setRowHeight(1, 36);
  sheet.getRange('A2:S2').merge()
    .setValue('Musholla Al-Qomar — Jl. Pura Demak No. 5, Pemecutan Klod, Kec. Denpasar Barat, Kota Denpasar, Bali 80119 | Kepala TPQ: Ustadz Faqih')
    .setBackground('#d8efe3').setFontColor('#0b462c').setFontSize(10)
    .setHorizontalAlignment('center').setVerticalAlignment('middle');
  sheet.setRowHeight(2, 24);
  sheet.setRowHeight(3, 10);

  const singleHeaders = [
    ['A', 'No'], ['B', 'No. Induk'], ['C', 'Nama Lengkap Santri'],
    ['G', 'Jenis Kelamin'], ['H', 'Nama Ayah'], ['L', 'No. Telepon Ayah'],
    ['M', 'Nama Ibu'], ['Q', 'No. Telepon Ibu'], ['R', 'Alamat Domisili'],
    ['S', 'Waktu Input']
  ];
  singleHeaders.forEach(function(item) {
    sheet.getRange(item[0] + '4:' + item[0] + '5').merge().setValue(item[1]);
  });

  [
    { range: 'D4:F4', title: 'TTL Santri', startCol: 4 },
    { range: 'I4:K4', title: 'TTL Ayah', startCol: 9 },
    { range: 'N4:P4', title: 'TTL Ibu', startCol: 14 }
  ].forEach(function(group) {
    sheet.getRange(group.range).merge().setValue(group.title);
    sheet.getRange(5, group.startCol, 1, 3).setValues([['Tempat', 'Tgl & Bln', 'Tahun']]);
  });

  sheet.getRange('A4:S5')
    .setBackground('#146c43').setFontColor('#ffffff').setFontWeight('bold')
    .setFontSize(10).setHorizontalAlignment('center').setVerticalAlignment('middle')
    .setWrap(true)
    .setBorder(true, true, true, true, true, true, '#ffffff', SpreadsheetApp.BorderStyle.SOLID);
  sheet.setRowHeight(4, 24);
  sheet.setRowHeight(5, 24);

  [45, 115, 215, 125, 105, 65, 120, 195, 125, 105, 65, 145, 195, 125, 105, 65, 145, 265, 145]
    .forEach(function(width, index) { sheet.setColumnWidth(index + 1, width); });

  const maxRows = 995;
  [2, 12, 17].forEach(function(col) {
    sheet.getRange(DATA_START_ROW, col, maxRows, 1).setNumberFormat('@');
  });
  sheet.getRange(DATA_START_ROW, 1, maxRows, 19).setVerticalAlignment('middle');
  sheet.getRange(DATA_START_ROW, 1, maxRows, 2).setHorizontalAlignment('center');
  sheet.getRange(DATA_START_ROW, 5, maxRows, 3).setHorizontalAlignment('center');
  sheet.getRange(DATA_START_ROW, 10, maxRows, 2).setHorizontalAlignment('center');
  sheet.getRange(DATA_START_ROW, 15, maxRows, 2).setHorizontalAlignment('center');
  sheet.getRange(DATA_START_ROW, 18, maxRows, 1).setWrap(true);

  const jkRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Laki-Laki', 'Perempuan'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(DATA_START_ROW, 7, maxRows, 1).setDataValidation(jkRule);
  sheet.setFrozenRows(5);
  ss.toast('Format tabel awal TPQ Al-Qomar berhasil dibuat!', 'Setup Selesai ✅', 5);
}

function toTitleCase(str) {
  if (!str) return '';
  return str.toString().trim().replace(/\s+/g, ' ').toLowerCase()
    .replace(/(^|[\s\-\/\.])([a-z])/g, function(match, sep, char) {
      return sep + char.toUpperCase();
    });
}

function parseTanggal(dateStr) {
  if (!dateStr) return { tgl: '', thn: '' };
  const bulanIndo = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const parts = dateStr.toString().trim().split('-');
  if (parts.length !== 3) return { tgl: dateStr, thn: '' };
  const bulanIndex = parseInt(parts[1], 10) - 1;
  return {
    tgl: parseInt(parts[2], 10) + ' ' + (bulanIndo[bulanIndex] || parts[1]),
    thn: parts[0]
  };
}

function cleanPhone(phone) {
  if (!phone) return '';
  return phone.toString().trim().replace(/[^\d+]/g, '');
}

function createJsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Email tidak dapat dikirim oleh pemanggil; hanya identitas sesi Google yang dipakai. */
function getAuthorizedViewerEmail_() {
  const email = Session.getActiveUser().getEmail().trim().toLowerCase();
  const allowed = ALLOWED_VIEWER_EMAILS.map(function(item) {
    return item.trim().toLowerCase();
  });
  return email && allowed.indexOf(email) !== -1 ? email : '';
}

/**
 * GET ?action=students mengembalikan hanya nama santri dan nama ayah, dan hanya
 * untuk email pengurus yang diizinkan. GET biasa hanya mengembalikan status API.
 */
function doGet(e) {
  const action = e && e.parameter ? e.parameter.action : '';
  if (action !== 'students') {
    return createJsonResponse({
      status: 'online',
      service: 'API Pendataan Ulang Santri TPQ Al-Qomar',
      timestamp: new Date().toISOString()
    });
  }

  const email = getAuthorizedViewerEmail_();
  if (!email) {
    return createJsonResponse({
      status: 'error',
      message: 'Akses daftar santri hanya tersedia untuk pengurus yang diizinkan.'
    });
  }

  try {
    const sheet = getTargetSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet || sheet.getLastRow() < DATA_START_ROW) {
      return createJsonResponse({ status: 'success', data: [] });
    }

    const count = sheet.getLastRow() - DATA_START_ROW + 1;
    const values = sheet.getRange(DATA_START_ROW, 3, count, 6).getDisplayValues();
    const data = values
      .filter(function(row) { return row[0].trim() && row[5].trim(); })
      .map(function(row) { return { namaSantri: row[0], namaAyah: row[5] }; });
    return createJsonResponse({ status: 'success', data: data });
  } catch (err) {
    return createJsonResponse({ status: 'error', message: 'Gagal membaca data santri.' });
  }
}

/** Public form submission endpoint. The table-reading endpoint remains restricted. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  let lockAcquired = false;
  try {
    lock.waitLock(15000);
    lockAcquired = true;

    let data = {};
    if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      data = e.parameter;
    } else {
      return createJsonResponse({ status: 'error', message: 'Data formulir tidak diterima oleh server.' });
    }

    if (!data.namaSantri || !data.tempatSantri || !data.tglLahirSantri || !data.jenisKelamin ||
        !data.namaAyah || !data.telpAyah || !data.namaIbu || !data.telpIbu || !data.alamatDomisili) {
      return createJsonResponse({ status: 'error', message: 'Mohon lengkapi seluruh kolom yang bertanda wajib (*).' });
    }

    const ss = getTargetSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
    const lastRow = Math.max(sheet.getLastRow(), DATA_START_ROW - 1);
    const nextRow = lastRow + 1;
    const nomorUrut = nextRow - DATA_START_ROW + 1;
    const ttlSantri = parseTanggal(data.tglLahirSantri);
    const ttlAyah = parseTanggal(data.tglLahirAyah);
    const ttlIbu = parseTanggal(data.tglLahirIbu);
    const waktuInput = Utilities.formatDate(new Date(), 'Asia/Makassar', 'dd/MM/yyyy HH:mm');
    const namaSantriFormatted = toTitleCase(data.namaSantri);

    const rowValues = [
      nomorUrut, '', namaSantriFormatted, toTitleCase(data.tempatSantri),
      ttlSantri.tgl, ttlSantri.thn, toTitleCase(data.jenisKelamin),
      toTitleCase(data.namaAyah), toTitleCase(data.tempatAyah),
      ttlAyah.tgl, ttlAyah.thn, cleanPhone(data.telpAyah),
      toTitleCase(data.namaIbu), toTitleCase(data.tempatIbu),
      ttlIbu.tgl, ttlIbu.thn, cleanPhone(data.telpIbu),
      toTitleCase(data.alamatDomisili), waktuInput
    ];

    const targetRange = sheet.getRange(nextRow, 1, 1, rowValues.length);
    targetRange.setValues([rowValues]);
    targetRange.setBorder(true, true, true, true, true, true, '#d9d9d9', SpreadsheetApp.BorderStyle.SOLID);
    if (nomorUrut % 2 === 0) targetRange.setBackground('#f7fbf9');

    return createJsonResponse({ status: 'success', nomorUrut: nomorUrut, nama: namaSantriFormatted });
  } catch (err) {
    return createJsonResponse({ status: 'error', message: 'Terjadi kendala saat menyimpan data: ' + err.message });
  } finally {
    if (lockAcquired) lock.releaseLock();
  }
}
