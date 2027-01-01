/* =========================================
   ASOO EDUCATION PLATFORM
   MULTI-CURRENCY FEE & SCHOOL BANK - PART 1
========================================= */

const FEE_KEY = "feeBank";
const SCHOOL_BANK_KEY = "schoolBankAccounts";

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

function getSchoolBankAccounts() {
  return JSON.parse(localStorage.getItem(SCHOOL_BANK_KEY)) || [];
}

function saveSchoolBankAccounts(list) {
  localStorage.setItem(SCHOOL_BANK_KEY, JSON.stringify(list));
}

function feeSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function getScopedStudentsForFees() {
  let mySchool = (typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "").trim().toLowerCase();
  let seen = {};
  let merged = [];
  
  function addIfMatch(item, defaultSchool) {
    if (!item || !item.fullName) return;
    let sSchool = (item.institution || item.school || defaultSchool || "").trim().toLowerCase();
    if (mySchool && sSchool !== mySchool) return;
    let key = (item.studentId || item.email || item.fullName).trim().toLowerCase();
    if (seen[key]) return;
    seen[key] = true;
    merged.push({
      fullName: item.fullName,
      email: item.email || "",
      studentId: item.studentId || "",
      institution: item.institution || item.school || (typeof getActiveUserSchool === "function" ? getActiveUserSchool() : ""),
      school: item.institution || item.school || (typeof getActiveUserSchool === "function" ? getActiveUserSchool() : ""),
      department: item.department || "General",
      level: item.level || "100 Level"
    });
  }
  
  (JSON.parse(localStorage.getItem("studentAccounts")) || []).forEach(function(s) { addIfMatch(s); });
  (JSON.parse(localStorage.getItem("studentBank")) || []).forEach(function(s) { addIfMatch(s); });
  (JSON.parse(localStorage.getItem("applicantBank")) || []).forEach(function(a) {
    if (a && a.status === "Approved") addIfMatch(a);
  });
  
  return merged;
}

