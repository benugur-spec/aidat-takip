const form = document.getElementById("addApartmentForm");
const apartmentList = document.getElementById("apartmentList");

function calcApartmentSummary(apartment) {
  const dueMonths = currentMonthIndex() + 1;
  const paidCount = (apartment.paidMonths || []).filter(Boolean).slice(0, dueMonths).length;
  const unpaidCount = dueMonths - paidCount;
  const debt = unpaidCount * Number(apartment.monthlyFee || 0);

  return { dueMonths, paidCount, unpaidCount, debt };
}

function renderApartments() {
  const data = loadData();
  if (!data.apartments.length) {
    apartmentList.innerHTML = "<p>Henüz daire eklenmedi.</p>";
    return;
  }

  apartmentList.innerHTML = data.apartments.map((apt) => {
    const { paidCount, unpaidCount, debt } = calcApartmentSummary(apt);
    const hasDebt = debt > 0;

    return `
      <article class="card">
        <div>
          <strong>Daire ${apt.no} - ${apt.name}</strong>
          <p class="muted">Aidat: ₺${Number(apt.monthlyFee).toLocaleString("tr-TR", { minimumFractionDigits: 2 })}</p>
          <p>
            Ödenen ay: ${paidCount} | Ödenmeyen ay: ${unpaidCount}
            <span class="status ${hasDebt ? "debt" : "ok"}">
              ${hasDebt ? `Borç: ₺${debt.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}` : "Borç Yok"}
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
    paidMonths: Array(12).fill(false)
  });
  saveData(data);
  form.reset();
  renderApartments();
});

renderApartments();
