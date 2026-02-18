const expenseForm = document.getElementById("expenseForm");
const expenseTableBody = document.getElementById("expenseTableBody");
const totalExpenses = document.getElementById("totalExpenses");

function renderExpenses() {
  const data = loadData();

  if (!data.expenses.length) {
    expenseTableBody.innerHTML = "<tr><td colspan='4'>Henüz gider eklenmedi.</td></tr>";
    totalExpenses.textContent = "Toplam: ₺0,00";
    return;
  }

  const total = data.expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  totalExpenses.textContent = `Toplam: ₺${total.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}`;

  expenseTableBody.innerHTML = data.expenses.map((expense) => `
    <tr>
      <td>${expense.name}</td>
      <td>₺${Number(expense.amount).toLocaleString("tr-TR", { minimumFractionDigits: 2 })}</td>
      <td>${expense.date}</td>
      <td><button type="button" data-delete-id="${expense.id}">Sil</button></td>
    </tr>
  `).join("");

  expenseTableBody.querySelectorAll("button[data-delete-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const dataNow = loadData();
      const deletedId = button.dataset.deleteId;
      dataNow.expenses = dataNow.expenses.filter((item) => item.id !== deletedId);
      dataNow.apartments.forEach((apartment) => {
        apartment.paidExpenseIds = (apartment.paidExpenseIds || []).filter((id) => id !== deletedId);
      });
      saveData(dataNow);
      renderExpenses();
    });
  });
}

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("expenseName").value.trim();
  const amount = Number(document.getElementById("expenseAmount").value);
  const date = document.getElementById("expenseDate").value;

  if (!name || amount < 0 || !date) return;

  const data = loadData();
  data.expenses.push({ id: crypto.randomUUID(), name, amount, date });
  saveData(data);
  expenseForm.reset();
  renderExpenses();
});

document.getElementById("printExpensesBtn").addEventListener("click", () => {
  window.print();
});

renderExpenses();
