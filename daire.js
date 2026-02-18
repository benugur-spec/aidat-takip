const params = new URLSearchParams(window.location.search);
const apartmentId = params.get("id");

const summaryPanel = document.getElementById("summaryPanel");
const monthGrid = document.getElementById("monthGrid");
const printStatusBtn = document.getElementById("printStatusBtn");

function renderApartmentPage() {
  const data = loadData();
  const apartment = data.apartments.find((item) => item.id === apartmentId);

  if (!apartment) {
    summaryPanel.innerHTML = "<h2>Daire bulunamadı.</h2>";
    monthGrid.innerHTML = "";
    return;
  }

  const names = monthNames();
  const dueMonthIndex = currentMonthIndex();
  const dueMonths = dueMonthIndex + 1;
  const paidCount = apartment.paidMonths.filter(Boolean).slice(0, dueMonths).length;
  const unpaidCount = dueMonths - paidCount;
  const debt = unpaidCount * Number(apartment.monthlyFee || 0);

  document.getElementById("detailTitle").textContent = `Daire ${apartment.no} - ${apartment.name}`;

  summaryPanel.innerHTML = `
    <h2>Özet</h2>
    <p><strong>Aylık Aidat:</strong> ₺${Number(apartment.monthlyFee).toLocaleString("tr-TR", { minimumFractionDigits: 2 })}</p>
    <p><strong>Bu aya kadar beklenen ödeme ayı:</strong> ${dueMonths}</p>
    <p><strong>Ödenen ay:</strong> ${paidCount}</p>
    <p><strong>Ödenmeyen ay:</strong> ${unpaidCount}</p>
    <p><strong>Toplam borç:</strong> ₺${debt.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}</p>
  `;

  monthGrid.innerHTML = names.map((monthName, index) => {
    const paid = Boolean(apartment.paidMonths[index]);
    const isPastOrCurrent = index <= dueMonthIndex;
    const stateText = paid ? "Ödendi" : (isPastOrCurrent ? "Ödenmedi" : "Henüz Vadesi Gelmedi");

    return `
      <label class="month-item ${paid ? "paid" : "unpaid"}">
        <strong>${monthName}</strong>
        <span>${stateText}</span>
        <label>
          <input type="checkbox" data-month-index="${index}" ${paid ? "checked" : ""} />
          Ödendi olarak işaretle
        </label>
      </label>
    `;
  }).join("");

  monthGrid.querySelectorAll("input[type='checkbox']").forEach((checkbox) => {
    checkbox.addEventListener("change", (event) => {
      const monthIndex = Number(event.target.dataset.monthIndex);
      const freshData = loadData();
      const freshApartment = freshData.apartments.find((item) => item.id === apartmentId);
      if (!freshApartment) return;

      freshApartment.paidMonths[monthIndex] = event.target.checked;
      saveData(freshData);
      renderApartmentPage();
    });
  });
}

printStatusBtn.addEventListener("click", () => {
  window.print();
});

renderApartmentPage();
