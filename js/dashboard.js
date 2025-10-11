document.addEventListener('DOMContentLoaded', () => {
      const LS_USER_KEY = 'user';
      const LS_TX_KEY = 'kavi_transactions';

      const usernameDisplay = document.getElementById('usernameDisplay');
      const incomeDisplay = document.getElementById('incomeDisplay');
      const expenseDisplay = document.getElementById('expenseDisplay');
      const addTxBtn = document.getElementById('addTxBtn');
      const txModal = document.getElementById('txModal');
      const txClose = document.getElementById('txClose');
      const txSave = document.getElementById('txSave');
      const txNominal = document.getElementById('txNominal');
      const txCategory = document.getElementById('txCategory');
      const txDate = document.getElementById('txDate');
      const txNote = document.getElementById('txNote');
      const historyList = document.getElementById('historyList');
      const historyCount = document.getElementById('historyCount');
      const scorePercentEl = document.getElementById('scorePercent');
      const scoreBarEl = document.getElementById('scoreBar');
      const popupSuccess = document.getElementById('popup-success');
      const popupCloseBtn = document.getElementById('popup-close-btn');

      const menuBtn = document.getElementById('menuBtn');
      const sidebar = document.querySelector('.sidebar');
      const contentArea = document.getElementById('content-area');
      const headerTitle = document.getElementById('header-title');
      const menuLinks = document.querySelectorAll('.sidebar-nav a');

      function formatRp(value) {
        if (value === null || value === undefined) return 'Rp -';
        const num = Number(value);
        if (isNaN(num)) return 'Rp -';
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
      }

      function loadUsername() {
        const raw = localStorage.getItem(LS_USER_KEY);
        if (!raw) { usernameDisplay.textContent = 'Nama Pengguna'; return; }
        try { const user = JSON.parse(raw); usernameDisplay.textContent = user.name || user.email || 'Nama Pengguna'; }
        catch (e) { usernameDisplay.textContent = 'Nama Pengguna'; }
      }
      function loadTransactions() { try { return JSON.parse(localStorage.getItem(LS_TX_KEY)) || []; } catch (e) { return []; } }
      function saveTransactions(arr) { localStorage.setItem(LS_TX_KEY, JSON.stringify(arr)); }

      let pieChart = null;
      function initPieChart() {
        const canvas = document.getElementById('scorePie');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        try {
          pieChart = new Chart(ctx, {
            type: 'doughnut',
            data: { labels: ['Pemasukan Terpakai', 'Sisa'], datasets: [{ data: [0, 100], backgroundColor: ['#113F67', '#58A0C8'], borderWidth: 0 }] },
            options: { cutout: '45%', responsive: false, plugins: { legend: { display: false } } }
          });
        } catch (e) { console.warn('Chart init error', e); pieChart = null; }
      }
      function updatePieChart(income, expense) {
        if (!pieChart) return;
        if (income <= 0) pieChart.data.datasets[0].data = [0, 100];
        else {
          const used = Math.min(100, (expense / income) * 100);
          pieChart.data.datasets[0].data = [used, Math.max(0, 100 - used)];
        }
        pieChart.update();
      }

      function renderHistory(txs) {
        if (!historyList) return;
        if (!txs || txs.length === 0) {
          historyList.innerHTML = '<div class="text-[var(--light-gray)]">Belum ada transaksi.</div>';
          historyCount && (historyCount.textContent = '0 transaksi');
          return;
        }
        const items = txs.slice().reverse().map(t => {
          const d = new Date(t.date);
          const dateStr = isNaN(d) ? t.date : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
          const amountStr = formatRp(t.amount);
          return `<div class="flex items-center justify-between border-b border-[var(--light-blue)]/30 pb-2">
            <div>
              <div class="text-[14px] text-[var(--dark-blue)] font-medium">${dateStr}</div>
              <div class="text-sm text-[var(--light-gray)]">${t.category === 'income' ? 'Pemasukan' : (t.category || '')} ${t.note ? '· ' + t.note : ''}</div>
            </div>
            <div class="text-[14px] font-medium">${amountStr}</div>
          </div>`;
        }).join('');
        historyList.innerHTML = items;
        historyCount && (historyCount.textContent = `${txs.length} transaksi`);
      }

      function computeSummaryAndRender() {
        const txs = loadTransactions();
        const now = new Date();
        const cm = now.getMonth(), cy = now.getFullYear();
        let income = 0, expense = 0;
        txs.forEach(t => {
          const d = new Date(t.date);
          if (d.getMonth() === cm && d.getFullYear() === cy) {
            const val = Number(t.amount) || 0;
            if (t.category === 'income') income += val;
            else expense += val;
          }
        });
        incomeDisplay && (incomeDisplay.textContent = income > 0 ? formatRp(income) : 'Rp -');
        expenseDisplay && (expenseDisplay.textContent = expense > 0 ? formatRp(expense) : 'Rp -');
        renderHistory(txs);
        const score = income > 0 ? Math.round(Math.max(0, Math.min(100, 100 * (income - expense) / income))) : 0;
        scorePercentEl && (scorePercentEl.textContent = score > 0 ? `${score}%` : '-');
        scoreBarEl && (scoreBarEl.style.width = score > 0 ? `${Math.max(4, score)}%` : '0%');
        updatePieChart(income, expense);
      }

      contentArea.addEventListener('click', (ev) => {
        if (ev.target && (ev.target.id === 'addTxBtn' || ev.target.closest('#addTxBtn'))) {
          txNominal.value = '';
          txCategory.value = 'income';
          txDate.value = new Date().toISOString().slice(0, 10);
          txNote.value = '';
          txModal.classList.remove('hidden');
          txModal.classList.add('flex');
        }
      });

      txClose && txClose.addEventListener('click', () => {
        txModal.classList.add('hidden');
        txModal.classList.remove('flex');
      });

      txSave && txSave.addEventListener('click', () => {
        const amount = Number(txNominal.value);
        const category = txCategory.value;
        const date = txDate.value;
        const note = txNote.value.trim();
        if (!amount || !date) {
          alert('Mohon isi nominal dan tanggal.');
          return;
        }
        const txs = loadTransactions();
        txs.push({ id: Date.now(), amount, category, date, note });
        saveTransactions(txs);
        txModal.classList.add('hidden');
        txModal.classList.remove('flex');
        popupSuccess.classList.remove('hidden');
        computeSummaryAndRender();
      });

      popupCloseBtn && popupCloseBtn.addEventListener('click', () => {
        popupSuccess.classList.add('hidden');
      });

      [txModal, popupSuccess].forEach(modal => {
        modal && modal.addEventListener('click', (e) => {
          if (e.target === modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
          }
        });
      });


      menuBtn && menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sidebar.classList.toggle('active');
      });

      document.addEventListener('click', (ev) => {
        if (sidebar.classList.contains('active') && !sidebar.contains(ev.target) && !menuBtn.contains(ev.target)) {
          sidebar.classList.remove('active');
        }
      });

      let spendingPieChart = null, spendingBarChart = null;
      const weeklyData = {
        pie: { labels: ['Kopi & Nongkrong', 'Makanan', 'Transportasi', 'Belanja'], data: [180000, 125000, 75000, 70000] },
        bar: { labels: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'], data: [65000, 60000, 85000, 70000, 68000, 82000, 75000] }
      };
      const monthlyData = {
        pie: { labels: ['Kopi & Nongkrong', 'Makanan', 'Transportasi', 'Belanja', 'Tagihan'], data: [720000, 500000, 300000, 280000, 450000] },
        bar: { labels: ['Minggu 1', 'Minggu 2', 'Minggu 3', 'Minggu 4'], data: [550000, 620000, 480000, 600000] }
      };
      let smartMoneyCategories = ["Transportasi", "Makanan dan minuman", "Kos Bulanan", "Healing time", "Self reward", "Kebutuhan bulanan", "Skincare"];
      let billBuddyState = {
        mode: 'manual', totalBill: 123000, participants: [
          { name: 'Sasa', amount: 12300 }, { name: 'Budi', amount: 25000 }, { name: 'Cinta', amount: 15000 }, { name: 'Dodi', amount: 10000 },
          { name: 'Eka', amount: 20000 }, { name: 'Fafa', amount: 18000 }, { name: 'Gigi', amount: 10700 }, { name: 'Hani', amount: 12000 }
        ]
      };
      const accountData = { name: 'Nasya', savingsPercentage: 5 };
      const formatRupiah = v => `Rp ${new Intl.NumberFormat('id-ID').format(v)}`;

      function renderSpendingTrackerHTML() {
        const totalSpending = weeklyData.pie.data.reduce((a, b) => a + b, 0);
        const largestSpending = Math.max(...weeklyData.pie.data);
        const largestCategory = weeklyData.pie.labels[weeklyData.pie.data.indexOf(largestSpending)];
        const percentage = ((largestSpending / totalSpending) * 100).toFixed(0);
        const categoryListHTML = weeklyData.pie.labels.map((label, i) => `<li class="flex justify-between items-center text-sm mb-2"><span class="text-[var(--light-gray)]">${label}</span><span class="font-semibold text-[var(--dark-blue)]">${formatRupiah(weeklyData.pie.data[i])}</span></li>`).join('');
        return `
      <div class="flex flex-col h-full space-y-4">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="bg-white p-4 rounded-xl shadow-md flex items-center justify-center h-64"><canvas id="spendingPieChart"></canvas></div>
          <div class="bg-white p-6 rounded-xl shadow-md">
            <h3 class="text-lg font-bold text-[var(--dark-blue)] mb-4">Kategori</h3>
            <ul id="category-list">${categoryListHTML}</ul>
          </div>
        </div>
        <div class="bg-[var(--blue)] text-white text-center py-3 px-6 rounded-full shadow-md flex-shrink-0">Anda menghabiskan <strong>${percentage}%</strong> dari uang jajan untuk <strong>${largestCategory}</strong></div>
        <div class="bg-white p-4 rounded-xl shadow-md flex-grow flex flex-col">
          <div class="flex justify-center mb-2 flex-shrink-0">
            <div class="toggle-switch" role="tablist" aria-label="Interval toggle">
              <span class="glider"></span>
              <button id="monthlyBtn" type="button">Bulanan</button>
              <button id="weeklyBtn" type="button" class="active">Mingguan</button>
            </div>
          </div>
          <div class="relative flex-grow"><canvas id="spendingBarChart"></canvas></div>
        </div>
      </div>
    `;
      }

      function createCharts(data) {
        if (spendingPieChart) { spendingPieChart.destroy(); }
        if (spendingBarChart) { spendingBarChart.destroy(); }

        const pieEl = document.getElementById('spendingPieChart');
        const barEl = document.getElementById('spendingBarChart');
        if (!pieEl || !barEl) return;

        spendingPieChart = new Chart(pieEl.getContext('2d'), {
          type: 'doughnut',
          data: { labels: data.pie.labels, datasets: [{ data: data.pie.data, backgroundColor: ['#113F67', '#34699A', '#58A0C8', '#FDEE68', '#A2D2FF'], borderColor: '#fff', borderWidth: 4 }] },
          options: { responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `${ctx.label}: ${formatRupiah(ctx.raw)}` } } } }
        });

        spendingBarChart = new Chart(barEl.getContext('2d'), {
          type: 'bar',
          data: { labels: data.bar.labels, datasets: [{ label: 'Pengeluaran', data: data.bar.data, backgroundColor: '#58A0C8', borderRadius: 6, barPercentage: 0.6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `Pengeluaran: ${formatRupiah(ctx.raw)}` } } }, scales: { y: { beginAtZero: true, grid: { display: false }, ticks: { callback: v => `${v / 1000}k` } }, x: { grid: { display: false } } } }
        });
      }

      function initSpendingTrackerListeners() {
        const weeklyBtn = document.getElementById('weeklyBtn');
        const monthlyBtn = document.getElementById('monthlyBtn');
        const glider = document.querySelector('.glider');
        if (!weeklyBtn || !monthlyBtn || !glider) return;
        weeklyBtn.classList.add('active');
        monthlyBtn.classList.remove('active');
        glider.style.transform = 'translateX(100%)';
        createCharts(weeklyData);
        weeklyBtn.addEventListener('click', () => { glider.style.transform = 'translateX(100%)'; weeklyBtn.classList.add('active'); monthlyBtn.classList.remove('active'); createCharts(weeklyData); });
        monthlyBtn.addEventListener('click', () => { glider.style.transform = 'translateX(0%)'; monthlyBtn.classList.add('active'); weeklyBtn.classList.remove('active'); createCharts(monthlyData); });
      }

      function renderSmartMoneyPage() {
        const categoryListHTML = smartMoneyCategories.map((category, index) => `<div class="category-item flex items-center justify-between mb-3"><span class="category-name px-4 py-2 rounded-full">${category}</span><button class="btn-delete-category px-3 py-2 rounded-full bg-red-500 text-white" data-index="${index}">Hapus</button></div>`).join('');
        const mainHTML = `
        <div class="bg-white p-6 rounded-xl shadow-md h-full flex flex-col"><h3 class="text-xl font-bold text-[var(--dark-blue)] mb-6">Kategori</h3><div id="category-list-container" class="flex-grow overflow-y-auto pr-2">${categoryListHTML}</div><button id="addCategoryBtn" class="btn-add-category mt-4 rounded-pill bg-[var(--dark-blue)] text-white px-4 py-2">+ Tambah Kategori</button></div>`;
        contentArea.innerHTML = mainHTML;

        const addBtn = document.getElementById('addCategoryBtn');
        const container = document.getElementById('category-list-container');
        addBtn && addBtn.addEventListener('click', () => {
          const newCat = prompt('Masukkan nama kategori baru:');
          if (newCat && newCat.trim() !== '') {
            smartMoneyCategories.push(newCat.trim());
            popupSuccess.classList.remove('hidden');
            renderSmartMoneyPage();
          }
        });

        container && container.addEventListener('click', (ev) => {
          const btn = ev.target.closest('.btn-delete-category');
          if (btn) {
            const idx = Number(btn.dataset.index);
            if (!isNaN(idx) && confirm(`Apakah Anda yakin ingin menghapus kategori "${smartMoneyCategories[idx]}"?`)) {
              smartMoneyCategories.splice(idx, 1);
              renderSmartMoneyPage();
            }
          }
        });
      }

      popupCloseBtn && popupCloseBtn.addEventListener('click', () => {
        popupSuccess.classList.add('hidden');
      });

      function renderBillBuddyPage() {
        const isManual = billBuddyState.mode === 'manual';
        const participantsHTML = billBuddyState.participants.map((p, i) => `<div class="participant-item flex items-center gap-3 bg-[var(--blue)] text-white p-2 rounded-full mb-2"><i class="ri-user-line"></i><div class="details"><div class="name font-medium">${p.name}</div>${isManual ? `<input class="participant-amount-input bg-transparent border-none text-white" data-index="${i}" value="${p.amount}" type="number" />` : `<div class="amount text-sm">${formatRupiah(p.amount)}</div>`}</div></div>`).join('');
        const mainHTML = `<div class="bg-white p-6 rounded-xl shadow-md h-full flex flex-col space-y-4"><div class="flex justify-center"><div class="bill-buddy-toggle rounded-full border px-2 py-1"><button id="mode-rata" class="${!isManual ? 'active bg-[var(--dark-blue)] text-white px-3 py-1 rounded-full' : ''}">Dibagi rata</button><button id="mode-manual" class="${isManual ? 'active bg-[var(--dark-blue)] text-white px-3 py-1 rounded-full' : ''}">Manual</button></div></div><div class="border-2 border-dashed rounded-xl p-6 flex-grow"><div class="mb-4">${!isManual ? `<input id="total-bill-input" class="bill-input-total w-full p-3 rounded-full border text-center" value="${billBuddyState.totalBill}">` : ''}</div><div class="participant-list">${participantsHTML}</div></div><div class="flex justify-between items-center"><button class="btn-bill-report bg-gray-200 text-gray-600 px-4 py-2 rounded-full">Unduh laporan</button><button id="save-bill-btn" class="btn-bill-save bg-[var(--dark-blue)] text-white px-4 py-2 rounded-full">Simpan</button></div></div>`;
        contentArea.innerHTML = mainHTML;

        document.getElementById('mode-rata')?.addEventListener('click', () => {
          billBuddyState.mode = 'rata';
          const total = Number(billBuddyState.totalBill) || 0;
          const count = billBuddyState.participants.length;
          const per = count ? Math.round(total / count) : 0;
          billBuddyState.participants.forEach(p => p.amount = per);
          renderBillBuddyPage();
        });
        document.getElementById('mode-manual')?.addEventListener('click', () => { billBuddyState.mode = 'manual'; renderBillBuddyPage(); });

        document.getElementById('total-bill-input')?.addEventListener('input', (e) => {
          billBuddyState.totalBill = Number(e.target.value) || 0;
          const count = billBuddyState.participants.length;
          const per = count ? Math.round(billBuddyState.totalBill / count) : 0;
          billBuddyState.participants.forEach(p => p.amount = per);
          renderBillBuddyPage();
        });

        document.querySelector('.participant-list')?.addEventListener('input', (e) => {
          const el = e.target.closest('.participant-amount-input');
          if (el) {
            const idx = Number(el.dataset.index);
            billBuddyState.participants[idx].amount = Number(el.value) || 0;
          }
        });

        document.getElementById('save-bill-btn')?.addEventListener('click', () => {
          alert('Data tagihan tersimpan! (Simulasi)');
          console.log('billBuddyState', billBuddyState);
        });
      }

      function renderAccountPage() {
        const mainHTML = `
      <div class="bg-white p-6 rounded-xl shadow-md h-full flex flex-col">
        <div class="profile-header flex items-center gap-6 mb-4">
          <div class="profile-icon-wrapper bg-gray-100 p-4 rounded-full text-[var(--dark-blue)]"><i class="ri-user-line text-2xl"></i></div>
          <div class="profile-info flex-1">
            <h3 class="text-lg font-bold text-[var(--dark-blue)]">${accountData.name}</h3>
            <div class="progress-container bg-gray-200 rounded-full h-3 mt-2"><div id="savingsProgressBar" class="progress-bar bg-yellow-300 h-3 rounded-full" style="width:0%"></div></div>
            <p class="savings-caption text-sm mt-2">*Anda berhasil hemat ${accountData.savingsPercentage}%</p>
          </div>
        </div>
        <div class="flex-grow border-2 border-dashed rounded-xl flex items-center justify-center text-gray-400">Area untuk detail dan pengaturan akun akan tersedia di sini.</div>
        <div class="mt-4 flex justify-end"><button id="saveAccountBtn" class="btn-account-save bg-[var(--dark-blue)] text-white px-4 py-2 rounded-full">Simpan</button></div>
      </div>
    `;
        contentArea.innerHTML = mainHTML;
        setTimeout(() => {
          const bar = document.getElementById('savingsProgressBar');
          if (bar) bar.style.width = `${accountData.savingsPercentage}%`;
        }, 80);
        document.getElementById('saveAccountBtn')?.addEventListener('click', () => alert('Perubahan profil disimpan! (Simulasi)'));
      }

      function setContent(menuEl) {
        if (!menuEl) return;
        menuLinks.forEach(l => l.classList.remove('active-menu'));
        menuEl.classList.add('active-menu');
        const menuText = menuEl.textContent.trim();
        headerTitle.textContent = menuText;

        if (menuEl.id === 'menu-spending') {
          contentArea.innerHTML = renderSpendingTrackerHTML();
          setTimeout(() => { createCharts(weeklyData); initSpendingTrackerListeners(); }, 60);
        } else if (menuEl.id === 'menu-smart') {
          renderSmartMoneyPage();
        } else if (menuEl.id === 'menu-bill') {
          renderBillBuddyPage();
        } else if (menuEl.id === 'menu-accounts') {
          renderAccountPage();
        } else {
          contentArea.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section class="lg:col-span-9 space-y-6">
                <div class="card-border rounded-2xl p-6 bg-white">
                  <div class="financial-health-chart">
                    <div class="flex flex-col items-center md:items-start space-y-3">
                      <div class="text-lg font-semibold text-[var(--dark-blue)]">Financial Health Score</div>
                      <div class="text-5xl font-bold text-[var(--dark-blue)]" id="scorePercent">0%</div>
                      <div class="w-40 h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div id="scoreBar" class="h-3 bg-yellow-300" style="width:0%"></div>
                      </div>
                    </div>
                    <div class="mt-4 md:mt-0">
                      <canvas id="scorePie" width="140" height="140"></canvas>
                    </div>
                  </div>
                </div>
                <div class="card-border rounded-2xl p-6 bg-white">
                  <div class="text-lg font-semibold text-[var(--dark-blue)]">Ringkasan Bulanan</div>
                  <div class="mt-4 flex gap-6">
                    <div>
                      <div class="text-xl font-semibold" id="incomeDisplay">Rp -</div>
                      <div class="text-sm text-[var(--light-gray)]">Pemasukan</div>
                    </div>
                    <div>
                      <div class="text-xl font-semibold" id="expenseDisplay">Rp -</div>
                      <div class="text-sm text-[var(--light-gray)]">Pengeluaran</div>
                    </div>
                  </div>
                </div>
                <div>
                  <button id="addTxBtn" class="w-full rounded-pill bg-[var(--dark-blue)] text-white px-6 py-2">+ Tambah Transaksi</button>
                </div>
                <div class="card-border rounded-2xl p-6 bg-white">
                  <div class="text-lg font-semibold text-[var(--dark-blue)]">Riwayat Transaksi</div>
                  <div id="historyList" class="space-y-3 max-h-64 overflow-auto no-scrollbar pr-2">
                    <div class="text-[var(--light-gray)]">Belum ada transaksi.</div>
                  </div>
                </div>
              </section>
              <aside class="lg:col-span-3">
                <div class="card-border rounded-2xl p-4 h-full">
                  <div class="text-lg font-semibold text-[var(--dark-blue)]">Budgeting Article</div>
                  <div class="mt-4 h-40 sm:h-56 md:h-64 lg:h-full rounded-xl bg-[var(--dark-blue)]/90"></div>
                </div>
              </aside>
            </div>
          `;
          initPieChart();
          computeSummaryAndRender();
        }
      }

      menuLinks.forEach(link => {
        link.addEventListener('click', (ev) => {
          ev.preventDefault();
          setContent(link);
          if (window.innerWidth <= 1024) sidebar.classList.remove('active');
        });
      });

      loadUsername();
      initPieChart();
      computeSummaryAndRender();
      setContent(document.getElementById('menu-dashboard'));
    });