// js/script.js

// --- FUNGSI UTILITY ---
function setLoggedInUser(user) {
    localStorage.setItem('loggedInUser', JSON.stringify(user));
}

function getLoggedInUser() {
    return JSON.parse(localStorage.getItem('loggedInUser'));
}

function clearLoggedInUser() {
    localStorage.removeItem('loggedInUser');
}

// --- LOGIN FUNCTION ---
function handleLogin() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!email || !password) {
        Swal.fire({
            icon: 'warning',
            title: 'Validasi',
            text: 'Harap isi email dan password!',
            confirmButtonColor: '#007bff'
        });
        return;
    }

    // Menggunakan window.dataPengguna
    const user = window.dataPengguna.find(u => u.email === email && u.password === password);

    if (user) {
        setLoggedInUser(user);
        Swal.fire({
            icon: 'success',
            title: 'Login Berhasil',
            text: `Selamat datang, ${user.nama}!`, 
            confirmButtonText: 'Lanjutkan', 
            confirmButtonColor: '#007bff'
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = 'dashboard.html';
            }
        });
    } else {
        Swal.fire({
            icon: 'error',
            title: 'Login Gagal',
            text: 'Email atau password salah!', 
            confirmButtonColor: '#dc3545'
        });
    }
}

// --- MODAL LUPA PASSWORD & DAFTAR (Simulasi Pop-up) ---
function showLupaPasswordModal() {
    Swal.fire({
        icon: 'info',
        title: 'Lupa Password',
        text: 'Silakan hubungi admin-UT untuk reset password.',
        confirmButtonColor: '#17a2b8'
    });
}

function showDaftarModal() {
    Swal.fire({
        icon: 'question',
        title: 'Buat Akun Baru',
        text: 'Silakan kunjungi website resmi Universitas Terbuka untuk membuat akun.',
        confirmButtonColor: '#28a745'
    });
}

// --- DASHBOARD GREETING ---
function displayGreeting() {
    const user = getLoggedInUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    const jam = new Date().getHours();
    let salam;
    if (jam >= 4 && jam < 11) {
        salam = 'Selamat Pagi';
    } else if (jam >= 11 && jam < 15) {
        salam = 'Selamat Siang';
    } else if (jam >= 15 && jam < 18) {
        salam = 'Selamat Sore';
    } else {
        salam = 'Selamat Malam';
    }

    document.getElementById('greeting').textContent = `${salam}, ${user.nama}!`;
}

// --- TRACKING FUNCTION ---
function handleTracking() {
    const doNumber = document.getElementById('doNumber').value.trim(); 
    const trackingDetail = document.getElementById('trackingDetail');
    trackingDetail.innerHTML = ''; 
    
    // Mengakses window.dataTracking
    const data = window.dataTracking[doNumber]; 

    if (!doNumber) {
        Swal.fire({
            icon: 'warning',
            title: 'Input Diperlukan',
            text: 'Masukkan nomor DO terlebih dahulu',
            confirmButtonColor: '#ffc107'
        });
        return;
    }

    if (!data) {
        Swal.fire({
            icon: 'error',
            title: 'Data Tidak Ditemukan',
            text: `Nomor DO berikut (${doNumber}) tidak tersedia dalam sistem`,
            confirmButtonColor: '#dc3545'
        });
        return;
    }
    
    // Menggabungkan array 'perjalanan' menjadi satu string HTML
    const progressText = data.perjalanan.map(p => 
        `<small>${p.waktu}: ${p.keterangan}</small>`
    ).join('<br>');

    // Menentukan badge color
    const statusLower = data.status.toLowerCase();
    const statusClass = statusLower.includes('diterima') || statusLower.includes('selesai') ? 'bg-success' : 'bg-warning';

    // Jika data ditemukan, tampilkan detail
    trackingDetail.innerHTML = `
        <div class="card p-4 shadow-lg">
            <h5 class="card-title text-primary">Detail Pengiriman DO: ${data.nomorDO}</h5>
            <hr>
            <div class="row">
                <div class="col-md-6">
                    <p><strong>Nama Mahasiswa:</strong> ${data.nama}</p>
                    <p><strong>Tanggal Kirim:</strong> ${data.tanggalKirim}</p>
                    <p><strong>Ekspedisi:</strong> ${data.ekspedisi}</p>
                </div>
                <div class="col-md-6">
                    <p><strong>Status Pengiriman:</strong> <span class="badge ${statusClass}">${data.status}</span></p>
                    <p><strong>Jenis Paket:</strong> ${data.paket}</p>
                    <p><strong>Total Pembayaran:</strong> ${data.total}</p>
                </div>
            </div>
            
            <hr>
            <h6>Riwayat Perjalanan:</h6>
            <div class="p-2 border rounded bg-light">
                ${progressText}
            </div>
        </div>
    `;
}

