/* =========================================
   OFFICE MANAGER
========================================= */

function getOffices() {
  
  return JSON.parse(localStorage.getItem("officeBank")) || [];
  
}

function saveOffices(offices) {
  
  localStorage.setItem(
    "officeBank",
    JSON.stringify(offices)
  );
  
}

function officeManager() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🏢 Office Bank</h2>';
  
  html += '<p>Create and manage offices for registered schools.</p><br>';
  
  html += '<button onclick="createOffice()">➕ Create Office</button> ';
  
  html += '<button onclick="viewOffices()">👁 View Offices</button> ';
  
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   CREATE OFFICE
========================================= */

function createOffice() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Create Office</h2>';
  
  html += '<label><b>Select School</b></label><br><br>';
  
  html += '<select id="officeSchool"></select><br><br>';
  
  html += '<label><b>Office Name</b></label><br><br>';
  
  html += '<input id="officeName"><br><br>';
  
  html += '<button onclick="saveOffice()">💾 Save Office</button> ';
  
  html += '<button onclick="officeManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
  loadOfficeSchoolDropdown();
  
}

/* =========================================
   LOAD SCHOOL DROPDOWN
========================================= */

function officeSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function loadOfficeSchoolDropdown() {
  var select = document.getElementById("officeSchool");
  if (!select) return;
  
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (mySchool) {
    select.innerHTML = '<option value="' + mySchool + '" selected>' + mySchool + '</option>';
    return;
  }
  
  var institutions = getSchools().filter(function(s) { return s.status === "Approved"; });
  select.innerHTML = '<option value="">Select School</option>';
  for (var i = 0; i < institutions.length; i++) {
    select.innerHTML +=
      '<option value="' + institutions[i].name + '">' + institutions[i].name + '</option>';
  }
}

/* =========================================
   SAVE OFFICE
========================================= */

function saveOffice() {

  var school =
    document.getElementById("officeSchool").value;

  var officeName =
    document.getElementById("officeName").value.trim();

  if (school === "") {

    alert("Please select a school.");

    return;

  }

  if (officeName === "") {

    alert("Please enter Office Name.");

    return;

  }

  var offices = getOffices();

  var office = {

    officeId:
      "OFF" + String(offices.length + 1).padStart(3, "0"),

    schoolName: school,

    officeName: officeName,

    officeCode:
      officeName.substring(0,3).toUpperCase(),

    description: "",

    status: "Active",

    permissions: []

};

  offices.push(office);

  saveOffices(offices);

  alert("✅ Office Created Successfully.");

  officeManager();

}

/* =========================================
   VIEW OFFICES
========================================= */

function viewOffices() {
  var allOffices = getOffices();
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  var offices = mySchool ?
    allOffices.filter(function(o) { return officeSameSchool(o.schoolName || o.school || o.institution, mySchool); }) :
    allOffices;
  
  var html = '<div class="card">';
  html += '<h2>🏢 Office Bank (Your School Only)</h2><br>';
  
  if (offices.length === 0) {
    html += "<p>No Office Created Yet for your school.</p>";
  } else {
    for (var i = 0; i < offices.length; i++) {
      var realIndex = allOffices.indexOf(offices[i]);
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += "<h3>🏫 " + offices[i].schoolName + "</h3>";
      html += "<p><b>Office ID:</b> " + offices[i].officeId + "</p>";
      html += "<p><b>Office:</b> " + offices[i].officeName + "</p>";
      html += '<button onclick="editOffice(' + realIndex + ')">✏ Edit</button> ';
      html += '<button onclick="deleteOffice(' + realIndex + ')">🗑 Delete</button> ';
      html += '<button onclick="officePermissions(' + realIndex + ')">🔐 Permissions</button>';
      html += "</div>";
    }
  }
  
  html += '<button onclick="officeManager()">⬅ Back</button>';
  html += "</div>";
  document.getElementById("app").innerHTML = html;
}

/* =========================================
   DELETE OFFICE (MOBILE-SAFE)
========================================= */

