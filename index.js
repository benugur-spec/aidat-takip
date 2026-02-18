const form = document.getElementById("addApartmentForm");
const apartmentList = document.getElementById("apartmentList");

function renderApartments() {
  const data = loadData();
  if (!data.apartments.length) {
    apartmentList.innerHTML = "<p>Henüz daire eklenmedi.</p>";
    return;
  }

  apartmentList.innerHTML = data.apartments.map((apt) => {
    const summary = calculateApartmentSummary(apt, data.expenses);
    const hasDebt = summary.totalDebt > 0;

    return `
      <article class="card">
        <div>
          <strong>Daire ${apt.no} - ${apt.name}</strong>
          <p class="muted">Aidat: ₺${Number(apt.monthlyFee).toLocaleString("tr-TR", { minimumFractionDigits: 2 })}</p>
          <p>
            Aidat (bu aya kadar) → Ödenen: ${summary.paidAidatCount} | Ödenmeyen: ${summary.unpaidAidatCount}
          </p>
          <p>
            Diğer gider → Ödenmeyen kayıt: ${summary.unpaidExtraCount}
            <span class="status ${hasDebt ? "debt" : "ok"}">
              ${hasDebt ? `Toplam Borç: ₺${summary.totalDebt.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}` : "Borç Yok"}
            </span>
          </p>
        </div>
        <a href="daire.html?id=${apt.id}">Daire Sayfasını Aç</a>
      </article>
    `;
  }).join("");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const no = document.getElementById("apartmentNo").value.trim();
  const name = document.getElementById("residentName").value.trim();
  const monthlyFee = Number(document.getElementById("monthlyFee").value);

  if (!no || !name || monthlyFee < 0) return;

  const data = loadData();
  data.apartments.push({
    id: crypto.randomUUID(),
    no,
    name,
    monthlyFee,
    paidMonths: Array(12).fill(false),
    paidExpenseIds: []
  });
  saveData(data);
  form.reset();
  renderApartments();
});

renderApartments();
