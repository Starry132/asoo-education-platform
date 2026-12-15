/* =========================================
   ASOO EDUCATION PLATFORM
   MULTI-CURRENCY FEE & BURSARY MANAGER - PART 1
========================================= */

const FEE_KEY = "feeBank";

const SUPPORTED_CURRENCIES = [
  { code: "NGN", symbol: "₦", name: "Nigerian Naira (₦)" },
  { code: "USD", symbol: "$", name: "US Dollar ($)" },
  { code: "GBP", symbol: "£", name: "British Pound (£)" },
  { code: "EUR", symbol: "€", name: "Euro (€)" },
  { code: "GHS", symbol: "₵", name: "Ghanaian Cedi (₵)" },
  { code: "KES", symbol: "KSh ", name: "Kenyan Shilling (KSh)" },
  { code: "ZAR", symbol: "R", name: "South African Rand (R)" },
  { code: "XOF", symbol: "CFA ", name: "West African CFA (CFA)" }
];

function getCurrencySymbol(code) {
  let found = SUPPORTED_CURRENCIES.find(function(c) { return c.code === code; });
  return found ? found.symbol : "₦";
}

function formatMoney(amount, currencyCode) {
  let code = currencyCode || "NGN";
  let symbol = getCurrencySymbol(code);
  return symbol + Number(amount || 0).toLocaleString();
}

function summarizeByCurrency(items, targetStatus) {
  let totals = {};
  items.forEach(function(f) {
    let isPaid = f.status === "Paid";
    if ((targetStatus === "Paid" && isPaid) || (targetStatus === "Unpaid" && !isPaid)) {
      let code = f.currency || "NGN";
      totals[code] = (totals[code] || 0) + (Number(f.amount) || 0);
    }
  });
  let parts = Object.keys(totals).map(function(code) {
    return formatMoney(totals[code], code);
  });
  return parts.length > 0 ? parts.join(" + ") : "₦0";
}

function getFeeRecords() {
  return JSON.parse(localStorage.getItem(FEE_KEY)) || [];
}

function saveFeeRecords(list) {
  localStorage.setItem(FEE_KEY, JSON.stringify(list));
}

function feeSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

/* =========================================
   ADMIN / BURSARY FEE MANAGER
========================================= */