function deleteOffice(index) {
  var offices = getOffices();
  var office = offices[index];
  if (!office) return;

  var html = '<div class="card">';
  html += '<h2>🗑 Delete Office</h2>';
  html += '<p><b>School:</b> ' + office.schoolName + '</p>';
  html += '<p><b>Office:</b> ' + office.officeName + '</p><br>';
  html += '<p style="color:red;"><b>⚠ Confirm delete this office?</b></p><br>';
  html += '<button onclick="confirmDeleteOffice(' + index + ')" style="background:red;color:white;">🗑 Yes, Delete</button> ';
  html += '<button onclick="viewOffices()">⬅ Cancel</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}

function confirmDeleteOffice(index) {
  var offices = getOffices();
  offices.splice(index, 1);
  saveOffices(offices);
  alert("✅ Office Deleted Successfully.");
  viewOffices();
}

/* =========================================
   EDIT OFFICE (MOBILE-SAFE)
========================================= */

function editOffice(index) {
  var offices = getOffices();
  var office = offices[index];
  if (!office) return;

  var html = '<div class="card">';
  html += '<h2>✏ Edit Office</h2>';
  html += '<p><b>School:</b> ' + office.schoolName + '</p><br>';
  html += '<label><b>Office Name</b></label><br><br>';
  html += '<input id="editOfficeNameInput" value="' + office.officeName + '"><br><br>';
  html += '<button onclick="saveEditedOffice(' + index + ')">💾 Save Changes</button> ';
  html += '<button onclick="viewOffices()">⬅ Cancel</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}

function saveEditedOffice(index) {
  var offices = getOffices();
  var newName = document.getElementById("editOfficeNameInput").value.trim();

  if (newName === "") {
    alert("Office Name cannot be empty.");
    return;
  }

  offices[index].officeName = newName;
  saveOffices(offices);
  alert("✅ Office Updated Successfully.");
  viewOffices();
}

/* =========================================
   OFFICE PERMISSIONS
========================================= */

function officePermissions(index) {
  let offices = getOffices();
  let office = offices[index];
  if (!office) return;
  let currentPerms = office.permissions || [];

  let html = '<div class="card">';
  html += '<h2>🔐 Office Permissions</h2>';
  html += '<h3>' + office.officeName + '</h3><br>';

  let modules = [
    "Admission Manager",
    "Student Manager",
    "Department Manager",
    "Course Manager",
    "Result Manager",
    "Transcript Manager",
    "Certificate Manager",
    "Finance Manager",
    "Library Manager",
    "Examination Manager"
  ];

  for (let i = 0; i < modules.length; i++) {
    let checked = currentPerms.includes(modules[i]) ? "checked" : "";
    html +=
      '<label><input type="checkbox" value="' +
      modules[i] +
      '" ' +
      checked +
      '> ' +
      modules[i] +
      '</label><br><br>';
  }

  html += '<button onclick="saveOfficePermissions(' + index + ')">💾 Save Permissions</button> ';
  html += '<button onclick="viewOffices()">⬅ Back</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}

/* =========================================
   SAVE OFFICE PERMISSIONS
========================================= */

function saveOfficePermissions(index) {
  let offices = getOffices();
  let checkboxes = document.querySelectorAll("input[type='checkbox']");
  let permissions = [];

  for (let i = 0; i < checkboxes.length; i++) {
    if (checkboxes[i].checked) {
      permissions.push(checkboxes[i].value);
    }
  }

  offices[index].permissions = permissions;
  saveOffices(offices);
  alert("✅ Office Permissions Saved Successfully.");
  viewOffices();
}


/* =========================================
   OFFICE DASHBOARD (VC / RECTOR / STAFF)
========================================= */

function loadOfficeDashboard() {
  let staff = getLoggedInStaff();
  if (!staff) {
    window.location.href = "staff-login.html";
    return;
  }

  let offices = getOffices();
  let myOffice = offices.find(function(o) {
    return o.officeName === staff.office && o.schoolName === staff.school;
  }) || { permissions: [] };

  let students = (JSON.parse(localStorage.getItem("studentAccounts")) || []).filter(function(s) {
    return (s.institution || s.school || "").toLowerCase() === (staff.school || "").toLowerCase();
  });

  let applicants = (JSON.parse(localStorage.getItem("applicantBank")) || []).filter(function(a) {
    return (a.school || a.institution || "").toLowerCase() === (staff.school || "").toLowerCase() && a.status === "Pending";
  });

  let results = (JSON.parse(localStorage.getItem("cbtResults")) || []).filter(function(r) {
    return (r.institution || "").toLowerCase() === (staff.school || "").toLowerCase();
  });

  // Header
  let headerHtml = '<div class="card" style="background:#003366;color:white;">';
  headerHtml += '<h2 style="margin:0;">🏢 ' + staff.office + '</h2>';
  headerHtml += '<p style="margin:6px 0 0 0;">🏫 ' + staff.school + '</p>';
  headerHtml += '<p style="margin:4px 0 0 0;">👤 ' + staff.fullName + ' (' + staff.staffId + ')</p>';
  headerHtml += '</div>';
  document.getElementById("officeHeader").innerHTML = headerHtml;

  // Menu & Overview
  let menuHtml = '<div class="card">';
  menuHtml += '<h3>📊 School Overview</h3>';
  menuHtml += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0;">';
  menuHtml += '<div style="background:#f0f4ff;padding:12px;border-radius:8px;text-align:center;"><h2>' + students.length + '</h2><small>Students</small></div>';
  menuHtml += '<div style="background:#fef3c7;padding:12px;border-radius:8px;text-align:center;"><h2>' + applicants.length + '</h2><small>Pending Applicants</small></div>';
  menuHtml += '<div style="background:#ecfdf5;padding:12px;border-radius:8px;text-align:center;"><h2>' + results.length + '</h2><small>CBT Results</small></div>';
  menuHtml += '<div style="background:#f3e8ff;padding:12px;border-radius:8px;text-align:center;"><h2>' + (myOffice.permissions.length || "All") + '</h2><small>Active Modules</small></div>';
  menuHtml += '</div><hr><br>';

  menuHtml += '<h3>⚡ Office Actions</h3><br>';
  menuHtml += '<button onclick="officeApproveApplicants()">📝 Approve Student Applications (' + applicants.length + ')</button><br><br>';
  menuHtml += '<button onclick="officeApproveResults()">📑 Ratify / View CBT Results</button><br><br>';
  menuHtml += '<button onclick="officeMemos()">📨 Official Memos & Circulars</button><br><br>';
  menuHtml += '<button onclick="officeViewStudents()">👥 School Student Directory</button><br><br>';
  menuHtml += '<button onclick="window.location.href=\'staff-dashboard.html\'">⬅ Back to Staff Dashboard</button>';
  menuHtml += '</div>';

  document.getElementById("officeMenu").innerHTML = menuHtml;
  document.getElementById("officeContent").innerHTML = "";
}

function officeApproveApplicants(tab) {
  let activeTab = tab === "declined" ? "declined" : "pending";
  let staff = getLoggedInStaff();
  let schoolKey = (staff.school || "").toLowerCase();
  let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  
  let pendingCount = 0;
  let declinedCount = 0;
  for (let c = 0; c < applicants.length; c++) {
    let same = (applicants[c].school || applicants[c].institution || "").toLowerCase() === schoolKey;
    if (!same) continue;
    if (applicants[c].status === "Pending") pendingCount++;
    if (applicants[c].status === "Rejected") declinedCount++;
  }
  
  let html = '<div class="card"><h3>📝 Student Applications</h3>';
  html += '<div style="margin:10px 0 14px 0;">';
  html += '<button onclick="officeApproveApplicants(\'pending\')" style="background:' + (activeTab === "pending" ? "#003366" : "#6c757d") + ';color:white;">🟡 Pending (' + pendingCount + ')</button> ';
  html += '<button onclick="officeApproveApplicants(\'declined\')" style="background:' + (activeTab === "declined" ? "#dc3545" : "#6c757d") + ';color:white;">❌ Declined (' + declinedCount + ')</button>';
  html += '</div>';
  
  let found = false;
  for (let i = 0; i < applicants.length; i++) {
    let app = applicants[i];
    let sameSchool = (app.school || app.institution || "").toLowerCase() === schoolKey;
    if (!sameSchool) continue;
    
    if (activeTab === "pending" && app.status === "Pending") {
      found = true;
      html += '<div style="border:1px solid #ddd;padding:12px;margin-bottom:12px;border-radius:8px;">';
      html += '<p><b>Name:</b> ' + app.fullName + '</p>';
      html += '<p><b>Application ID:</b> ' + app.applicantId + '</p>';
      html += '<p><b>Department:</b> ' + (app.department || 'N/A') + '</p>';
      html += '<p><b>Programme:</b> ' + (app.programme || 'N/A') + '</p>';
      html += '<button onclick="officeConfirmAdmit(' + i + ')" style="background:green;color:white;">✅ Approve Admission</button> ';
      html += '<button onclick="officeDeclineApplicant(' + i + ')" style="background:#dc3545;color:white;">❌ Reject / Decline</button>';
      html += '</div>';
    }
    
    if (activeTab === "declined" && app.status === "Rejected") {
      found = true;
      html += '<div style="border:1px solid #f5c2c7;background:#fff5f5;padding:12px;margin-bottom:12px;border-radius:8px;">';
      html += '<p><b>Name:</b> ' + app.fullName + '</p>';
      html += '<p><b>Application ID:</b> ' + app.applicantId + '</p>';
      html += '<p><b>Department:</b> ' + (app.department || 'N/A') + '</p>';
      html += '<p><b>Programme:</b> ' + (app.programme || 'N/A') + '</p>';
      html += '<p style="color:#dc3545;"><b>Reason:</b> ' + (app.rejectionReason || 'Declined by Administrator Office') + '</p>';
      if (app.reviewedAt) {
        html += '<p><small><b>Reviewed:</b> ' + app.reviewedAt + '</small></p>';
      }
      html += '<button onclick="officeReopenApplicant(' + i + ')" style="background:#003366;color:white;">↩ Move Back to Pending</button>';
      html += '</div>';
    }
  }
  
  if (!found) {
    html += activeTab === "pending" ?
      '<p>No pending applications for ' + staff.school + '.</p>' :
      '<p>No declined applications for ' + staff.school + '.</p>';
  }
  
  html += '<button onclick="loadOfficeDashboard()">⬅ Close</button></div>';
  document.getElementById("officeContent").innerHTML = html;
}

function officeReopenApplicant(index) {
  let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  if (!applicants[index]) return;
  
  applicants[index].status = "Pending";
  applicants[index].rejectionReason = "";
  localStorage.setItem("applicantBank", JSON.stringify(applicants));
  
  alert("↩ Application moved back to Pending.");
  loadOfficeDashboard();
  officeApproveApplicants("declined");
}
function officeConfirmAdmit(index) {
  let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  let students = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let app = applicants[index];
  if (!app) return;
  
  if (typeof schoolHasRoomForAnotherStudent === "function" &&
    !schoolHasRoomForAnotherStudent(app.school || app.institution || "")) {
    return;
  }
  
  let studentId = "STU" + Math.floor(100000 + Math.random() * 900000);
  let tempPass = "ASOO" + Math.floor(1000 + Math.random() * 9000);
  let emailLow = (app.email || "").trim().toLowerCase();
  
  app.status = "Approved";
  app.studentId = studentId;
  app.temporaryPassword = tempPass;
  app.mustChangePassword = true;
  
  students = students.filter(function(s) {
    return (s.email || "").trim().toLowerCase() !== emailLow;
  });
  
  students.push({
    fullName: app.fullName,
    email: emailLow,
    phone: app.phone || "",
    institution: app.school,
    school: app.school,
    department: app.department || "",
    level: "100 Level",
    studentId: studentId,
    password: tempPass,
    mustChangePassword: true,
    role: "Student",
    status: "Active"
  });
  
  localStorage.setItem("applicantBank", JSON.stringify(applicants));
  localStorage.setItem("studentAccounts", JSON.stringify(students));
  alert("✅ Admitted! Student ID: " + studentId + " | Temp Password: " + tempPass);
  loadOfficeDashboard();
  officeApproveApplicants();
}

function officeDeclineApplicant(index) {
  let reason = prompt("Enter reason for rejecting/declining this student application:");
  if (reason === null) return;
  
  let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  if (!applicants[index]) return;
  
  applicants[index].status = "Rejected";
  applicants[index].rejectionReason = reason.trim() || "Declined by Administrator Office";
  applicants[index].reviewedAt = new Date().toLocaleDateString();
  
  localStorage.setItem("applicantBank", JSON.stringify(applicants));
  alert("❌ Student application rejected.");
  loadOfficeDashboard();
  officeApproveApplicants();
}

function officeApproveResults(tab) {
  let activeTab = (tab === "ratified" || tab === "declined") ? tab : "pending";
  let staff = getLoggedInStaff();
  let schoolKey = (staff.school || "").toLowerCase();
  let results = JSON.parse(localStorage.getItem("cbtResults")) || [];
  
  let pendingCount = 0;
  let ratifiedCount = 0;
  let declinedCount = 0;
  
  for (let c = 0; c < results.length; c++) {
    let rSchool = (results[c].institution || results[c].school || "").toLowerCase();
    if (rSchool !== schoolKey) continue;
    if (results[c].approved) ratifiedCount++;
    else if (results[c].status === "Declined") declinedCount++;
    else pendingCount++;
  }
  
  let html = '<div class="card"><h3>📑 School CBT Exam Results</h3>';
  html += '<div style="margin:10px 0 14px 0;">';
  html += '<button onclick="officeApproveResults(\'pending\')" style="background:' + (activeTab === "pending" ? "#003366" : "#6c757d") + ';color:white;">🟡 Pending (' + pendingCount + ')</button> ';
  html += '<button onclick="officeApproveResults(\'ratified\')" style="background:' + (activeTab === "ratified" ? "#198754" : "#6c757d") + ';color:white;">✅ Ratified (' + ratifiedCount + ')</button> ';
  html += '<button onclick="officeApproveResults(\'declined\')" style="background:' + (activeTab === "declined" ? "#dc3545" : "#6c757d") + ';color:white;">❌ Declined (' + declinedCount + ')</button>';
  html += '</div>';
  
  let found = false;
  for (let i = 0; i < results.length; i++) {
    let r = results[i];
    let rSchool = (r.institution || r.school || "").toLowerCase();
    if (rSchool !== schoolKey) continue;
    
    let state = r.approved ? "ratified" : (r.status === "Declined" ? "declined" : "pending");
    if (state !== activeTab) continue;
    
    found = true;
    let cardStyle = state === "declined" ?
      "border:1px solid #f5c2c7;background:#fff5f5;padding:12px;margin-bottom:12px;border-radius:8px;" :
      "border:1px solid #ddd;padding:12px;margin-bottom:12px;border-radius:8px;";
    
    html += '<div style="' + cardStyle + '">';
    html += '<p><b>Student:</b> ' + r.student + '</p>';
    html += '<p><b>Course:</b> ' + (r.course || "General") + '</p>';
    html += '<p><b>Score:</b> ' + r.score + '/' + r.total + ' (' + r.percentage + '% - Grade ' + r.grade + ')</p>';
    
    if (state === "pending") {
      html += '<button onclick="ratifyResult(' + i + ')" style="background:green;color:white;">✅ Ratify Result</button> ';
      html += '<button onclick="declineCbtResult(' + i + ')" style="background:#dc3545;color:white;">❌ Reject / Decline</button>';
    } else if (state === "declined") {
      html += '<p style="color:#dc3545;"><b>Reason:</b> ' + (r.declineReason || "Declined by Administrator Office") + '</p>';
      if (r.reviewedAt) {
        html += '<p><small><b>Reviewed:</b> ' + r.reviewedAt + '</small></p>';
      }
      html += '<button onclick="officeReopenResult(' + i + ')" style="background:#003366;color:white;">↩ Move Back to Pending</button>';
    }
    html += '</div>';
  }
  
  if (!found) {
    html += '<p>No ' + activeTab + ' CBT results for ' + staff.school + '.</p>';
  }
  
  html += '<button onclick="loadOfficeDashboard()">⬅ Close</button></div>';
  document.getElementById("officeContent").innerHTML = html;
}

function officeReopenResult(index) {
  let results = JSON.parse(localStorage.getItem("cbtResults")) || [];
  if (!results[index]) return;
  
  results[index].approved = false;
  results[index].ratified = false;
  results[index].status = "Pending";
  results[index].declineReason = "";
  localStorage.setItem("cbtResults", JSON.stringify(results));
  
  alert("↩ CBT result moved back to Pending.");
  officeApproveResults("declined");
}

function ratifyResult(index) {
  let results = JSON.parse(localStorage.getItem("cbtResults")) || [];
  if (!results[index]) return;
  results[index].approved = true;
  results[index].status = "Ratified";
  results[index].declineReason = "";
  localStorage.setItem("cbtResults", JSON.stringify(results));
  alert("✅ Result Officially Ratified!");
  officeApproveResults();
}

function declineCbtResult(index) {
  let reason = prompt("Enter reason for declining/rejecting this CBT result:");
  if (reason === null) return;
  
  let results = JSON.parse(localStorage.getItem("cbtResults")) || [];
  if (!results[index]) return;
  
  results[index].approved = false;
  results[index].ratified = false;
  results[index].status = "Declined";
  results[index].declineReason = reason.trim() || "Declined by Administrator Office";
  results[index].reviewedAt = new Date().toLocaleDateString();
  
  localStorage.setItem("cbtResults", JSON.stringify(results));
  alert("❌ CBT result marked as Declined.");
  officeApproveResults();
}

function officeMemos() {
  let staff = getLoggedInStaff();
  let memos = JSON.parse(localStorage.getItem("officeMemos")) || [];
  let html = '<div class="card"><h3>📨 Official Memos & Circulars</h3>';
  html += '<input id="memoTitle" placeholder="Memo Subject / Title"><br><br>';
  html += '<textarea id="memoBody" rows="4" placeholder="Write official directive or notice..."></textarea><br><br>';
  html += '<button onclick="sendOfficeMemo()">📤 Publish Memo</button><hr><br>';

  let schoolMemos = memos.filter(function(m) { return m.school === staff.school; });
  if (schoolMemos.length === 0) {
    html += '<p>No memos published yet.</p>';
  } else {
    for (let i = schoolMemos.length - 1; i >= 0; i--) {
      let m = schoolMemos[i];
      html += '<div style="border-left:4px solid #003366;background:#f8fafc;padding:10px;margin-bottom:10px;">';
      html += '<b>' + m.title + '</b><br><small>From: ' + m.office + ' | ' + m.date + '</small>';
      html += '<p style="margin-top:6px;">' + m.body + '</p></div>';
    }
  }
  html += '<button onclick="loadOfficeDashboard()">⬅ Close</button></div>';
  document.getElementById("officeContent").innerHTML = html;
}

function sendOfficeMemo() {
  let staff = getLoggedInStaff();
  let title = document.getElementById("memoTitle").value.trim();
  let body = document.getElementById("memoBody").value.trim();
  if (!title || !body) return alert("⚠ Please enter Memo Title and Message.");

  let memos = JSON.parse(localStorage.getItem("officeMemos")) || [];
  memos.push({
    school: staff.school,
    office: staff.office,
    sender: staff.fullName,
    title: title,
    body: body,
    date: new Date().toLocaleDateString()
  });
  localStorage.setItem("officeMemos", JSON.stringify(memos));
  alert("✅ Memo Published!");
  officeMemos();
}

function officeViewStudents() {
  let staff = getLoggedInStaff();
  let students = (JSON.parse(localStorage.getItem("studentAccounts")) || []).filter(function(s) {
    return (s.institution || s.school || "").toLowerCase() === (staff.school || "").toLowerCase();
  });
  let html = '<div class="card"><h3>👥 ' + staff.school + ' Students (' + students.length + ')</h3>';
  if (students.length === 0) {
    html += '<p>No registered students found for this school.</p>';
  } else {
    for (let i = 0; i < students.length; i++) {
      html += '<div style="border:1px solid #ddd;padding:10px;margin-bottom:10px;border-radius:8px;">';
      html += '<b>' + students[i].fullName + '</b> (' + (students[i].studentId || 'N/A') + ')<br>';
      html += '<small>' + (students[i].department || 'General') + ' • ' + (students[i].level || '100 Level') + '</small></div>';
    }
  }
  html += '<button onclick="loadOfficeDashboard()">⬅ Close</button></div>';
  document.getElementById("officeContent").innerHTML = html;
}
