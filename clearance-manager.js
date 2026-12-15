/* =========================================
   ASOO EDUCATION PLATFORM
   STUDENT CLEARANCE SYSTEM - PART 1
========================================= */

const CLEARANCE_KEY = "clearanceBank";

function getClearanceRecords() {
  return JSON.parse(localStorage.getItem(CLEARANCE_KEY)) || [];
}

function saveClearanceRecords(list) {
  localStorage.setItem(CLEARANCE_KEY, JSON.stringify(list));
}

function clrSameText(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

// Automatically checks if a student has any unpaid fees in feeBank
function hasUnpaidSchoolFees(student) {
  let allFees = JSON.parse(localStorage.getItem("feeBank")) || [];
  let sSchool = student.institution || student.school || "";

  let studentFees = allFees.filter(function(f) {
    let matchesStudent =
      (student.email && f.studentEmail && clrSameText(f.studentEmail, student.email)) ||
      (student.studentId && f.studentId && clrSameText(f.studentId, student.studentId)) ||
      clrSameText(f.studentName, student.fullName);
    let matchesSchool = !f.institution || clrSameText(f.institution, sSchool);
    return matchesStudent && matchesSchool;
  });

  if (studentFees.length === 0) return false;
  return studentFees.some(function(f) { return f.status !== "Paid"; });
}

/* =========================================
   ADMIN / OFFICE CLEARANCE MANAGER
========================================= */

function clearanceManager() {
  let allRecords = getClearanceRecords();
  let records = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allRecords) : allRecords;

  let clearedCount = records.filter(function(r) { return r.overallStatus === "Cleared"; }).length;
  let pendingCount = records.length - clearedCount;

  let html = '<div class="card">';
  html += '<h2>🎓 Student Clearance Control Center</h2>';
  html += '<p style="color:#666;">Review student clearance requests, verify bursary/library/department stages, and issue certificates.</p><hr>';

  html += '<div class="stats-grid" style="margin-bottom:20px;">';
  html += '<div class="stat-card"><h2>' + records.length + '</h2><p>📋 Total Requests</p></div>';
  html += '<div class="stat-card"><h2>' + clearedCount + '</h2><p>✅ Fully Cleared</p></div>';
  html += '<div class="stat-card"><h2>' + pendingCount + '</h2><p>⏳ In Progress</p></div>';
  html += '</div>';

  html += '<input type="text" id="clrSearchInput" onkeyup="filterClearanceCards()" placeholder="🔍 Search by student name, ID, or school..." style="width:100%;padding:12px;margin-bottom:15px;">';

  if (records.length === 0) {
    html += '<p>No clearance requests submitted by students yet.</p>';
  } else {
    for (let i = records.length - 1; i >= 0; i--) {
      let r = records[i];
      let realIndex = allRecords.indexOf(r);
      let badgeColor = r.overallStatus === "Cleared" ? "#28a745" : "#fd7e14";

      html += '<div class="clr-card" style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<p><b>🆔 Clearance Ref:</b> ' + r.clearanceNo + '</p>';
      html += '<p><b>👤 Student:</b> ' + r.studentName + ' (' + (r.studentId || r.studentEmail) + ')</p>';
      html += '<p><b>🏫 Institution:</b> ' + r.institution + '</p>';
      html += '<p><b>🎓 Department & Level:</b> ' + r.department + ' • ' + r.level + '</p>';
      html += '<p><b>📌 Overall Status:</b> <span style="color:' + badgeColor + ';font-weight:bold;">' + r.overallStatus + '</span></p><hr>';

      html += '<p>1. 💰 <b>Bursary / School Fees:</b> ' + (r.bursaryCleared ? "✅ Cleared" : "❌ Pending") + '</p>';
      html += '<p>2. 📖 <b>Library Unit:</b> ' + (r.libraryCleared ? "✅ Cleared" : "⏳ Pending") + '</p>';
      html += '<p>3. 🏢 <b>Department / HOD:</b> ' + (r.departmentCleared ? "✅ Cleared" : "⏳ Pending") + '</p>';
      html += '<p>4. 🏛 <b>Registry / Final Approval:</b> ' + (r.registryCleared ? "✅ Cleared" : "⏳ Pending") + '</p><br>';

      if (!r.bursaryCleared) {
        html += '<button onclick="approveClearanceStage(' + realIndex + ', \'bursary\')" style="background:#17a2b8;color:white;margin-bottom:6px;">✅ Clear Bursary</button> ';
      }
      if (!r.libraryCleared) {
        html += '<button onclick="approveClearanceStage(' + realIndex + ', \'library\')" style="background:#6f42c1;color:white;margin-bottom:6px;">✅ Clear Library</button> ';
      }
      if (!r.departmentCleared) {
        html += '<button onclick="approveClearanceStage(' + realIndex + ', \'department\')" style="background:#007bff;color:white;margin-bottom:6px;">✅ Clear Dept</button> ';
      }
      if (!r.registryCleared) {
        html += '<button onclick="approveClearanceStage(' + realIndex + ', \'registry\')" style="background:#28a745;color:white;margin-bottom:6px;">✅ Final Registry Clear</button> ';
      }
      if (r.overallStatus === "Cleared") {
        html += '<button onclick="printClearanceCertificate(\'' + r.clearanceNo + '\')" style="background:#003366;color:white;margin-bottom:6px;">🖨 Print Certificate</button> ';
      }
      html += '<button onclick="deleteClearanceRecord(' + realIndex + ')" style="background:#dc3545;color:white;margin-bottom:6px;">🗑 Delete</button>';
      html += '</div>';
    }
  }

  html += '<br><button onclick="location.reload()">⬅ Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}
/* =========================================
   STUDENT CLEARANCE SYSTEM - PART 2
========================================= */

function approveClearanceStage(index, stage) {
  let allRecords = getClearanceRecords();
  let rec = allRecords[index];
  if (!rec) return;

  if (stage === "bursary") rec.bursaryCleared = true;
  if (stage === "library") rec.libraryCleared = true;
  if (stage === "department") rec.departmentCleared = true;
  if (stage === "registry") rec.registryCleared = true;

  if (rec.bursaryCleared && rec.libraryCleared && rec.departmentCleared && rec.registryCleared) {
    rec.overallStatus = "Cleared";
    rec.clearedDate = new Date().toLocaleDateString();
  }

  saveClearanceRecords(allRecords);
  alert("✅ Clearance stage updated!");
  clearanceManager();
}

function deleteClearanceRecord(index) {
  if (!confirm("Delete this clearance record?")) return;
  let allRecords = getClearanceRecords();
  allRecords.splice(index, 1);
  saveClearanceRecords(allRecords);
  clearanceManager();
}

function filterClearanceCards() {
  let keyword = document.getElementById("clrSearchInput").value.toLowerCase();
  let cards = document.getElementsByClassName("clr-card");
  for (let i = 0; i < cards.length; i++) {
    cards[i].style.display = cards[i].innerText.toLowerCase().includes(keyword) ? "block" : "none";
  }
}

/* =========================================
   STUDENT PORTAL: APPLY & VIEW CLEARANCE
========================================= */

function studentClearancePortal() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (!student) {
    alert("Please login first.");
    window.location.href = "student-login.html";
    return;
  }

  let studentSchool = student.institution || student.school || "";
  let allRecords = getClearanceRecords();
  let unpaid = hasUnpaidSchoolFees(student);

  let myRecordIndex = allRecords.findIndex(function(r) {
    let matchesStudent =
      (student.email && r.studentEmail && clrSameText(r.studentEmail, student.email)) ||
      (student.studentId && r.studentId && clrSameText(r.studentId, student.studentId)) ||
      clrSameText(r.studentName, student.fullName);
    let matchesSchool = !r.institution || clrSameText(r.institution, studentSchool);
    return matchesStudent && matchesSchool;
  });

  // Auto-sync Bursary status if student already paid all fees
  if (myRecordIndex !== -1 && !unpaid && !allRecords[myRecordIndex].bursaryCleared) {
    allRecords[myRecordIndex].bursaryCleared = true;
    if (
      allRecords[myRecordIndex].bursaryCleared &&
      allRecords[myRecordIndex].libraryCleared &&
      allRecords[myRecordIndex].departmentCleared &&
      allRecords[myRecordIndex].registryCleared
    ) {
      allRecords[myRecordIndex].overallStatus = "Cleared";
      allRecords[myRecordIndex].clearedDate = new Date().toLocaleDateString();
    }
    saveClearanceRecords(allRecords);
  }

  let html = '<div class="card">';
  html += '<h2>🎓 Student Clearance Portal</h2>';
  html += '<p><b>Student:</b> ' + student.fullName + ' • <b>Institution:</b> ' + studentSchool + '</p><hr>';

  if (unpaid) {
    html += '<div style="background:#f8d7da;color:#721c24;padding:12px;border-radius:8px;margin-bottom:15px;">';
    html += '⚠ <b>Unpaid School Fees Detected:</b> You have pending school fee invoices. Please clear your fees in <b>My School Fees</b> to pass Bursary Clearance.';
    html += '</div>';
  }

  if (myRecordIndex === -1) {
    html += '<p>You have not started your clearance process yet.</p><br>';
    html += '<button onclick="submitStudentClearanceRequest()" style="background:#28a745;color:white;padding:14px 20px;font-size:16px;">🚀 Request Student Clearance</button> ';
  } else {
    let rec = allRecords[myRecordIndex];
    let statusColor = rec.overallStatus === "Cleared" ? "#28a745" : "#fd7e14";

    html += '<div style="border:1px solid #ddd;padding:15px;border-radius:10px;margin-bottom:15px;">';
    html += '<p><b>🆔 Clearance Ref:</b> ' + rec.clearanceNo + '</p>';
    html += '<p><b>📅 Date Requested:</b> ' + rec.dateRequested + '</p>';
    html += '<p><b>📌 Overall Status:</b> <span style="color:' + statusColor + ';font-weight:bold;">' + rec.overallStatus + '</span></p><hr>';
    html += '<p>1. 💰 <b>Bursary / School Fees:</b> ' + (rec.bursaryCleared ? "✅ Cleared" : "❌ Pending Fee Payment") + '</p>';
    html += '<p>2. 📖 <b>Library Unit:</b> ' + (rec.libraryCleared ? "✅ Cleared" : "⏳ Awaiting Library Approval") + '</p>';
    html += '<p>3. 🏢 <b>Department / HOD:</b> ' + (rec.departmentCleared ? "✅ Cleared" : "⏳ Awaiting Departmental Approval") + '</p>';
    html += '<p>4. 🏛 <b>Registry / Final Approval:</b> ' + (rec.registryCleared ? "✅ Cleared" : "⏳ Awaiting Final Approval") + '</p>';
    html += '</div>';

    if (rec.overallStatus === "Cleared") {
      html += '<button onclick="printClearanceCertificate(\'' + rec.clearanceNo + '\')" style="background:#003366;color:white;padding:14px 20px;font-size:16px;">🖨 Print Official Clearance Certificate</button> ';
    }
  }

  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function submitStudentClearanceRequest() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (!student) return;

  let unpaid = hasUnpaidSchoolFees(student);
  let schoolName = student.institution || student.school || "ASOO Education Platform";
  let clearanceNo = "CLR-" + Math.floor(100000 + Math.random() * 900000);

  let allRecords = getClearanceRecords();
  allRecords.push({
    clearanceNo: clearanceNo,
    studentName: student.fullName,
    studentEmail: student.email || "",
    studentId: student.studentId || "",
    institution: schoolName,
    school: schoolName,
    department: student.department || "",
    level: student.level || "",
    bursaryCleared: !unpaid,
    libraryCleared: false,
    departmentCleared: false,
    registryCleared: false,
    overallStatus: "In Progress",
    dateRequested: new Date().toLocaleDateString()
  });

  saveClearanceRecords(allRecords);
  alert("✅ Clearance Request Submitted! (" + clearanceNo + ")");
  studentClearancePortal();
}

