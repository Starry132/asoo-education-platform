/* =========================================
   ADMIN MANAGER - PART 1 OF 3 (AUTH & STUDENTS)
========================================= */

function adminLogin() {
  const username = document.getElementById("adminUsername").value.trim();
  const password = document.getElementById("adminPassword").value;
  
  if (username === "" || password === "") {
    alert("Please enter your username and password.");
    return;
  }
  
  if (username === "Starry1" && password === "Starry@13246") {
    localStorage.removeItem("loggedInSchoolAdmin");
    localStorage.setItem("adminLoggedIn", "true");
    alert("Admin Login Successful");
    window.location.href = "admin-dashboard.html";
  } else {
    alert("Invalid Username or Password");
  }
}

function adminLogout() {
  localStorage.removeItem("loggedInSchoolAdmin");
  localStorage.removeItem("adminLoggedIn");
  alert("✅ Admin Logged Out Successfully.");
  window.location.href = "login.html";
}

function checkAdminLogin() {
  if (localStorage.getItem("adminLoggedIn") !== "true") {
    window.location.href = "admin.html";
  }
}

function syncStudentAccountsCloud(students, callback) {
  let stuJson = JSON.stringify(students);
  localStorage.setItem("studentAccounts", stuJson);
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("studentAccounts").set({
        data: stuJson,
        updatedAt: new Date().toISOString()
      }).then(function() { if (callback) callback(); })
      .catch(function() { if (callback) callback(); });
  } else {
    if (callback) callback();
  }
}

