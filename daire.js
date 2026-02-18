const params = new URLSearchParams(window.location.search);
const apartmentId = params.get("id");

const summaryPanel = document.getElementById("summaryPanel");
const monthGrid = document.getElementById("monthGrid");
const expenseDebtList = document.getElementById("expenseDebtList");
const printStatusBtn = document.getElementById("printStatusBtn");

function toggleAidatMonth(monthIndex, checked) {
  const freshData = loadData();
  const freshApartment = freshData.apartments.find((item) => item.id === apartmentId);
  if (!freshApartment) return;

  freshApartment.paidMonths[monthIndex] = checked;
  saveData(freshData);
  renderApartmentPage();
}

function toggleOtherExpense(expenseId, checked) {
  const freshData = loadData();
  const freshApartment = freshData.apartments.find((item) => item.id === apartmentId);
  if (!freshApartment) return;

  if (!Array.isArray(freshApartment.paidExpenseIds)) {
    freshApartment.paidExpenseIds = [];
  }

  if (checked && !freshApartment.paidExpenseIds.includes(expenseId)) {
    freshApartment.paidExpenseIds.push(expenseId);
  }

  if (!checked) {
    freshApartment.paidExpenseIds = freshApartment.paidExpenseIds.filter((id) => id !== expenseId);
  }

  saveData(freshData);
  renderApartmentPage();
}

function renderApartmentPage() {
  const data = loadData();
  const apartment = data.apartments.find((item) => item.id === apartmentId);

  if (!apartment) {
    summaryPanel.innerHTML = "<h2>Daire bulunamadı.</h2>";
    monthGrid.innerHTML = "";
    expenseDebtList.innerHTML = "";
    return;
  }

  const names = monthNames();
  const dueMonthIndex = currentMonthIndex();
  const summary = calculateApartmentSummary(apartment, data.expenses);

  document.getElementById("detailTitle").textContent = `Daire ${apartment.no} - ${apartment.name}`;

  summaryPanel.innerHTML = `
    <h2>Özet</h2>
    <p><strong>Aylık Aidat:</strong> ₺${Number(apartment.monthlyFee).toLocaleString("tr-TR", { minimumFractionDigits: 2 })}</p>
    <p><strong>Bu aya kadar beklenen ödeme ayı:</strong> ${summary.dueMonths}</p>
    <p><strong>Aidat ödenen ay:</strong> ${summary.paidAidatCount}</p>
    <p><strong>Aidat ödenmeyen ay:</strong> ${summary.unpaidAidatCount}</p>
    <p><strong>Aidat borcu:</strong> ₺${summary.aidatDebt.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}</p>
    <p><strong>Diğer gider borcu:</strong> ₺${summary.extraDebt.toLocaleString("tr-TR", { minimumFractionDigits: 2 })} (${summary.unpaidExtraCount} kayıt)</p>
    <p><strong>Toplam borç:</strong> ₺${summary.totalDebt.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}</p>
  `;

  monthGrid.innerHTML = names.map((monthName, index) => {
    const paid = Boolean(apartment.paidMonths[index]);
    const isPastOrCurrent = index <= dueMonthIndex;
    const stateText = paid ? "Ödendi" : (isPastOrCurrent ? "Ödenmedi" : "Henüz Vadesi Gelmedi");

    return `
      <label class="month-item ${paid ? "paid" : "unpaid"}">
        <strong>${monthName}</strong>
        <span>${stateText}</span>
        <input type="checkbox" data-month-index="${index}" ${paid ? "checked" : ""} aria-label="Aidat ödeme durumu" />
      </label>
    `;
  }).join("");

  monthGrid.querySelectorAll("input[type='checkbox']").forEach((checkbox) => {
    checkbox.addEventListener("change", (event) => {
      const monthIndex = Number(event.target.dataset.monthIndex);
      toggleAidatMonth(monthIndex, event.target.checked);
    });
  });

  if (!data.expenses.length) {
    expenseDebtList.innerHTML = "<p>Henüz diğer gider eklenmedi.</p>";
    return;
  }

  const paidExpenseIds = apartment.paidExpenseIds || [];
  expenseDebtList.innerHTML = data.expenses.map((expense) => {
    const isPaid = paidExpenseIds.includes(expense.id);
    return `
      <label class="card">
        <div>
          <strong>${expense.name}</strong>
          <p class="muted">Tarih: ${expense.date}</p>
          <p>Gider Tutarı: ₺${Number(expense.amount).toLocaleString("tr-TR", { minimumFractionDigits: 2 })}</p>
          <span class="status ${isPaid ? "ok" : "debt"}">${isPaid ? "Ödendi" : "Ödenmedi"}</span>
        </div>
        <input type="checkbox" data-expense-id="${expense.id}" ${isPaid ? "checked" : ""} aria-label="Diğer gider ödeme durumu" />
      </label>
    `;
  }).join("");

  expenseDebtList.querySelectorAll("input[data-expense-id]").forEach((checkbox) => {
    checkbox.addEventListener("change", (event) => {
      const expenseId = event.target.dataset.expenseId;
      toggleOtherExpense(expenseId, event.target.checked);
    });
  });
}

printStatusBtn.addEventListener("click", () => {
  window.print();
});

renderApartmentPage();
