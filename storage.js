const STORAGE_KEY = "aidatTakipData";

function emptyData() {
  return {
    apartments: [],
    expenses: []
  };
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyData();
  try {
    const parsed = JSON.parse(raw);
    return {
      apartments: Array.isArray(parsed.apartments) ? parsed.apartments : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : []
    };
  } catch {
    return emptyData();
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function monthNames() {
  return [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ];
}

function currentMonthIndex() {
  return new Date().getMonth();
}

function calculateApartmentSummary(apartment, allExpenses = []) {
  const dueMonths = currentMonthIndex() + 1;
  const paidMonths = (apartment.paidMonths || []);
  const paidAidatCount = paidMonths.slice(0, dueMonths).filter(Boolean).length;
  const unpaidAidatCount = dueMonths - paidAidatCount;
  const aidatDebt = unpaidAidatCount * Number(apartment.monthlyFee || 0);

  const paidExpenseIds = apartment.paidExpenseIds || [];
  const unpaidExpenses = allExpenses.filter((expense) => !paidExpenseIds.includes(expense.id));
  const unpaidExtraCount = unpaidExpenses.length;
  const extraDebt = unpaidExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);

  return {
    dueMonths,
    paidAidatCount,
    unpaidAidatCount,
    aidatDebt,
    unpaidExtraCount,
    extraDebt,
    totalDebt: aidatDebt + extraDebt
  };
}
