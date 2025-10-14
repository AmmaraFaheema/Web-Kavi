document.addEventListener('DOMContentLoaded', () => {
    const menuLinks = document.querySelectorAll('.sidebar-nav a');
    const contentArea = document.getElementById('content-area');
    const headerTitle = document.getElementById('header-title');

    let spendingPieChart, spendingBarChart;

    const weeklyData = { pie: { labels: ['Kopi & Nongkrong', 'Makanan', 'Transportasi', 'Belanja'], data: [180000, 125000, 75000, 70000], }, bar: { labels: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'], data: [65000, 60000, 85000, 70000, 68000, 82000, 75000], } };
    const monthlyData = { pie: { labels: ['Kopi & Nongkrong', 'Makanan', 'Transportasi', 'Belanja', 'Tagihan'], data: [720000, 500000, 300000, 280000, 450000], }, bar: { labels: ['Minggu 1', 'Minggu 2', 'Minggu 3', 'Minggu 4'], data: [550000, 620000, 480000, 600000], } };
    let smartMoneyCategories = ["Transportasi", "Makanan dan minuman", "Kos Bulanan", "Healing time", "Self reward", "Kebutuhan bulanan", "Skincare"];
    let billBuddyState = { mode: 'manual', totalBill: 123000, participants: [ { name: 'Sasa', amount: 12300 }, { name: 'Budi', amount: 25000 }, { name: 'Cinta', amount: 15000 }, { name: 'Dodi', amount: 10000 }, { name: 'Eka', amount: 20000 }, { name: 'Fafa', amount: 18000 }, { name: 'Gigi', amount: 10700 }, { name: 'Hani', amount: 12000 }, ] };
    
    const accountData = {
        name: 'Nasya',
        savingsPercentage: 5,
    };

    const formatRupiah = (value) => `Rp ${new Intl.NumberFormat('id-ID').format(value)}`;

    function renderSpendingTrackerHTML() { const totalSpending = weeklyData.pie.data.reduce((a, b) => a + b, 0); const largestSpending = Math.max(...weeklyData.pie.data); const largestCategory = weeklyData.pie.labels[weeklyData.pie.data.indexOf(largestSpending)]; const percentage = ((largestSpending / totalSpending) * 100).toFixed(0); const categoryListHTML = weeklyData.pie.labels.map((label, index) => `<li class="flex justify-between items-center text-sm mb-2"><span class="text-[var(--light-gray)]">${label}</span><span class="font-semibold text-[var(--dark-blue)]">${formatRupiah(weeklyData.pie.data[index])}</span></li>`).join(''); return `<div class="flex flex-col h-full space-y-4"><div class="grid grid-cols-1 lg:grid-cols-2 gap-4"><div class="bg-white p-4 rounded-xl shadow-md flex items-center justify-center h-64"><canvas id="spendingPieChart"></canvas></div><div class="bg-white p-6 rounded-xl shadow-md"><h3 class="text-lg font-bold text-[var(--dark-blue)] mb-4">Kategori</h3><ul id="category-list">${categoryListHTML}</ul></div></div><div class="bg-[var(--blue)] text-white text-center py-3 px-6 rounded-full shadow-md flex-shrink-0">Anda menghabiskan <strong>${percentage}%</strong> dari uang jajan untuk <strong>${largestCategory}</strong></div><div class="bg-white p-4 rounded-xl shadow-md flex-grow flex flex-col"><div class="flex justify-center mb-2 flex-shrink-0"><div class="toggle-switch"><span class="glider"></span><button id="monthlyBtn">Bulanan</button><button id="weeklyBtn" class="active">Mingguan</button></div></div><div class="relative flex-grow"><canvas id="spendingBarChart"></canvas></div></div></div>`; }
    function createCharts(data) { if (spendingPieChart) spendingPieChart.destroy(); if (spendingBarChart) spendingBarChart.destroy(); const pieCtx = document.getElementById('spendingPieChart')?.getContext('2d'); const barCtx = document.getElementById('spendingBarChart')?.getContext('2d'); if (!pieCtx || !barCtx) return; spendingPieChart = new Chart(pieCtx, { type: 'doughnut', data: { labels: data.pie.labels, datasets: [{ data: data.pie.data, backgroundColor: ['#113F67', '#34699A', '#58A0C8', '#FDEE68', '#A2D2FF'], borderColor: '#fff', borderWidth: 4, }] }, options: { responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context) => `${context.label}: ${formatRupiah(context.raw)}` } } } } }); spendingBarChart = new Chart(barCtx, { type: 'bar', data: { labels: data.bar.labels, datasets: [{ label: 'Pengeluaran', data: data.bar.data, backgroundColor: '#58A0C8', borderRadius: 6, barPercentage: 0.6 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context) => `Pengeluaran: ${formatRupiah(context.raw)}` } } }, scales: { y: { beginAtZero: true, grid: { display: false }, ticks: { callback: (value) => `${value / 1000}k` } }, x: { grid: { display: false } } } } }); }
    function initSpendingTrackerListeners() { const weeklyBtn = document.getElementById('weeklyBtn'); const monthlyBtn = document.getElementById('monthlyBtn'); const glider = document.querySelector('.glider'); if (!weeklyBtn || !monthlyBtn || !glider) return; weeklyBtn.addEventListener('click', () => { glider.style.transform = 'translateX(100%)'; createCharts(weeklyData); }); monthlyBtn.addEventListener('click', () => { glider.style.transform = 'translateX(0%)'; createCharts(monthlyData); }); glider.style.transform = 'translateX(100%)'; }

    function renderSmartMoneyPage() { const categoryListHTML = smartMoneyCategories.map((category, index) => `<div class="category-item"><span class="category-name">${category}</span><button class="btn-delete-category" data-index="${index}">Hapus</button></div>`).join(''); const mainHTML = `<div class="bg-white p-6 rounded-xl shadow-md h-full flex flex-col"><h3 class="text-xl font-bold text-[var(--dark-blue)] mb-6 flex-shrink-0">Kategori</h3><div id="category-list-container" class="flex-grow overflow-y-auto pr-2">${categoryListHTML}</div><button id="addCategoryBtn" class="btn-add-category flex-shrink-0">+ Tambah Kategori</button></div>`; contentArea.innerHTML = mainHTML; initSmartMoneyListeners(); }
    function initSmartMoneyListeners() { const addBtn = document.getElementById('addCategoryBtn'); const categoryContainer = document.getElementById('category-list-container'); addBtn.addEventListener('click', () => { const newCategory = prompt("Masukkan nama kategori baru:"); if (newCategory && newCategory.trim() !== '') { smartMoneyCategories.push(newCategory.trim()); renderSmartMoneyPage(); } }); categoryContainer.addEventListener('click', (event) => { if (event.target.classList.contains('btn-delete-category')) { const index = parseInt(event.target.dataset.index, 10); if (confirm(`Apakah Anda yakin ingin menghapus kategori "${smartMoneyCategories[index]}"?`)) { smartMoneyCategories.splice(index, 1); renderSmartMoneyPage(); } } }); }

    function renderBillBuddyPage() { const isManualMode = billBuddyState.mode === 'manual'; const participantsHTML = billBuddyState.participants.map((p, index) => `<div class="participant-item"><i class="ri-user-line icon"></i><div class="details"><span class="name">${p.name}</span>${isManualMode ? `<input type="number" class="participant-amount-input" data-index="${index}" value="${p.amount}" placeholder="0">` : `<span class="amount">${formatRupiah(p.amount)}</span>`}</div></div>`).join(''); const mainHTML = `<div class="bg-white p-6 rounded-xl shadow-md h-full flex flex-col space-y-4"><div class="flex justify-center"><div class="bill-buddy-toggle"><button id="mode-rata" class="${!isManualMode ? 'active' : ''}">Dibagi secara rata</button><button id="mode-manual" class="${isManualMode ? 'active' : ''}">Dibagi secara manual</button></div></div><div class="border-2 border-dashed border-gray-300 rounded-xl p-6 flex-grow flex flex-col space-y-4">${!isManualMode ? `<div><input type="number" id="total-bill-input" class="bill-input-total" placeholder="Masukkan nominal total" value="${billBuddyState.totalBill || ''}"></div>` : ''}<div class="participant-list flex-grow">${participantsHTML}</div></div><div class="flex justify-between items-center"><button class="btn-bill-report flex items-center gap-2"><i class="ri-lock-line"></i><span>Unduh laporan</span></button><button id="save-bill-btn" class="btn-bill-save">Simpan</button></div></div>`; contentArea.innerHTML = mainHTML; initBillBuddyListeners(); }
    function initBillBuddyListeners() { document.getElementById('mode-rata')?.addEventListener('click', () => { billBuddyState.mode = 'rata'; const total = billBuddyState.totalBill; const count = billBuddyState.participants.length; const amountPerPerson = count > 0 ? total / count : 0; billBuddyState.participants.forEach(p => p.amount = amountPerPerson); renderBillBuddyPage(); }); document.getElementById('mode-manual')?.addEventListener('click', () => { billBuddyState.mode = 'manual'; renderBillBuddyPage(); }); document.getElementById('total-bill-input')?.addEventListener('input', (e) => { const total = parseFloat(e.target.value) || 0; billBuddyState.totalBill = total; const count = billBuddyState.participants.length; const amountPerPerson = count > 0 ? total / count : 0; billBuddyState.participants.forEach(p => p.amount = amountPerPerson); renderBillBuddyPage(); }); document.querySelector('.participant-list')?.addEventListener('input', (e) => { if (e.target.classList.contains('participant-amount-input')) { const index = parseInt(e.target.dataset.index); const amount = parseFloat(e.target.value) || 0; billBuddyState.participants[index].amount = amount; } }); document.getElementById('save-bill-btn')?.addEventListener('click', () => { alert('Data tagihan tersimpan! (Simulasi)'); console.log('Data yang akan disimpan:', billBuddyState); }); }

    function renderAccountPage() {
        const mainHTML = `
            <div class="bg-white p-6 rounded-xl shadow-md h-full flex flex-col">
                <!-- Header Profil -->
                <div class="profile-header">
                    <div class="profile-icon-wrapper">
                        <i class="ri-user-line"></i>
                    </div>
                    <div class="profile-info">
                        <h3>${accountData.name}</h3>
                        <div class="progress-container">
                            <div id="savingsProgressBar" class="progress-bar" style="width: 0%;"></div>
                        </div>
                        <p class="savings-caption">*Anda berhasil hemat ${accountData.savingsPercentage}%</p>
                    </div>
                </div>

                <!-- Konten Utama (Placeholder) -->
                <div class="border-2 border-dashed border-gray-300 rounded-xl flex-grow flex items-center justify-center">
                    <p class="text-gray-400">Area untuk detail dan pengaturan akun akan tersedia di sini.</p>
                </div>
                
                <!-- Tombol Aksi -->
                <div class="mt-4 flex justify-end">
                    <button id="saveAccountBtn" class="btn-account-save">Simpan</button>
                </div>
            </div>
        `;
        
        contentArea.innerHTML = mainHTML;
        
        setTimeout(() => {
            const progressBar = document.getElementById('savingsProgressBar');
            if(progressBar) {
                progressBar.style.width = `${accountData.savingsPercentage}%`;
            }
        }, 100);

        initAccountListeners();
    }

    function initAccountListeners() {
        const saveBtn = document.getElementById('saveAccountBtn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                alert('Perubahan profil disimpan! (Simulasi)');
            });
        }
    }

    function setContent(menu) {
        menuLinks.forEach(link => link.classList.remove('active-menu'));
        menu.classList.add('active-menu');
        
        const menuText = menu.textContent;
        headerTitle.textContent = menuText;

        if (menu.id === 'menu-spending') {
            contentArea.innerHTML = renderSpendingTrackerHTML();
            setTimeout(() => { createCharts(weeklyData); initSpendingTrackerListeners(); }, 0);
        } else if (menu.id === 'menu-smart') {
            renderSmartMoneyPage();
        } else if (menu.id === 'menu-bill') {
            renderBillBuddyPage();
        } else if (menu.id === 'menu-accounts') {
            renderAccountPage();
        } else { 
            contentArea.innerHTML = `
                <div class="bg-white p-8 rounded-xl shadow-md">
                    <h3 class="text-xl font-bold text-[var(--dark-blue)]">${menuText}</h3>
                    <p class="text-[var(--light-gray)] mt-2">Selamat datang di dashboard Kavi! Halaman utama akan segera tersedia.</p>
                </div>
            `;
        }
    }

    setContent(document.getElementById('menu-dashboard'));

    menuLinks.forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            setContent(link);
        });
    });
});

