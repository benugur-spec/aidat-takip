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