function feeManager() {
  let allStudents = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let students = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allStudents) : allStudents;

  let allFees = getFeeRecords();
  let fees = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allFees) : allFees;

  let totalCollectedText = summarizeByCurrency(fees, "Paid");
  let totalPendingText = summarizeByCurrency(fees, "Unpaid");

  let studentOptions = '<option value="">-- Select Student --</option>';
  students.forEach(function(s, idx) {
    let label = s.fullName + " (" + (s.studentId || s.email) + " - " + (s.institution || s.school || "") + ")";
    studentOptions += '<option value="' + idx + '">' + label + '</option>';
  });

  let currencyOptions = "";
  SUPPORTED_CURRENCIES.forEach(function(c) {
    currencyOptions += '<option value="' + c.code + '">' + c.name + '</option>';
  });

  let html = '<div class="card">';
  html += '<h2>💰 Multi-Currency School Fee Manager</h2>';
  html += '<p style="color:#666;">Assign school fees in any currency, verify payments, and issue official receipts.</p><hr>';

  html += '<div class="stats-grid" style="margin-bottom:20px;">';
  html += '<div class="stat-card"><h2>' + totalCollectedText + '</h2><p>✅ Total Paid</p></div>';
  html += '<div class="stat-card"><h2>' + totalPendingText + '</h2><p>⏳ Unpaid / Pending</p></div>';
  html += '<div class="stat-card"><h2>' + fees.length + '</h2><p>🧾 Total Invoices</p></div>';
  html += '</div>';

  html += '<h3>➕ Assign Fee / Record Payment</h3><br>';

  html += '<label><b>Select Student</b></label><br>';
  html += '<select id="feeStudentSelect">' + studentOptions + '</select><br><br>';

  html += '<label><b>Fee Title</b></label><br>';
  html += '<input type="text" id="feeTitle" placeholder="e.g. Tuition Fee, CBT Exam Fee, Acceptance Fee"><br><br>';

  html += '<label><b>Academic Session</b></label><br>';
  html += '<input type="text" id="feeSession" placeholder="e.g. 2025/2026 Session"><br><br>';

  html += '<label><b>Currency</b></label><br>';
  html += '<select id="feeCurrency">' + currencyOptions + '</select><br><br>';

  html += '<label><b>Amount</b></label><br>';
  html += '<input type="number" id="feeAmount" placeholder="e.g. 25000"><br><br>';

  html += '<label><b>Payment Status</b></label><br>';
  html += '<select id="feeStatus">';
  html += '<option value="Unpaid">⏳ Unpaid (Bill Student)</option>';
  html += '<option value="Paid">✅ Paid (Issue Receipt Now)</option>';
  html += '</select><br><br>';

  html += '<label><b>Payment Method / Reference (Optional)</b></label><br>';
  html += '<input type="text" id="feeReference" placeholder="e.g. Bank Transfer / Cash / Ref #12345"><br><br>';

  html += '<button onclick="saveNewFeeRecord()">💾 Save Fee Record</button> ';
  html += '<button onclick="location.reload()">⬅ Dashboard</button>';
  html += '<hr><br>';

  html += '<h3>📋 School Fee Records</h3><br>';
  html += '<input type="text" id="feeSearchInput" onkeyup="filterFeeRecords()" placeholder="🔍 Search by student name, receipt ID, currency, or fee..." style="width:100%;padding:12px;margin-bottom:15px;">';
  html += '<div id="feeRecordsList">';

  if (fees.length === 0) {
    html += '<p>No school fee records added yet.</p>';
  } else {
    for (let i = fees.length - 1; i >= 0; i--) {
      let f = fees[i];
      let realIndex = allFees.indexOf(f);
      let badgeColor = f.status === "Paid" ? "#28a745" : "#dc3545";
      let currCode = f.currency || "NGN";

      html += '<div class="fee-item-card" style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<p><b>🧾 Receipt/Invoice No:</b> ' + f.receiptNo + '</p>';
      html += '<p><b>👤 Student:</b> ' + f.studentName + ' (' + (f.studentId || f.studentEmail) + ')</p>';
      html += '<p><b>🏫 Institution:</b> ' + f.institution + '</p>';
      html += '<p><b>📚 Fee:</b> ' + f.title + ' (' + (f.session || "Current Session") + ')</p>';
      html += '<p><b>💵 Amount:</b> ' + formatMoney(f.amount, currCode) + ' (' + currCode + ')</p>';
      html += '<p><b>📌 Status:</b> <span style="color:' + badgeColor + ';font-weight:bold;">' + f.status + '</span></p>';
      if (f.reference) html += '<p><b>🔖 Reference:</b> ' + f.reference + '</p>';
      html += '<p><b>📅 Date:</b> ' + f.date + '</p><br>';

      if (f.status !== "Paid") {
        html += '<button onclick="markFeeAsPaid(' + realIndex + ')" style="background:#28a745;color:white;">✅ Mark as Paid</button> ';
      } else {
        html += '<button onclick="printFeeReceipt(\'' + f.receiptNo + '\')" style="background:#003366;color:white;">🖨 Print Receipt</button> ';
      }
      html += '<button onclick="deleteFeeRecord(' + realIndex + ')" style="background:#dc3545;color:white;">🗑 Delete</button>';
      html += '</div>';
    }
  }

  html += '</div></div>';
  document.getElementById("app").innerHTML = html;
}
/* =========================================
   MULTI-CURRENCY FEE & BURSARY MANAGER - PART 2
========================================= */