function printClearanceCertificate(clearanceNo) {
  let allRecords = getClearanceRecords();
  let rec = allRecords.find(function(r) { return r.clearanceNo === clearanceNo; });
  if (!rec) {
    alert("Clearance certificate not found.");
    return;
  }

  let win = window.open("", "_blank", "width=850,height=700");
  win.document.write(
    '<html><head><title>Clearance Certificate - ' + rec.clearanceNo + '</title>' +
    '<style>body{font-family:Arial,sans-serif;padding:35px;color:#222;}.box{border:3px double #003366;border-radius:12px;padding:35px;max-width:680px;margin:auto;}h2,h3{text-align:center;color:#003366;}table{width:100%;border-collapse:collapse;margin-top:20px;}td{padding:10px;border-bottom:1px solid #ddd;}.stamp{color:#28a745;font-weight:bold;font-size:18px;border:2px solid #28a745;padding:6px 14px;border-radius:6px;display:inline-block;}</style>' +
    '</head><body><div class="box">' +
    '<h2>🏫 ' + rec.institution + '</h2>' +
    '<h3>OFFICIAL STUDENT CLEARANCE CERTIFICATE</h3><hr>' +
    '<p style="text-align:right;"><span class="stamp">✔ FULLY CLEARED</span></p>' +
    '<p>This is to certify that <b>' + rec.studentName + '</b> (' + (rec.studentId || rec.studentEmail) + ') of the Department of <b>' + rec.department + '</b> (' + rec.level + ') has satisfied all financial, library, departmental, and administrative obligations of the institution.</p>' +
    '<table>' +
    '<tr><td><b>Certificate No:</b></td><td>' + rec.clearanceNo + '</td></tr>' +
    '<tr><td><b>Bursary / Fees Unit:</b></td><td>✔ Cleared</td></tr>' +
    '<tr><td><b>Library Unit:</b></td><td>✔ Cleared</td></tr>' +
    '<tr><td><b>Department / HOD:</b></td><td>✔ Cleared</td></tr>' +
    '<tr><td><b>Registry Approval:</b></td><td>✔ Cleared</td></tr>' +
    '<tr><td><b>Date Cleared:</b></td><td>' + (rec.clearedDate || rec.dateRequested) + '</td></tr>' +
    '</table>' +
    '<br><br><p style="text-align:center;font-size:12px;color:#666;">Issued electronically via ASOO Education Platform • Verified Clearance Record</p>' +
    '</div></body></html>'
  );
  win.document.close();
  win.focus();
  win.print();
}