function viewStudents() {
  if (typeof isSuperAdmin === "function" && isSuperAdmin()) {
    document.getElementById("app").innerHTML =
      '<div class="card"><h2>🔒 Private School Data</h2>' +
      '<p>Individual student records belong privately to each school.</p>' +
      '<button onclick="location.reload()">⬅ Dashboard</button></div>';
    return;
  }
  
  let allStudents = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let students = typeof filterByActiveSchool === "function" ?
    filterByActiveSchool(allStudents, "studentAccounts") :
    allStudents;
  
  let html = '<div class="card">';
  html += '<h2>👥 Admitted Students (' + students.length + ' • Your School Only)</h2>';
  
  if (students.length === 0) {
    html += "<p>No admitted students in your school yet. Approve pending applicants in <b>Student Applications</b> to move them here.</p>";
  } else {
    for (let i = 0; i < students.length; i++) {
      let s = students[i];
      let realIndex = allStudents.indexOf(s);
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += "<h3>🎓 " + s.fullName + "</h3>";
      if (s.matricNumber || s.officialAdmissionNumber) {
        html += "<p><b>🆔 Matric / Admission No:</b> <span style='color:#003366;font-weight:bold;'>" + (s.matricNumber || s.officialAdmissionNumber) + "</span></p>";
      }
      if (s.studentId) html += "<p><b>Student ID:</b> " + s.studentId + "</p>";
      if (s.applicantId) html += "<p><b>Application ID:</b> " + s.applicantId + "</p>";
      html += "<p><b>Email:</b> " + s.email + "</p>";
      if (s.phone) html += "<p><b>Phone:</b> " + s.phone + "</p>";
      html += "<p><b>Institution:</b> " + (s.institution || s.school || "Not Set") + "</p>";
      html += "<p><b>Department:</b> " + (s.department || "General") + "</p>";
      html += "<p><b>Programme:</b> " + (s.programme || "General") + " • <b>Level:</b> " + (s.level || "100 Level") + "</p>";
      if (s.temporaryPassword) {
        html += "<p><b>Generated Password:</b> " + s.temporaryPassword + "</p>";
        html += '<button onclick="copyAsooCredentials(' +
          JSON.stringify((s.fullName || "Student") + " (" + (s.institution || s.school || "") + ")").replace(/"/g, "&quot;") + ',\'Student ID\',' +
          JSON.stringify(s.studentId || "").replace(/"/g, "&quot;") + ',' +
          JSON.stringify(s.email || "").replace(/"/g, "&quot;") + ',' +
          JSON.stringify(s.temporaryPassword).replace(/"/g, "&quot;") +
          ')" style="background:#003366;color:white;margin-right:6px;">📋 Copy Login</button>';
      }
      html += '<button onclick="editStudent(' + realIndex + ')">✏ Edit</button> ';
      html += '<button onclick="deleteStudent(' + realIndex + ')" style="background:red;color:white;">🗑 Delete</button>';
      html += "</div>";
    }
  }
  
  html += '<button onclick="location.reload()">⬅ Dashboard</button></div>';
  document.getElementById("app").innerHTML = html;
}

function deleteStudent(index) {
  if (!confirm("Delete this student account?")) return;
  let students = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  students.splice(index, 1);
  syncStudentAccountsCloud(students, function() {
    alert("✅ Student deleted successfully.");
    viewStudents();
  });
}

function editStudent(index) {
  let students = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let s = students[index];
  if (!s) return;
  
  let html = '<div class="card">';
  html += '<h2>✏ Edit Student Account</h2>';
  html += '<label>Full Name</label><br>';
  html += '<input type="text" id="editName" value="' + (s.fullName || "") + '"><br><br>';
  html += '<label>Email</label><br>';
  html += '<input type="email" id="editEmail" value="' + (s.email || "") + '"><br><br>';
  html += '<label>Phone Number</label><br>';
  html += '<input type="text" id="editPhone" value="' + (s.phone || "") + '"><br><br>';
  html += '<label>Institution</label><br>';
  html += '<input type="text" id="editInstitution" value="' + (s.institution || s.school || "") + '"><br><br>';
  html += '<label>Department</label><br>';
  html += '<input type="text" id="editDepartment" value="' + (s.department || "") + '"><br><br>';
  html += '<label>Programme</label><br>';
  html += '<input type="text" id="editProgramme" value="' + (s.programme || "") + '"><br><br>';
  html += '<label>Level</label><br>';
  html += '<input type="text" id="editLevel" value="' + (s.level || "100 Level") + '"><br><br>';
  html += '<label>Parent Name</label><br>';
  html += '<input type="text" id="editParentName" value="' + (s.parentName || "") + '"><br><br>';
  html += '<label>Parent Phone</label><br>';
  html += '<input type="text" id="editParentPhone" value="' + (s.parentPhone || "") + '"><br><br>';
  html += '<label>Parent Email</label><br>';
  html += '<input type="email" id="editParentEmail" value="' + (s.parentEmail || "") + '"><br><br>';
  html += '<label>New Password (Leave empty to keep current password)</label><br>';
  html += '<input type="password" id="editPassword"><br><br>';
  html += '<button onclick="saveStudentEdit(' + index + ')">💾 Save Changes</button> ';
  html += '<button onclick="viewStudents()">⬅ Cancel</button></div>';
  
  document.getElementById("app").innerHTML = html;
}

function saveStudentEdit(index) {
  let students = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  if (!students[index]) return;
  
  students[index].fullName = document.getElementById("editName").value.trim();
  students[index].email = document.getElementById("editEmail").value.trim();
  students[index].phone = document.getElementById("editPhone").value.trim();
  let instVal = document.getElementById("editInstitution").value.trim();
  students[index].institution = instVal;
  students[index].school = instVal;
  students[index].department = document.getElementById("editDepartment").value.trim();
  students[index].programme = document.getElementById("editProgramme").value.trim();
  students[index].level = document.getElementById("editLevel").value.trim();
  students[index].parentName = document.getElementById("editParentName").value.trim();
  students[index].parentPhone = document.getElementById("editParentPhone").value.trim();
  students[index].parentEmail = document.getElementById("editParentEmail").value.trim();
  
  let newPassword = document.getElementById("editPassword").value.trim();
  if (newPassword !== "") {
    students[index].password = newPassword;
  }
  
  syncStudentAccountsCloud(students, function() {
    alert("✅ Student account updated successfully.");
    viewStudents();
  });
}

/* =========================================
   ADMIN MANAGER - PART 2 OF 3 (APPLICATIONS & APPROVAL)
========================================= */

function reviewStudentApplications() {
  if (typeof isSuperAdmin === "function" && isSuperAdmin()) {
    document.getElementById("app").innerHTML =
      '<div class="card"><h2>🔒 Private School Data</h2>' +
      '<p>Student applications belong privately to each school. Only the approved School Administrator can view and approve their school\'s students.</p>' +
      '<button onclick="location.reload()">⬅ Dashboard</button></div>';
    return;
  }
  
  let allApplicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  let schoolApplicants = typeof filterByActiveSchool === "function" ?
    filterByActiveSchool(allApplicants, "applicantBank") :
    [];
  
  let applicants = schoolApplicants.filter(function(a) {
    return a.status !== "Approved";
  });
  
  let html = '<div class="card">';
  html += '<h2>📝 Pending Student Applications (' + applicants.length + ')</h2>';
  html += '<p style="color:#666;">Once approved, applicants move automatically into <b>👥 Students</b>.</p><hr>';
  
  if (applicants.length === 0) {
    html += '<p>No pending applications waiting for review. Check <b>👥 Students</b> to view admitted students.</p>';
  } else {
    for (let i = 0; i < applicants.length; i++) {
      let app = applicants[i];
      let realIndex = allApplicants.indexOf(app);
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<h3>👤 ' + (app.fullName || "Applicant") + '</h3>';
      html += '<p><b>Application ID:</b> ' + (app.applicantId || "N/A") + '</p>';
      html += '<p><b>Email:</b> ' + (app.email || "N/A") + '</p>';
      html += '<p><b>Phone:</b> ' + (app.phone || "N/A") + '</p>';
      if (app.gender) html += '<p><b>Gender:</b> ' + app.gender + '</p>';
      if (app.dob || app.dateOfBirth) html += '<p><b>Date of Birth:</b> ' + (app.dob || app.dateOfBirth) + '</p>';
      if (app.address) html += '<p><b>Address:</b> ' + app.address + '</p>';
      html += '<p><b>Department:</b> ' + (app.department || 'N/A') + '</p>';
      html += '<p><b>Programme:</b> ' + (app.programme || 'N/A') + '</p>';
      html += '<p><b>Level / Class:</b> ' + (app.level || '100 Level') + '</p>';
      if (app.appliedAt || app.createdAt || app.date) {
        html += '<p><b>Submitted On:</b> ' + (app.appliedAt || app.createdAt || app.date) + '</p>';
      }
      
      if (Array.isArray(app.documents) && app.documents.length > 0) {
        html += '<div style="background:#f8f9fa;padding:10px;border-radius:8px;margin:8px 0;"><b>📂 Uploaded Documents:</b><ul style="margin:6px 0 0 18px;">';
        app.documents.forEach(function(docItem) {
          let docTitle = docItem.name || docItem.title || "Document";
          let fileLabel = docItem.fileName || docItem.file || "Attached";
          if (docItem.dataUrl && docItem.dataUrl.indexOf("data:") === 0) {
            html += '<li><b>' + docTitle + ':</b> <a href="' + docItem.dataUrl + '" target="_blank" download="' + fileLabel + '">📎 View / Download (' + fileLabel + ')</a></li>';
          } else {
            html += '<li><b>' + docTitle + ':</b> ' + fileLabel + '</li>';
          }
        });
        html += '</ul></div>';
      }
      
      html += '<p><b>Status:</b> <b>' + app.status + '</b></p>';
      
      if (app.status === "Pending") {
        html += '<button onclick="approveApplicant(' + realIndex + ')" style="background:green;color:white;">✅ Approve & Move to Students</button> ';
        html += '<button onclick="rejectApplicant(' + realIndex + ')" style="background:red;color:white;">❌ Reject</button>';
      }
      html += '</div>';
    }
  }
  
  html += '<button onclick="viewStudents()" style="background:#003366;color:white;">👥 View Admitted Students</button> ';
  html += '<button onclick="location.reload()">⬅ Dashboard</button></div>';
  document.getElementById("app").innerHTML = html;
}

function approveApplicant(index) {
  let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  let students = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let app = applicants[index];
  if (!app) return;
  
  let schoolName = (app.school || app.institution || "ASOO Education Platform").trim();
  if (typeof schoolHasRoomForAnotherStudent === "function" && !schoolHasRoomForAnotherStudent(schoolName)) {
    return;
  }
  
  let studentId = app.studentId || ("STU" + Math.floor(100000 + Math.random() * 900000));
  let chosenPass = app.password || app.temporaryPassword || ("ASOO" + Math.floor(1000 + Math.random() * 9000));
  let emailLower = (app.email || "").trim().toLowerCase();
  
  app.status = "Approved";
  app.studentId = studentId;
  app.approvedAt = new Date().toLocaleDateString();
  if (!app.password) {
    app.temporaryPassword = chosenPass;
    app.mustChangePassword = true;
  }
  applicants[index] = app;
  
  let passportUrl = app.photo || app.passport || "";
  if (!passportUrl && Array.isArray(app.documents)) {
    let picDoc = app.documents.find(function(d) {
      return d && d.dataUrl && /passport|photo|image|pic/i.test(d.name || "");
    }) || app.documents.find(function(d) { return d && d.dataUrl; });
    if (picDoc) passportUrl = picDoc.dataUrl;
  }
  
  let existingIndex = students.findIndex(function(s) {
    return s && (s.email || "").trim().toLowerCase() === emailLower;
  });
  
  let studentRecord = {
    id: Date.now(),
    applicantId: app.applicantId || "",
    fullName: app.fullName || "",
    email: emailLower,
    phone: app.phone || "",
    gender: app.gender || "",
    dob: app.dob || "",
    address: app.address || "",
    institution: schoolName,
    school: schoolName,
    department: app.department || "General",
    programme: app.programme || "General",
    level: app.level || "100 Level",
    photo: passportUrl,
    passport: passportUrl,
    parentName: app.parentName || app.guardianName || "",
    parentPhone: app.parentPhone || app.guardianPhone || "",
    parentEmail: app.parentEmail || "",
    studentId: studentId,
    password: chosenPass,
    temporaryPassword: app.password ? "" : chosenPass,
    mustChangePassword: !app.password,
    role: "Student",
    status: "Active"
  };
  
  if (existingIndex !== -1) {
    students[existingIndex] = Object.assign({}, students[existingIndex], studentRecord);
  } else {
    students.push(studentRecord);
  }
  
  // Trim heavy base64 images from approved applicants so Firestore 1MB limit never blocks the save
  applicants.forEach(function(item) {
    if (item && item.status === "Approved" && Array.isArray(item.documents)) {
      item.documents.forEach(function(d) { if (d) d.dataUrl = ""; });
    }
  });
  
  let appJson = JSON.stringify(applicants);
  let stuJson = JSON.stringify(students);
  localStorage.setItem("applicantBank", appJson);
  localStorage.setItem("studentAccounts", stuJson);
  
  function finishApprove() {
    alert(
      "✅ Student Approved & Saved to Cloud!\n\n" +
      "Student ID: " + studentId + "\n" +
      "Generated Password: " + chosenPass
    );
    viewStudents();
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    Promise.all([
      asooDb.collection("asoo_platform_data").doc("applicantBank").set({
        data: appJson,
        updatedAt: new Date().toISOString()
      }),
      asooDb.collection("asoo_platform_data").doc("studentAccounts").set({
        data: stuJson,
        updatedAt: new Date().toISOString()
      })
    ]).then(finishApprove).catch(function() {
      finishApprove();
    });
  } else {
    finishApprove();
  }
}

function rejectApplicant(index) {
  if (typeof isSuperAdmin === "function" && isSuperAdmin()) {
    alert("🔒 Only the student's School Administrator can reject this application.");
    return;
  }
  
  let reason = prompt("Enter reason for rejection:");
  if (reason === null) return;
  
  let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  if (!applicants[index]) return;
  applicants[index].status = "Rejected";
  applicants[index].rejectionReason = reason;
  
  let appJson = JSON.stringify(applicants);
  localStorage.setItem("applicantBank", appJson);
  
  function doneReject() {
    alert("❌ Application Rejected.");
    reviewStudentApplications();
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("applicantBank").set({
      data: appJson,
      updatedAt: new Date().toISOString()
    }).then(doneReject).catch(function() { doneReject(); });
  } else {
    doneReject();
  }
}

/* =========================================
   ADMIN MANAGER - PART 3 OF 3 (CBT RESULTS & RATIFICATION)
========================================= */

function syncCbtResultsToCloud(list, callback) {
  var jsonStr = JSON.stringify(list);
  localStorage.setItem("cbtResults", jsonStr);
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("cbtResults").set({
        data: jsonStr,
        updatedAt: new Date().toISOString()
      }).then(function() { if (callback) callback(); })
      .catch(function() { if (callback) callback(); });
  } else {
    if (callback) callback();
  }
}

function approveCbtResultItem(index) {
  var all = JSON.parse(localStorage.getItem("cbtResults")) || [];
  if (!all[index]) return;
  all[index].approved = true;
  all[index].status = "Approved";
  all[index].declineReason = "";
  all[index].ratifiedAt = new Date().toLocaleDateString();
  
  syncCbtResultsToCloud(all, function() {
    alert("✅ Result ratified & published to the student's Official Result Sheet!");
    viewAllResults();
  });
}

function declineCbtResultItem(index) {
  var all = JSON.parse(localStorage.getItem("cbtResults")) || [];
  if (!all[index]) return;
  var reason = prompt("Enter reason for declining/rejecting this result (e.g. Exam Malpractice / Invalid Script):");
  if (!reason) return;
  
  all[index].approved = false;
  all[index].status = "Declined";
  all[index].declineReason = reason.trim();
  
  syncCbtResultsToCloud(all, function() {
    alert("❌ Result declined and student notified.");
    viewAllResults();
  });
}

function lookupOfficialNoForAdminResult(res) {
  if (res && res.matricNumber) return res.matricNumber;
  var pools = []
    .concat(JSON.parse(localStorage.getItem("studentAccounts")) || [])
    .concat(JSON.parse(localStorage.getItem("studentBank")) || [])
    .concat(JSON.parse(localStorage.getItem("applicantBank")) || []);
  
  var emailLow = res ? (res.studentEmail || "").trim().toLowerCase() : "";
  var nameLow = res ? (res.student || "").trim().toLowerCase() : "";
  
  var found = pools.find(function(s) {
    if (!s || typeof s !== "object") return false;
    return (emailLow && (s.email || "").trim().toLowerCase() === emailLow) ||
      (nameLow && (s.fullName || "").trim().toLowerCase() === nameLow);
  });
  return found ? (found.matricNumber || found.officialAdmissionNumber || found.studentId || "Pending") : "Pending";
}

function viewAllResults() {
  let allResults = JSON.parse(localStorage.getItem("cbtResults")) || [];
  let results = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allResults, "cbtResults") : allResults;
  
  let html = '<div class="card">';
  html += '<h2>📊 CBT Results</h2>';
  html += '<input type="text" id="resultSearch" placeholder="🔍 Search by student, matric no, course..." onkeyup="searchResults()" style="width:100%;padding:12px;margin-bottom:20px;">';
  html += '<div id="resultList">';
  
  if (results.length === 0) {
    html += "<p>No examination results available.</p>";
  } else {
    for (let i = 0; i < results.length; i++) {
      let realIndex = allResults.indexOf(results[i]);
      let schoolName = results[i].institution || results[i].school || "ASOO Education Platform";
      let numLabel = typeof getOfficialNumberLabel === "function" ? getOfficialNumberLabel(schoolName) : "Matric / Admission No";
      let officialNo = lookupOfficialNoForAdminResult(results[i]);
      let statusText = results[i].approved ?
        "✅ Ratified" :
        (results[i].status === "Declined" ? "❌ Declined" : "🟡 Pending");
      
      html += '<div class="result-card" style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += "<p><b>Student:</b> " + results[i].student + "</p>";
      html += "<p><b>🆔 " + numLabel + ":</b> <span style='color:#003366;font-weight:bold;'>" + officialNo + "</span></p>";
      html += "<p><b>Institution:</b> " + schoolName + "</p>";
      html += "<p><b>Department:</b> " + (results[i].department || "General") + "</p>";
      html += "<p><b>Level:</b> " + (results[i].level || "100 Level") + "</p>";
      html += "<p><b>Course:</b> " + (results[i].course || "General CBT") + "</p>";
      html += "<p><b>Score:</b> " + results[i].score + "/" + results[i].total + " (" + results[i].percentage + "% • Grade " + results[i].grade + ")</p>";
      html += "<p><b>Status:</b> " + statusText + "</p>";
      html += "<p><b>Date:</b> " + results[i].date + "</p>";
      html += '<button onclick="approveCbtResultItem(' + realIndex + ')" style="background:#28a745;color:white;margin-right:6px;">✅ Approve / Ratify</button>';
      html += '<button onclick="declineCbtResultItem(' + realIndex + ')" style="background:#fd7e14;color:white;margin-right:6px;">❌ Decline</button>';
      html += '<button onclick="deleteResult(' + realIndex + ')" style="background:red;color:white;">🗑 Delete Result</button>';
      html += "</div>";
    }
  }
  
  html += '</div><button onclick="location.reload()">⬅ Dashboard</button></div>';
  document.getElementById("app").innerHTML = html;
}

function searchResults() {
  let keyword = document.getElementById("resultSearch").value.toLowerCase();
  let cards = document.getElementsByClassName("result-card");
  for (let i = 0; i < cards.length; i++) {
    let text = cards[i].innerText.toLowerCase();
    cards[i].style.display = text.includes(keyword) ? "block" : "none";
  }
}

function deleteResult(index) {
  if (!confirm("Delete this result permanently?")) return;
  let results = JSON.parse(localStorage.getItem("cbtResults")) || [];
  results.splice(index, 1);
  syncCbtResultsToCloud(results, function() {
    alert("✅ Result deleted successfully.");
    if (typeof loadDashboardStats === "function") loadDashboardStats();
    viewAllResults();
  });
}

/* =========================================
   FAILSAFE CLOUD COMPACT & STUDENT DROPDOWN SYNC
========================================= */

function buildSafeStudentAccountsJson(students) {
  var cleanList = students.map(function(s) {
    if (!s || typeof s !== "object") return s;
    var copy = Object.assign({}, s);
    // Keep lightweight passport photo, strip bulky document arrays from studentAccounts so Firestore never exceeds 1MB
    delete copy.documents;
    return copy;
  });
  return JSON.stringify(cleanList);
}

// Override approveApplicant so it always strips bulky documents from studentAccounts & alerts if Firestore errors
window.approveApplicant = function(index) {
  let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  let students = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let app = applicants[index];
  if (!app) return;
  
  let schoolName = (app.school || app.institution || "ASOO Education Platform").trim();
  if (typeof schoolHasRoomForAnotherStudent === "function" && !schoolHasRoomForAnotherStudent(schoolName)) {
    return;
  }
  
  let studentId = app.studentId || ("STU" + Math.floor(100000 + Math.random() * 900000));
  let chosenPass = app.password || app.temporaryPassword || ("ASOO" + Math.floor(1000 + Math.random() * 9000));
  let emailLower = (app.email || "").trim().toLowerCase();
  
  app.status = "Approved";
  app.studentId = studentId;
  app.approvedAt = new Date().toLocaleDateString();
  if (!app.password) {
    app.temporaryPassword = chosenPass;
    app.mustChangePassword = true;
  }
  applicants[index] = app;
  
  let passportUrl = app.photo || app.passport || "";
  if (!passportUrl && Array.isArray(app.documents)) {
    let picDoc = app.documents.find(function(d) {
      return d && d.dataUrl && /passport|photo|image|pic/i.test(d.name || "");
    }) || app.documents.find(function(d) { return d && d.dataUrl; });
    if (picDoc) passportUrl = picDoc.dataUrl;
  }
  
  let existingIndex = students.findIndex(function(s) {
    return s && (s.email || "").trim().toLowerCase() === emailLower;
  });
  
  let studentRecord = {
    id: Date.now(),
    applicantId: app.applicantId || "",
    fullName: app.fullName || "",
    email: emailLower,
    phone: app.phone || "",
    gender: app.gender || "",
    dob: app.dob || "",
    address: app.address || "",
    institution: schoolName,
    school: schoolName,
    department: app.department || "General",
    programme: app.programme || "General",
    level: app.level || "100 Level",
    photo: passportUrl,
    passport: passportUrl,
    parentName: app.parentName || app.guardianName || "",
    parentPhone: app.parentPhone || app.guardianPhone || "",
    parentEmail: app.parentEmail || "",
    studentId: studentId,
    password: chosenPass,
    temporaryPassword: app.password ? "" : chosenPass,
    mustChangePassword: !app.password,
    role: "Student",
    status: "Active"
  };
  
  if (existingIndex !== -1) {
    students[existingIndex] = Object.assign({}, students[existingIndex], studentRecord);
  } else {
    students.push(studentRecord);
  }
  
  // Strip heavy base64 images from applicantBank so Firestore 1MB limit never blocks the save
  applicants.forEach(function(item) {
    if (item && Array.isArray(item.documents)) {
      item.documents.forEach(function(d) { if (d) d.dataUrl = ""; });
    }
  });
  
  let appJson = JSON.stringify(applicants);
  let stuJson = buildSafeStudentAccountsJson(students);
  localStorage.setItem("applicantBank", appJson);
  localStorage.setItem("studentAccounts", stuJson);
  
  function finishApprove() {
    alert(
      "✅ Student Approved & Saved!\n\n" +
      "Name: " + app.fullName + "\n" +
      "Student ID: " + studentId + "\n" +
      "Generated Password: " + chosenPass
    );
    viewStudents();
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    Promise.all([
      asooDb.collection("asoo_platform_data").doc("applicantBank").set({
        data: appJson,
        updatedAt: new Date().toISOString()
      }),
      asooDb.collection("asoo_platform_data").doc("studentAccounts").set({
        data: stuJson,
        updatedAt: new Date().toISOString()
      })
    ]).then(finishApprove).catch(function(err) {
      alert("⚠ Saved locally, cloud sync notice: " + (err && err.message ? err.message : "check connection"));
      finishApprove();
    });
  } else {
    finishApprove();
  }
};

// Also clean deleted students from studentBank & applicantBank so deleted names never linger in School Fees dropdown
window.deleteStudent = function(index) {
  if (!confirm("Delete this student account?")) return;
  let students = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let target = students[index];
  students.splice(index, 1);
  
  if (target) {
    let emailLow = (target.email || "").trim().toLowerCase();
    let stuId = (target.studentId || "").trim().toUpperCase();
    
    let sBank = (JSON.parse(localStorage.getItem("studentBank")) || []).filter(function(s) {
      return s && (s.email || "").trim().toLowerCase() !== emailLow && (s.studentId || "").trim().toUpperCase() !== stuId;
    });
    localStorage.setItem("studentBank", JSON.stringify(sBank));
    
    let applicants = (JSON.parse(localStorage.getItem("applicantBank")) || []).filter(function(a) {
      return a && (a.email || "").trim().toLowerCase() !== emailLow && (a.studentId || "").trim().toUpperCase() !== stuId;
    });
    localStorage.setItem("applicantBank", JSON.stringify(applicants));
  }
  
  let stuJson = buildSafeStudentAccountsJson(students);
  let appJson = localStorage.getItem("applicantBank") || "[]";
  localStorage.setItem("studentAccounts", stuJson);
  
  if (typeof asooDb !== "undefined" && asooDb) {
    Promise.all([
      asooDb.collection("asoo_platform_data").doc("studentAccounts").set({ data: stuJson, updatedAt: new Date().toISOString() }),
      asooDb.collection("asoo_platform_data").doc("applicantBank").set({ data: appJson, updatedAt: new Date().toISOString() })
    ]).then(function() {
      alert("✅ Student deleted from Students & Fee Dropdown.");
      viewStudents();
    }).catch(function() { viewStudents(); });
  } else {
    alert("✅ Student deleted.");
    viewStudents();
  }
};
