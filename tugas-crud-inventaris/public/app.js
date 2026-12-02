const API = '/api/barang';
const tbody = document.querySelector('#barangTable');
const dialog = document.querySelector('#barangDialog');
const form = document.querySelector('#barangForm');
const searchInput = document.querySelector('#searchInput');
let barang = [];
let toastTimer;

const rupiah = (value) => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0
}).format(value);

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  if (response.status === 204) return null;
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.errors?.join(' ') || result.message || 'Permintaan gagal.');
  }
  return result;
}

function notify(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function render() {
  const totalStock = barang.reduce((sum, item) => sum + item.stok, 0);
  const totalValue = barang.reduce((sum, item) => sum + item.stok * item.harga, 0);
  document.querySelector('#totalItems').textContent = barang.length;
  document.querySelector('#totalStock').textContent = totalStock.toLocaleString('id-ID');
  document.querySelector('#totalValue').textContent = rupiah(totalValue);
  document.querySelector('#resultCount').textContent = `${barang.length} barang ditampilkan`;

  if (!barang.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty">Belum ada data barang.</td></tr>';
    return;
  }

  tbody.innerHTML = barang.map((item) => `
    <tr>
      <td>${escapeHtml(item.nama)}</td>
      <td><span class="category">${escapeHtml(item.kategori)}</span></td>
      <td><span class="stock">${item.stok.toLocaleString('id-ID')} unit</span></td>
      <td><span class="money">${rupiah(item.harga)}</span></td>
      <td><span class="money">${rupiah(item.harga * item.stok)}</span></td>
      <td><div class="actions">
        <button class="action" data-action="edit" data-id="${item.id}">Edit</button>
        <button class="action delete" data-action="delete" data-id="${item.id}">Hapus</button>
      </div></td>
    </tr>
  `).join('');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

async function loadBarang() {
  try {
    const result = await request(`${API}?q=${encodeURIComponent(searchInput.value)}`);
    barang = result.data;
    render();
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty">Tidak dapat memuat data. Pastikan API berjalan.</td></tr>';
    notify(error.message);
  }
}

function openForm(item = null) {
  form.reset();
  document.querySelector('#formError').textContent = '';
  document.querySelector('#barangId').value = item?.id ?? '';
  document.querySelector('#dialogTitle').textContent = item ? 'Edit Barang' : 'Tambah Barang';
  document.querySelector('#saveButton').textContent = item ? 'Simpan Perubahan' : 'Simpan Barang';
  if (item) {
    document.querySelector('#nama').value = item.nama;
    document.querySelector('#kategori').value = item.kategori;
    document.querySelector('#stok').value = item.stok;
    document.querySelector('#harga').value = item.harga;
  }
  dialog.showModal();
}

document.querySelector('#addButton').addEventListener('click', () => openForm());
document.querySelector('#closeDialog').addEventListener('click', () => dialog.close());
document.querySelector('#cancelDialog').addEventListener('click', () => dialog.close());
searchInput.addEventListener('input', loadBarang);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = document.querySelector('#barangId').value;
  const data = {
    nama: document.querySelector('#nama').value.trim(),
    kategori: document.querySelector('#kategori').value.trim(),
    stok: Number(document.querySelector('#stok').value),
    harga: Number(document.querySelector('#harga').value)
  };
  try {
    const result = await request(id ? `${API}/${id}` : API, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(data)
    });
    dialog.close();
    notify(result.message);
    await loadBarang();
  } catch (error) {
    document.querySelector('#formError').textContent = error.message;
  }
});

tbody.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = Number(button.dataset.id);
  const item = barang.find((entry) => entry.id === id);
  if (button.dataset.action === 'edit') {
    if (item) openForm(item);
    return;
  }
  if (!item || !confirm(`Hapus barang "${item.nama}"?`)) return;
  try {
    await request(`${API}/${id}`, { method: 'DELETE' });
    notify('Barang berhasil dihapus.');
    await loadBarang();
  } catch (error) {
    notify(error.message);
  }
});

loadBarang();
