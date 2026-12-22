// ---------- 1. Switching screens ----------
const listView = document.getElementById("list-view");
const addView = document.getElementById("add-view");
const navStock = document.getElementById("nav-stock");
const navAdd = document.getElementById("nav-add");

function showScreen(name) {
  const showList = name === "stock";
  listView.hidden = !showList;
  addView.hidden = showList;
  navStock.classList.toggle("active", showList);
  navAdd.classList.toggle("active", !showList);
  if (showList) renderList();
}

navStock.addEventListener("click", () => showScreen("stock"));
navAdd.addEventListener("click", () => showScreen("add"));

// ---------- 2. Working out days left ----------
function daysLeft(expiry) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(expiry + "T00:00:00");
  return Math.round((end - today) / 86400000);
}

function badgeClass(days) {
  if (days <= 30) return "red";
  if (days <= 90) return "amber";
  return "green";
}

function badgeText(days) {
  if (days < 0) return "Expired";
  if (days === 0) return "Today";
  if (days === 1) return "1 day";
  return days + " days";
}

// ---------- 3. Drawing the list ----------
async function renderList() {
  const batches = await getBatchesByExpiry();
  const list = document.getElementById("batch-list");
  const summary = document.getElementById("summary");
  list.innerHTML = "";

  if (batches.length === 0) {
    summary.textContent = "No stock yet. Tap Add stock.";
    return;
  }

  let within30 = 0;
  let within90 = 0;

  for (const b of batches) {
    const days = daysLeft(b.expiry);
    if (days <= 30) within30++;
    else if (days <= 90) within90++;

    const li = document.createElement("li");
    li.className = "batch";

    const info = document.createElement("div");
    const name = document.createElement("div");
    name.className = "batch-name";
    name.textContent = b.name;
    const detail = document.createElement("div");
    detail.className = "batch-info";
    detail.textContent = (b.batchNo ? "Batch " + b.batchNo + " · " : "") + b.qty + " units";
    info.append(name, detail);

    const badge = document.createElement("div");
    badge.className = "badge " + badgeClass(days);
    badge.textContent = badgeText(days);

    li.append(info, badge);
    list.append(li);
  }

  summary.textContent = within30 + " within 30 days · " + within90 + " more within 90 days";
}
// ---------- 4. The add form ----------
const form = document.getElementById("add-form");
const barcodeInput = document.getElementById("barcode");
const nameInput = document.getElementById("name");
const expiryInput = document.getElementById("expiry");
const qtyInput = document.getElementById("qty");
const batchInput = document.getElementById("batch");

// If we already know this barcode, fill in the name
async function fillNameFromBarcode() {
  const code = barcodeInput.value.trim();
  if (!code) return;
  const product = await findProduct(code);
  if (product) {
    nameInput.value = product.name;
    expiryInput.focus();
  } else {
    nameInput.focus();
  }
}
barcodeInput.addEventListener("change", fillNameFromBarcode);

// NEW: the Scan barcode button
document.getElementById("scan-btn").addEventListener("click", () => {
  startScan((code) => {
    barcodeInput.value = code;
    fillNameFromBarcode();
  });
});

// NEW: the Cancel button on the camera screen
document.getElementById("scan-cancel").addEventListener("click", stopScan);

// When the form is submitted, save the batch
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await saveBatch({
    barcode: barcodeInput.value.trim(),
    name: nameInput.value.trim(),
    expiry: expiryInput.value,
    qty: Number(qtyInput.value),
    batchNo: batchInput.value.trim()
  });
  form.reset();
  showScreen("stock");
});
// ---------- 5. Start the app ----------
showScreen("stock");