function feeManager() {
  let students = getScopedStudentsForFees();
  let allFees = getFeeRecords();
  let fees = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allFees, "feeBank") : allFees;
  
  let schools = JSON.parse(localStorage.getItem("schools")) || [];
  let institutions = JSON.parse(localStorage.getItem("institutionBank")) || [];
  let activeSchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  
  let allSchoolNames = [];
  if (activeSchool) {
    allSchoolNames.push(activeSchool);
  } else {
    schools.forEach(function(s) { if (s.name) allSchoolNames.push(s.name); });
    institutions.forEach(function(i) { if (i.name && !allSchoolNames.includes(i.name)) allSchoolNames.push(i.name); });
  }
  
  let schoolBankOptions = '<option value="">-- Select School --</option>';
  allSchoolNames.forEach(function(name) {
    schoolBankOptions += '<option value="' + name + '"' + (activeSchool === name ? ' selected' : '') + '>' + name + '</option>';
  });
  
  let bankAccounts = getSchoolBankAccounts();
  let visibleBanks = typeof filterByActiveSchool === "function" ? filterByActiveSchool(bankAccounts, "schoolBankAccounts") : bankAccounts;
  
  let totalCollectedText = summarizeByCurrency(fees, "Paid");
  let totalPendingText = summarizeByCurrency(fees, "Unpaid");
  
  let studentOptions = '<option value="">-- Select Student (' + students.length + ' in your school) --</option>';
  students.forEach(function(s, idx) {
    let label = s.fullName + " (" + (s.studentId || s.email || "No ID") + ")";
    studentOptions += '<option value="' + idx + '">' + label + '</option>';
  });
  
  let currencyOptions = "";
  SUPPORTED_CURRENCIES.forEach(function(c) {
    currencyOptions += '<option value="' + c.code + '">' + c.name + '</option>';
  });
  
  let html = '<div class="card">';
  html += '<h2>💰 Multi-Currency School Fee & Bursary Manager</h2>';
  html += '<p style="color:#666;">Set your school receiving bank account, assign fees, verify student payment proofs, and issue receipts.</p><hr>';
  
  html += '<div class="stats-grid" style="margin-bottom:20px;">';
  html += '<div class="stat-card"><h2>' + totalCollectedText + '</h2><p>✅ Total Paid</p></div>';
  html += '<div class="stat-card"><h2>' + totalPendingText + '</h2><p>⏳ Unpaid / Pending</p></div>';
  html += '<div class="stat-card"><h2>' + fees.length + '</h2><p>🧾 Total Invoices</p></div>';
  html += '</div>';
  
  html += '<h3>🏦 1. School Bursary Bank Account (Where Students Pay Fees)</h3><br>';
  html += '<label><b>School / Institution</b></label><br>';
  html += '<select id="bursarySchoolSelect">' + schoolBankOptions + '</select><br><br>';
  html += '<label><b>Bank Name</b></label><br>';
  html += '<input type="text" id="bursaryBankName" placeholder="e.g. First Bank, Zenith Bank, Moniepoint"><br><br>';
  html += '<label><b>Account Number</b></label><br>';
  html += '<input type="text" id="bursaryAccountNumber" placeholder="e.g. 2012345678"><br><br>';
  html += '<label><b>Account Name</b></label><br>';
  html += '<input type="text" id="bursaryAccountName" placeholder="e.g. St. Mary College Bursary Account"><br><br>';
  html += '<label><b>School Online Payment Link (Optional Paystack/Flutterwave URL)</b></label><br>';
  html += '<input type="text" id="bursaryPayLink" placeholder="https://paystack.com..."><br><br>';
  html += '<button onclick="saveBursaryBankAccount()" style="background:#003366;color:white;">💾 Save School Bank Account</button><br><br>';
  
  if (visibleBanks.length > 0) {
  visibleBanks.forEach(function(b) {
    let safeSchool = JSON.stringify(b.school || "").replace(/"/g, "&quot;");
    html += '<div style="background:#f8f9fa;border:1px solid #ddd;padding:12px;border-radius:8px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;">';
    html += '<div><b>🏫 ' + b.school + ':</b> ' + b.bankName + ' • <b>' + b.accountNumber + '</b> (' + b.accountName + ')</div>';
    html += '<button onclick="editBursaryBankAccount(' + safeSchool + ')" style="background:#003366;color:white;padding:8px 12px;flex-shrink:0;">✏ Edit</button>';
    html += '</div>';
  });
}

html += '<hr><br>';
html += '<h3>🔍 Verify Receipt by Receipt Number (Anti-Scam Check)</h3>';
html += '<p style="color:#666;">Enter a student\'s Receipt Number (e.g. RCP-123456) to verify payment authenticity and view the student\'s passport photo.</p>';
html += '<div style="display:flex;gap:8px;margin-bottom:12px;">';
html += '<input type="text" id="verifyReceiptInput" placeholder="Enter Receipt No (e.g. RCP-123456)" style="text-transform:uppercase;flex:1;">';
html += '<button onclick="verifySchoolReceiptByNumber()" style="background:#003366;color:white;">🔍 Verify</button>';
html += '</div>';
html += '<div id="receiptVerificationResult"></div>';
  
  html += '<hr><br>';
  html += '<h3>➕ 2. Assign Fee / Record Payment</h3><br>';
  html += '<label><b>Select Student (Your School Only)</b></label><br>';
  html += '<select id="feeStudentSelect">' + studentOptions + '</select><br><br>';
  html += '<label><b>Fee Title</b></label><br>';
  html += '<input type="text" id="feeTitle" placeholder="e.g. Tuition Fee, CBT Exam Fee"><br><br>';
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
  html += '<label><b>Payment Reference (Optional)</b></label><br>';
  html += '<input type="text" id="feeReference" placeholder="e.g. Bank Transfer / Cash"><br><br>';
  
  html += '<button onclick="saveNewFeeRecord()">💾 Save Fee Record</button> ';
  html += '<button onclick="location.reload()">⬅ Dashboard</button><hr><br>';
  
  html += '<h3>📋 3. School Fee Invoices & Student Payment Proofs</h3><br>';
  html += '<input type="text" id="feeSearchInput" onkeyup="filterFeeRecords()" placeholder="🔍 Search student, receipt ID, or fee..." style="width:100%;padding:12px;margin-bottom:15px;">';
  html += '<div id="feeRecordsList">';
  
  if (fees.length === 0) {
    html += '<p>No school fee records added yet.</p>';
  } else {
    for (let i = fees.length - 1; i >= 0; i--) {
      let f = fees[i];
      let realIndex = allFees.indexOf(f);
      let badgeColor = f.status === "Paid" ? "#28a745" : (f.status === "Pending Verification" ? "#fd7e14" : "#dc3545");
      let currCode = f.currency || "NGN";
      
      html += '<div class="fee-item-card" style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<p><b>🧾 Receipt/Invoice No:</b> ' + f.receiptNo + '</p>';
      html += '<p><b>👤 Student:</b> ' + f.studentName + ' (' + (f.studentId || f.studentEmail) + ')</p>';
      html += '<p><b>🏫 Institution:</b> ' + f.institution + '</p>';
      html += '<p><b>📚 Fee:</b> ' + f.title + ' (' + (f.session || "Current Session") + ')</p>';
      html += '<p><b>💵 Amount:</b> ' + formatMoney(f.amount, currCode) + ' (' + currCode + ')</p>';
      html += '<p><b>📌 Status:</b> <span style="color:' + badgeColor + ';font-weight:bold;">' + f.status + '</span></p>';
      if (f.senderName) html += '<p><b>💳 Sender Name:</b> ' + f.senderName + '</p>';
      if (f.reference) html += '<p><b>🔖 Reference:</b> ' + f.reference + '</p>';
      html += '<p><b>📅 Date:</b> ' + f.date + '</p><br>';
      
      if (f.status !== "Paid") {
        html += '<button onclick="markFeeAsPaid(' + realIndex + ')" style="background:#28a745;color:white;">✅ Confirm & Mark Paid</button> ';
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
   MULTI-CURRENCY FEE & SCHOOL BANK - PART 2
========================================= */

function saveBursaryBankAccount() {
  let school = document.getElementById("bursarySchoolSelect").value;
  let bankName = document.getElementById("bursaryBankName").value.trim();
  let accountNumber = document.getElementById("bursaryAccountNumber").value.trim();
  let accountName = document.getElementById("bursaryAccountName").value.trim();
  let payLink = document.getElementById("bursaryPayLink").value.trim();
  
  if (!school || !bankName || !accountNumber || !accountName) {
    alert("⚠ Please select a school and enter Bank Name, Account Number, and Account Name.");
    return;
  }
  
  let list = getSchoolBankAccounts();
  let existingIdx = list.findIndex(function(b) { return feeSameSchool(b.school, school); });
  let entry = {
    school: school,
    institution: school,
    bankName: bankName,
    accountNumber: accountNumber,
    accountName: accountName,
    payLink: payLink,
    updatedAt: new Date().toLocaleDateString()
  };
  
  if (existingIdx !== -1) list[existingIdx] = entry;
  else list.push(entry);
  
  let bankJson = JSON.stringify(list);
  localStorage.setItem(SCHOOL_BANK_KEY, bankJson);
  
  function done() {
    alert("✅ School bursary bank account saved for " + school + "!");
    feeManager();
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(SCHOOL_BANK_KEY).set({
      data: bankJson,
      updatedAt: new Date().toISOString()
    }).then(done).catch(function() { done(); });
  } else {
    done();
  }
}

function saveNewFeeRecord() {
  let students = getScopedStudentsForFees();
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
  if (!student) {
    alert("⚠ Selected student not found.");
    return;
  }
  
  let schoolName = student.institution || student.school || (typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "") || "ASOO Education Platform";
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
    level: student.level || "100 Level",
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

  let ref = prompt("Confirm payment reference / teller number:", allFees[index].reference || "Verified by Bursary");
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
   MULTI-CURRENCY FEE & SCHOOL BANK - PART 3
========================================= */

function studentFeePortal() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (!student) {
    alert("Please login first.");
    window.location.href = "student-login.html";
    return;
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    Promise.all([
      asooDb.collection("asoo_platform_data").doc(SCHOOL_BANK_KEY).get(),
      asooDb.collection("asoo_platform_data").doc(FEE_KEY).get()
    ]).then(function(docs) {
      if (docs[0].exists && docs[0].data().data) localStorage.setItem(SCHOOL_BANK_KEY, docs[0].data().data);
      if (docs[1].exists && docs[1].data().data) localStorage.setItem(FEE_KEY, docs[1].data().data);
      renderStudentFeePortalView(student);
    }).catch(function() {
      renderStudentFeePortalView(student);
    });
  } else {
    renderStudentFeePortalView(student);
  }
}

function renderStudentFeePortalView(student) {
  let studentSchool = student.institution || student.school || "";
  let allFees = getFeeRecords();
  let bankList = getSchoolBankAccounts();
  let schoolBank = bankList.find(function(b) { return feeSameSchool(b.school, studentSchool); });
  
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
  
  let banner = typeof buildSchoolBrandBanner === "function" ?
    buildSchoolBrandBanner(studentSchool, "Official School Fees & Bursary Portal") :
    "";
  
  let html = '<div class="card">' + banner;
  html += '<h2>💰 My School Fees & Receipts</h2>';
  html += '<p><b>Student:</b> ' + student.fullName + ' • <b>Institution:</b> ' + studentSchool + '</p><hr>';
  
  html += '<div style="background:#f8f9fa;border:2px solid #003366;padding:15px;border-radius:10px;margin-bottom:18px;">';
  html += '<h3 style="margin-top:0;color:#003366;">🏦 Official School Payment Account (' + studentSchool + ')</h3>';
  if (schoolBank) {
    html += '<p><b>Bank Name:</b> ' + schoolBank.bankName + '</p>';
    html += '<p><b>Account Number:</b> <span style="font-size:18px;font-weight:bold;color:#003366;">' + schoolBank.accountNumber + '</span></p>';
    html += '<p><b>Account Name:</b> ' + schoolBank.accountName + '</p>';
    if (schoolBank.payLink) {
      html += '<br><a href="' + schoolBank.payLink + '" target="_blank" style="display:inline-block;background:#0ba4db;color:white;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold;">💳 Pay School Fee Online</a>';
    }
  } else {
    html += '<p style="color:#666;">Your school bursary has not uploaded bank account details yet. Please contact your school office.</p>';
  }
  html += '</div>';
  
  html += '<div class="stats-grid" style="margin-bottom:20px;">';
  html += '<div class="stat-card"><h2>' + totalPaidText + '</h2><p>✅ Total Paid</p></div>';
  html += '<div class="stat-card"><h2>' + totalOwedText + '</h2><p>⚠ Balance Owed</p></div>';
  html += '</div>';
  
  if (myFees.length === 0) {
    html += '<p>No school fee invoices assigned to your account yet.</p>';
  } else {
    myFees.forEach(function(f) {
      let color = f.status === "Paid" ? "#28a745" : (f.status === "Pending Verification" ? "#fd7e14" : "#dc3545");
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
        html += '<br><button onclick="submitStudentFeeProof(\'' + f.receiptNo + '\')" style="background:#28a745;color:white;">📤 Submit Payment Proof / Reference</button>';
      }
      html += '</div>';
    });
  }
  
  html += '<br><button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}
function submitStudentFeeProof(receiptNo) {
  let allFees = getFeeRecords();
  let idx = allFees.findIndex(function(f) { return f.receiptNo === receiptNo; });
  if (idx === -1) return;

  let sender = prompt("Enter the Account Name used to transfer the fee:");
  if (!sender || !sender.trim()) return;

  let ref = prompt("Enter Transaction Reference / Teller Number:");
  if (!ref || !ref.trim()) return;

  allFees[idx].senderName = sender.trim();
  allFees[idx].reference = ref.trim();
  allFees[idx].status = "Pending Verification";
  saveFeeRecords(allFees);

  alert("✅ Payment proof submitted! Your school bursary will verify it and issue your official receipt.");
  studentFeePortal();
}

function getSchoolBadgeData(schoolName) {
  let profiles = JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  let key = (schoolName || "").trim().toLowerCase();
  let found = profiles.find(function(p) {
    return (p.institution || p.school || p.schoolName || "").trim().toLowerCase() === key;
  });
  return found || null;
}

function printFeeReceipt(receiptNo) {
  let allFees = getFeeRecords();
  let fee = allFees.find(function(f) { return f.receiptNo === receiptNo; });
  if (!fee) {
    alert("Receipt not found.");
    return;
  }
  
  let prof = getSchoolBadgeData(fee.institution || fee.school);
  let theme = (prof && prof.themeColor) || "#003366";
  let logoHtml = (prof && prof.badge) ?
    '<div style="text-align:center;margin-bottom:10px;"><img src="' + prof.badge + '" style="width:78px;height:78px;object-fit:contain;border-radius:10px;"></div>' :
    '';
  let mottoHtml = (prof && prof.motto) ?
    '<p style="text-align:center;font-style:italic;color:#555;margin:2px 0 8px 0;">"' + prof.motto + '"</p>' :
    '';
  
  let currCode = fee.currency || "NGN";
  let win = window.open("", "_blank", "width=850,height=700");
  win.document.write(
    '<html><head><title>Official School Fee Receipt - ' + fee.receiptNo + '</title>' +
    '<style>body{font-family:Arial,sans-serif;padding:35px;color:#222;}.box{border:3px solid ' + theme + ';border-radius:12px;padding:30px;max-width:650px;margin:auto;}h2,h3{text-align:center;color:' + theme + ';margin:4px 0;}table{width:100%;border-collapse:collapse;margin-top:20px;}td{padding:10px;border-bottom:1px solid #ddd;}.paid{color:#28a745;font-weight:bold;font-size:18px;border:2px solid #28a745;padding:6px 14px;border-radius:6px;display:inline-block;}</style>' +
    '</head><body><div class="box">' +
    logoHtml +
    '<h2>' + fee.institution + '</h2>' +
    mottoHtml +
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
function editBursaryBankAccount(schoolName) {
  let list = getSchoolBankAccounts();
  let found = list.find(function(b) { return feeSameSchool(b.school, schoolName); });
  if (!found) return;
  
  let sel = document.getElementById("bursarySchoolSelect");
  if (sel) sel.value = found.school;
  document.getElementById("bursaryBankName").value = found.bankName || "";
  document.getElementById("bursaryAccountNumber").value = found.accountNumber || "";
  document.getElementById("bursaryAccountName").value = found.accountName || "";
  document.getElementById("bursaryPayLink").value = found.payLink || "";
  
  document.getElementById("bursaryBankName").focus();
  alert("✏ Loaded " + found.school + " bank details into the form above. Make your changes and tap Save School Bank Account.");
}

function resolveReceiptStudentPhoto(fee) {
  let stuId = (fee.studentId || "").trim().toUpperCase();
  let emailLow = (fee.studentEmail || "").trim().toLowerCase();
  let nameLow = (fee.studentName || "").trim().toLowerCase();
  
  let pools = []
    .concat(JSON.parse(localStorage.getItem("studentAccounts")) || [])
    .concat(JSON.parse(localStorage.getItem("studentBank")) || [])
    .concat(JSON.parse(localStorage.getItem("applicantBank")) || []);
  
  for (let i = 0; i < pools.length; i++) {
    let rec = pools[i];
    if (!rec || typeof rec !== "object") continue;
    let same =
      (stuId && (rec.studentId || "").trim().toUpperCase() === stuId) ||
      (emailLow && (rec.email || "").trim().toLowerCase() === emailLow) ||
      (nameLow && (rec.fullName || "").trim().toLowerCase() === nameLow);
    if (!same) continue;
    
    let pic = rec.photo || rec.passport || rec.profilePic || rec.image || "";
    if (pic && String(pic).indexOf("data:image") === 0) return pic;
  }
  return "";
}

function verifySchoolReceiptByNumber() {
  let box = document.getElementById("receiptVerificationResult");
  let code = (document.getElementById("verifyReceiptInput").value || "").trim().toUpperCase();
  if (!box) return;
  if (!code) {
    alert("⚠ Please enter a Receipt Number.");
    return;
  }
  
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  let allFees = getFeeRecords();
  let fee = allFees.find(function(f) {
    let sameNo = (f.receiptNo || "").trim().toUpperCase() === code;
    if (!sameNo) return false;
    if (mySchool && !feeSameSchool(f.institution || f.school, mySchool)) return false;
    return true;
  });
  
  if (!fee) {
    box.innerHTML =
      '<div style="background:#f8d7da;border:2px solid #dc3545;color:#721c24;padding:14px;border-radius:10px;margin-bottom:15px;">' +
      '<b>❌ FAKE OR UNRECOGNIZED RECEIPT (' + code + ')</b><br>' +
      '<small>No receipt with this number exists for ' + (mySchool || "your school") + '.</small>' +
      '</div>';
    return;
  }
  
  let picUrl = resolveReceiptStudentPhoto(fee);
  let photoHtml = picUrl ?
    '<img src="' + picUrl + '" alt="Student Passport" style="width:86px;height:86px;object-fit:cover;border-radius:10px;border:2px solid #003366;flex-shrink:0;">' :
    '<div style="width:86px;height:86px;border:1px dashed #666;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:11px;color:#555;text-align:center;flex-shrink:0;">No Passport<br>Uploaded</div>';
  
  let isPaid = fee.status === "Paid";
  let borderCol = isPaid ? "#28a745" : "#fd7e14";
  let badgeHtml = isPaid ?
    '<span style="color:#28a745;font-weight:bold;">✅ GENUINE & PAID</span>' :
    '<span style="color:#fd7e14;font-weight:bold;">⏳ FOUND (' + fee.status + ' — NOT YET CONFIRMED PAID)</span>';
  
  box.innerHTML =
    '<div style="background:#f8f9fa;border:2px solid ' + borderCol + ';padding:15px;border-radius:10px;margin-bottom:15px;display:flex;gap:14px;align-items:center;">' +
    photoHtml +
    '<div style="font-size:14px;line-height:1.6;">' +
    '<p style="margin:0;"><b>Verification Status:</b> ' + badgeHtml + '</p>' +
    '<p style="margin:0;"><b>Receipt No:</b> ' + fee.receiptNo + '</p>' +
    '<p style="margin:0;"><b>Student:</b> ' + fee.studentName + ' (' + (fee.studentId || fee.studentEmail) + ')</p>' +
    '<p style="margin:0;"><b>Institution:</b> ' + fee.institution + '</p>' +
    '<p style="margin:0;"><b>Fee & Amount:</b> ' + fee.title + ' • <b>' + formatMoney(fee.amount, fee.currency || "NGN") + '</b></p>' +
    '<p style="margin:0;"><b>Reference & Date:</b> ' + (fee.reference || "N/A") + ' • ' + (fee.paidDate || fee.date) + '</p>' +
    '</div></div>';
}
/* =========================================
   FEE MANAGER - MODULE 3 (AUTO MATRIC/ADMISSION NUMBER & RECEIPT)
========================================= */

(function() {
  var origMarkPaid = typeof markFeeAsPaid === "function" ? markFeeAsPaid : null;
  
  window.markFeeAsPaid = function(index) {
    var allFees = getFeeRecords();
    var fee = allFees[index];
    if (!fee) return;
    
    if (origMarkPaid) {
      origMarkPaid(index);
    } else {
      allFees[index].status = "Paid";
      allFees[index].paidDate = new Date().toLocaleDateString();
      saveFeeRecords(allFees);
    }
    
    var refreshedFees = getFeeRecords();
    var updatedFee = refreshedFees[index] || fee;
    if (updatedFee.status === "Paid" && typeof assignMatricNumberOnFeeCleared === "function") {
      var generatedNo = assignMatricNumberOnFeeCleared(updatedFee);
      if (generatedNo) {
        updatedFee.matricNumber = generatedNo;
        refreshedFees[index] = updatedFee;
        saveFeeRecords(refreshedFees);
        var label = typeof getOfficialNumberLabel === "function" ?
          getOfficialNumberLabel(updatedFee.institution || updatedFee.school) :
          "Matric / Admission Number";
        alert("🎓 Official " + label + " Generated: " + generatedNo + "\n\nThis number is now active on the student's Dashboard, ID Card, and Receipts.");
      }
    }
  };
})();

/* =========================================
   AUTOMATIC MATRIC / ADMISSION NUMBER SYNC ON ANY PAID FEE
========================================= */

(function autoSyncMatricForAllPaidFees() {
  function syncPaidFeesToMatric() {
    var fees = JSON.parse(localStorage.getItem("feeBank")) || [];
    var paidFees = fees.filter(function(f) { return f && f.status === "Paid"; });
    if (paidFees.length === 0) return;
    
    paidFees.forEach(function(fee) {
      if (typeof assignMatricNumberOnFeeCleared === "function") {
        var num = assignMatricNumberOnFeeCleared(fee);
        if (num && !fee.matricNumber) {
          fee.matricNumber = num;
        }
      }
    });
    localStorage.setItem("feeBank", JSON.stringify(fees));
  }
  
  window.addEventListener("load", function() {
    syncPaidFeesToMatric();
    setTimeout(syncPaidFeesToMatric, 1200);
  });
})();