function saveNewFeeRecord() {
  let allStudents = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let students = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allStudents) : allStudents;

  let studentIdx = document.getElementById("feeStudentSelect").value;
  let title = document.getElementById("feeTitle").value.trim();
  let session = document.getElementById("feeSession").value.trim();
  let currency = document.getElementById("feeCurrency").value || "NGN";
  let amount = document.getElementById("feeAmount").value.trim();
  let status = document.getElementById("feeStatus").value;
  let reference = document.getElementById("feeReference").value.trim();

  if (studentIdx === "" || !title || !amount || Number(amount) <= 0) {
    alert("⚠ Please select a student, enter a fee title, and enter a valid amount.");
    return;
  }

  let student = students[Number(studentIdx)];
  let schoolName = student.institution || student.school || "ASOO Education Platform";
  let receiptNo = "RCP-" + Math.floor(100000 + Math.random() * 900000);

  let allFees = getFeeRecords();
  allFees.push({
    receiptNo: receiptNo,
    studentName: student.fullName,
    studentEmail: student.email || "",
    studentId: student.studentId || "",
    institution: schoolName,
    school: schoolName,
    department: student.department || "",
    level: student.level || "",
    title: title,
    session: session || "2025/2026",
    currency: currency,
    amount: Number(amount),
    status: status,
    reference: reference,
    date: new Date().toLocaleDateString()
  });

  saveFeeRecords(allFees);
  alert("✅ Fee record saved successfully! (" + receiptNo + " • " + formatMoney(amount, currency) + ")");
  feeManager();
}

function markFeeAsPaid(index) {
  let allFees = getFeeRecords();
  if (!allFees[index]) return;

  let ref = prompt("Enter payment reference / teller number (or leave blank):", allFees[index].reference || "Verified by Bursary");
  if (ref === null) return;

  allFees[index].status = "Paid";
  allFees[index].reference = ref.trim() || "Verified by Bursary";
  allFees[index].paidDate = new Date().toLocaleDateString();

  saveFeeRecords(allFees);
  alert("✅ Payment confirmed! Official receipt is now ready.");
  feeManager();
}

function deleteFeeRecord(index) {
  if (!confirm("Delete this fee record permanently?")) return;
  let allFees = getFeeRecords();
  allFees.splice(index, 1);
  saveFeeRecords(allFees);
  feeManager();
}

function filterFeeRecords() {
  let keyword = document.getElementById("feeSearchInput").value.toLowerCase();
  let cards = document.getElementsByClassName("fee-item-card");
  for (let i = 0; i < cards.length; i++) {
    cards[i].style.display = cards[i].innerText.toLowerCase().includes(keyword) ? "block" : "none";
  }
}

/* =========================================
   STUDENT PORTAL: VIEW FEES & PRINT RECEIPT
========================================= */

function studentFeePortal() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (!student) {
    alert("Please login first.");
    window.location.href = "student-login.html";
    return;
  }

  let studentSchool = student.institution || student.school || "";
  let allFees = getFeeRecords();

  let myFees = allFees.filter(function(f) {
    let matchesStudent =
      (student.email && f.studentEmail && feeSameSchool(f.studentEmail, student.email)) ||
      (student.studentId && f.studentId && feeSameSchool(f.studentId, student.studentId)) ||
      feeSameSchool(f.studentName, student.fullName);
    let matchesSchool = !f.institution || feeSameSchool(f.institution, studentSchool);
    return matchesStudent && matchesSchool;
  });

  let totalPaidText = summarizeByCurrency(myFees, "Paid");
  let totalOwedText = summarizeByCurrency(myFees, "Unpaid");

  let html = '<div class="card">';
  html += '<h2>💰 My School Fees & Receipts</h2>';
  html += '<p><b>Student:</b> ' + student.fullName + ' • <b>Institution:</b> ' + studentSchool + '</p><hr>';

  html += '<div class="stats-grid" style="margin-bottom:20px;">';
  html += '<div class="stat-card"><h2>' + totalPaidText + '</h2><p>✅ Total Paid</p></div>';
  html += '<div class="stat-card"><h2>' + totalOwedText + '</h2><p>⚠ Balance Owed</p></div>';
  html += '</div>';

  if (myFees.length === 0) {
    html += '<p>No school fee invoices assigned to your account yet.</p>';
  } else {
    myFees.forEach(function(f) {
      let color = f.status === "Paid" ? "#28a745" : "#dc3545";
      let currCode = f.currency || "NGN";
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<p><b>🧾 Invoice/Receipt No:</b> ' + f.receiptNo + '</p>';
      html += '<p><b>📚 Fee:</b> ' + f.title + ' (' + (f.session || "") + ')</p>';
      html += '<p><b>💵 Amount:</b> ' + formatMoney(f.amount, currCode) + ' (' + currCode + ')</p>';
      html += '<p><b>📌 Status:</b> <span style="color:' + color + ';font-weight:bold;">' + f.status + '</span></p>';
      if (f.reference) html += '<p><b>🔖 Reference:</b> ' + f.reference + '</p>';
      html += '<p><b>📅 Date:</b> ' + f.date + '</p>';

      if (f.status === "Paid") {
        html += '<br><button onclick="printFeeReceipt(\'' + f.receiptNo + '\')" style="background:#003366;color:white;">🖨 Print Official Receipt</button>';
      } else {
        html += '<p style="color:#856404;margin-top:8px;"><i>Please pay at the school bursary/bank and present your Invoice No (<b>' + f.receiptNo + '</b>) for confirmation.</i></p>';
      }
      html += '</div>';
    });
  }

  html += '<br><button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}