// --- STOCK FUNCTION ---
function loadStockTable() {
    const tableBody = document.getElementById('stockTableBody');
    tableBody.innerHTML = '';
    
    // Ambil data stok dari Local Storage (yang sudah diset dari data.js)
    const storedBahanAjar = JSON.parse(localStorage.getItem('bahanAjar')) || window.dataBahanAjar; 

    storedBahanAjar.forEach(item => {
        const row = tableBody.insertRow();
        row.innerHTML = `
            <td>${item.kodeBarang}</td>
            <td>${item.namaBarang}</td>
            <td>${item.jenisBarang}</td>
            <td>${item.edisi}</td>
            <td>${item.stok}</td>
            <td>${item.kodeLokasi}</td>
            <td><img src="image/${item.cover}" alt="Cover" style="width: 50px; height: auto;"></td>
        `;
    });
}

function handleAddStock(event) {
    event.preventDefault();
    const kode = document.getElementById('addKode').value;
    const nama = document.getElementById('addNama').value;
    const jenis = document.getElementById('addJenis').value;
    const edisi = document.getElementById('addEdisi').value;
    // 🟢 Fix: Pastikan ID elemen form menggunakan 'addStok' (huruf kecil semua) 🟢
    const stok = parseInt(document.getElementById('addStok').value); 
    const lokasi = document.getElementById('addLokasi').value;
    const cover = document.getElementById('addCover').value;

    if (!kode || !nama || !jenis || !edisi || isNaN(stok) || !lokasi || !cover) {
        Swal.fire({
            icon: 'error',
            title: 'Input Gagal',
            text: 'Harap isi semua kolom dengan benar!',
            confirmButtonColor: '#dc3545'
        });
        return;
    }
    
    // Ambil data stok dari Local Storage
    const storedBahanAjar = JSON.parse(localStorage.getItem('bahanAjar')) || window.dataBahanAjar;

    const newStock = { 
        kodeLokasi: lokasi, 
        kodeBarang: kode, 
        namaBarang: nama, 
        jenisBarang: jenis, 
        edisi: edisi, 
        stok: stok, 
        cover: cover.replace('image/', '') 
    };
    
    storedBahanAjar.push(newStock);
    localStorage.setItem('bahanAjar', JSON.stringify(storedBahanAjar));

    document.getElementById('addStockForm').reset();
    loadStockTable(); 

    Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: 'Data stok bahan ajar baru berhasil ditambahkan.',
        confirmButtonColor: '#28a745'
    });
}

// --- LOGOUT FUNCTION ---
function handleLogout() {
    Swal.fire({
        title: 'Yakin Ingin Logout?',
        text: 'Anda akan keluar dari sistem',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Ya, Logout!'
    }).then((result) => {
        if (result.isConfirmed) {
            clearLoggedInUser();
            Swal.fire({
                icon: 'success',
                title: 'Logout Berhasil',
                text: 'Anda telah keluar dari sistem.',
                confirmButtonColor: '#28a745'
            }).then(() => {
                window.location.href = 'login.html';
            });
        }
    });
}

// --- INIT (Jalankan fungsi sesuai halaman) ---
document.addEventListener('DOMContentLoaded', () => {
    
    // Cek pada halaman selain login, jika tidak ada user, redirect ke login
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage !== 'login.html' && !getLoggedInUser()) {
        window.location.href = 'login.html';
    }

    if (document.getElementById('loginButton')) {
        document.getElementById('loginButton').addEventListener('click', handleLogin);
        document.getElementById('lupaPasswordBtn').addEventListener('click', showLupaPasswordModal);
        document.getElementById('daftarBtn').addEventListener('click', showDaftarModal);
    }

    if (document.getElementById('greeting')) {
        displayGreeting();
    }

    if (document.getElementById('searchDOButton')) {
        document.getElementById('searchDOButton').addEventListener('click', handleTracking);
    }

    if (document.getElementById('stockTableBody')) {
        loadStockTable();
        document.getElementById('addStockForm').addEventListener('submit', handleAddStock);
    }

    if (document.getElementById('logoutBtn')) {
        document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    }
    
    // Logo/Header click kembali ke dashboard
    const logoLink = document.getElementById('logoLink');
    if (logoLink) {
        logoLink.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'dashboard.html';
        });
    }
});