function printFeeReceipt(receiptNo) {
  let allFees = getFeeRecords();
  let fee = allFees.find(function(f) { return f.receiptNo === receiptNo; });
  if (!fee) {
    alert("Receipt not found.");
    return;
  }

  let currCode = fee.currency || "NGN";
  let win = window.open("", "_blank", "width=850,height=700");
  win.document.write(
    '<html><head><title>Official School Fee Receipt - ' + fee.receiptNo + '</title>' +
    '<style>body{font-family:Arial,sans-serif;padding:35px;color:#222;}.box{border:2px solid #003366;border-radius:12px;padding:30px;max-width:650px;margin:auto;}h2,h3{text-align:center;color:#003366;}table{width:100%;border-collapse:collapse;margin-top:20px;}td{padding:10px;border-bottom:1px solid #ddd;}.paid{color:#28a745;font-weight:bold;font-size:18px;border:2px solid #28a745;padding:6px 14px;border-radius:6px;display:inline-block;}</style>' +
    '</head><body><div class="box">' +
    '<h2>🏫 ' + fee.institution + '</h2>' +
    '<h3>OFFICIAL SCHOOL FEE RECEIPT</h3><hr>' +
    '<p style="text-align:right;"><span class="paid">✔ PAID</span></p>' +
    '<table>' +
    '<tr><td><b>Receipt Number:</b></td><td>' + fee.receiptNo + '</td></tr>' +
    '<tr><td><b>Student Name:</b></td><td>' + fee.studentName + '</td></tr>' +
    '<tr><td><b>Student ID / Email:</b></td><td>' + (fee.studentId || fee.studentEmail) + '</td></tr>' +
    '<tr><td><b>Department & Level:</b></td><td>' + fee.department + ' • ' + fee.level + '</td></tr>' +
    '<tr><td><b>Fee Description:</b></td><td>' + fee.title + ' (' + (fee.session || "") + ')</td></tr>' +
    '<tr><td><b>Currency:</b></td><td>' + currCode + '</td></tr>' +
    '<tr><td><b>Amount Paid:</b></td><td><b>' + formatMoney(fee.amount, currCode) + ' (' + currCode + ')</b></td></tr>' +
    '<tr><td><b>Payment Reference:</b></td><td>' + (fee.reference || "Verified") + '</td></tr>' +
    '<tr><td><b>Date Issued:</b></td><td>' + (fee.paidDate || fee.date) + '</td></tr>' +
    '</table>' +
    '<br><br><p style="text-align:center;font-size:12px;color:#666;">Generated via ASOO Education Platform • Verified Electronic Receipt</p>' +
    '</div></body></html>'
  );
  win.document.close();
  win.focus();
  win.print();
}
