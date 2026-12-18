/* =========================================
   ADMIN MANAGER
   Version 1.0
========================================= */

/* =========================================
   ADMIN LOGIN
========================================= */

function adminLogin() {
  
  const username =
    document.getElementById("adminUsername").value.trim();
  
  const password =
    document.getElementById("adminPassword").value;
  
  if (username === "" || password === "") {
    
    alert("Please enter your username and password.");
    
    return;
    
  }
  
  if (
    username === "Starry1" &&
    password === "Starry@13246"
  ) {
    
    localStorage.setItem("adminLoggedIn", "true");
    
    alert("Admin Login Successful");
    
    window.location.href = "admin-dashboard.html";
    
  } else {
    
    alert("Invalid Username or Password");
    
  }
  
}

/* =========================================
   ADMIN LOGOUT
========================================= */

function adminLogout() {
  
  localStorage.removeItem("adminLoggedIn");
  
  alert("✅ Admin Logged Out Successfully.");
  
  window.location.href = "login.html";
  
}
/* =========================================
   CHECK ADMIN LOGIN
========================================= */

function checkAdminLogin() {
  
  if (
    localStorage.getItem("adminLoggedIn") !== "true"
  ) {
    
    window.location.href = "admin.html";
    
  }
  
}

/* =========================================
   STUDENT MANAGEMENT
========================================= */

function viewStudents() {
  
  let students =
    JSON.parse(localStorage.getItem("studentAccounts")) || [];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>👥 Registered Students</h2>';
  
  if (students.length === 0) {
    
    html += "<p>No students registered yet.</p>";
    
  } else {
    
    for (let i = 0; i < students.length; i++) {
      
      html +=
        '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      
      html +=
        "<p><b>Name:</b> " +
        students[i].fullName +
        "</p>";
      
      html +=
        "<p><b>Email:</b> " +
        students[i].email +
        "</p>";
      
      html +=
        "<p><b>Institution:</b> " +
        students[i].institution +
        "</p>";
      
      html +=
        "<p><b>Department:</b> " +
        students[i].department +
        "</p>";
      
      html +=
        "<p><b>Level:</b> " +
        students[i].level +
        "</p>";
      
      html +=
        '<button onclick="editStudent(' +
        i +
        ')">✏ Edit</button> ';
      
      html +=
        '<button onclick="deleteStudent(' +
        i +
        ')" style="background:red;color:white;">🗑 Delete</button>';
      
      html += "</div>";
      
    }
    
  }
  
  html +=
    '<button onclick="location.reload()">⬅ Dashboard</button>';
  
  html += "</div>";
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   DELETE STUDENT
========================================= */

function deleteStudent(index) {
  
  if (!confirm("Delete this student account?")) {
    
    return;
    
  }
  
  let students =
    JSON.parse(localStorage.getItem("studentAccounts")) || [];
  
  students.splice(index, 1);
  
  localStorage.setItem(
    "studentAccounts",
    JSON.stringify(students)
  );
  
  alert("Student deleted successfully.");
  
  viewStudents();
  
}

/* =========================================
   EDIT STUDENT
========================================= */

function editStudent(index) {
  
  let students =
    JSON.parse(localStorage.getItem("studentAccounts")) || [];
  
  let s = students[index];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Student Account</h2>';
  
  html += '<label>Full Name</label><br>';
  html += '<input type="text" id="editName" value="' + s.fullName + '"><br><br>';
  
  html += '<label>Email</label><br>';
  html += '<input type="email" id="editEmail" value="' + s.email + '"><br><br>';
  
  html += '<label>Phone Number</label><br>';
  html += '<input type="text" id="editPhone" value="' + s.phone + '"><br><br>';
  
  html += '<label>Institution</label><br>';
  html += '<input type="text" id="editInstitution" value="' + s.institution + '"><br><br>';
  
  html += '<label>Department</label><br>';
  html += '<input type="text" id="editDepartment" value="' + s.department + '"><br><br>';
  
  html += '<label>Level</label><br>';
  html += '<input type="text" id="editLevel" value="' + s.level + '"><br><br>';
  
  html += '<label>Parent Name</label><br>';
  html += '<input type="text" id="editParentName" value="' + s.parentName + '"><br><br>';
  
  html += '<label>Parent Phone</label><br>';
  html += '<input type="text" id="editParentPhone" value="' + s.parentPhone + '"><br><br>';
  
  html += '<label>Parent Email</label><br>';
  html += '<input type="email" id="editParentEmail" value="' + s.parentEmail + '"><br><br>';
  
  html += '<label>New Password (Leave empty to keep current password)</label><br>';
  html += '<input type="password" id="editPassword"><br><br>';
  
  html += '<button onclick="saveStudentEdit(' + index + ')">💾 Save Changes</button> ';
  
  html += '<button onclick="viewStudents()">⬅ Cancel</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   SAVE STUDENT EDIT
========================================= */

function saveStudentEdit(index) {
  
  let students =
    JSON.parse(localStorage.getItem("studentAccounts")) || [];
  
  students[index].fullName =
    document.getElementById("editName").value.trim();
  
  students[index].email =
    document.getElementById("editEmail").value.trim();
  
  students[index].phone =
    document.getElementById("editPhone").value.trim();
  
  students[index].institution =
    document.getElementById("editInstitution").value.trim();
  
  students[index].department =
    document.getElementById("editDepartment").value.trim();
  
  students[index].level =
    document.getElementById("editLevel").value.trim();
  
  students[index].parentName =
    document.getElementById("editParentName").value.trim();
  
  students[index].parentPhone =
    document.getElementById("editParentPhone").value.trim();
  
  students[index].parentEmail =
    document.getElementById("editParentEmail").value.trim();
  
  let newPassword =
    document.getElementById("editPassword").value.trim();
  
  if (newPassword !== "") {
    
    students[index].password = newPassword;
    
  }
  
  localStorage.setItem(
    "studentAccounts",
    JSON.stringify(students)
  );
  
  alert("✅ Student account updated successfully.");
  
  viewStudents();
  
}

/* =========================================
   RESULTS MANAGEMENT
========================================= */

function viewAllResults() {
  
  let results =
    JSON.parse(localStorage.getItem("cbtResults")) || [];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📊 CBT Results</h2>';
  
  html +=
    '<input type="text" id="resultSearch" ' +
    'placeholder="🔍 Search by student, course, institution..." ' +
    'onkeyup="searchResults()" ' +
    'style="width:100%;padding:12px;margin-bottom:20px;">';
  
  html += '<div id="resultList">';
  
  if (results.length === 0) {
    
    html += "<p>No examination results available.</p>";
    
  } else {
    
    for (let i = 0; i < results.length; i++) {
      
      html +=
        '<div class="result-card" style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      
      html +=
        "<p><b>Student:</b> " +
        results[i].student +
        "</p>";
      
            html += "<p><b>Institution:</b> " + (results[i].institution || "ASOO Education Platform") + "</p>";
      html += "<p><b>Department:</b> " + (results[i].department || "General") + "</p>";
      html += "<p><b>Level:</b> " + (results[i].level || "100 Level") + "</p>";
      html += "<p><b>Course:</b> " + (results[i].course || "General CBT") + "</p>";

      
      html +=
        "<p><b>Score:</b> " +
        results[i].score +
        "/" +
        results[i].total +
        "</p>";
      
      html +=
        "<p><b>Percentage:</b> " +
        results[i].percentage +
        "%</p>";
      
      html +=
        "<p><b>Grade:</b> " +
        results[i].grade +
        "</p>";
      
      html +=
        "<p><b>Date:</b> " +
        results[i].date +
        "</p>";
      
      html +=
        '<button onclick="deleteResult(' +
        i +
        ')" style="background:red;color:white;">🗑 Delete Result</button>';
      
      html += "</div>";
      
    }
    
  }
  
  html += "</div>";
  
  html +=
    '<button onclick="location.reload()">⬅ Dashboard</button>';
  
  html += "</div>";
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   SEARCH RESULTS
========================================= */

function searchResults() {
  
  let keyword =
    document.getElementById("resultSearch")
    .value
    .toLowerCase();
  
  let cards =
    document.getElementsByClassName("result-card");
  
  for (let i = 0; i < cards.length; i++) {
    
    let text =
      cards[i].innerText.toLowerCase();
    
    cards[i].style.display =
      text.includes(keyword) ?
      "block" :
      "none";
    
  }
  
}

/* =========================================
   DELETE RESULT
========================================= */

function deleteResult(index) {
  
  if (!confirm("Delete this result permanently?")) {
    
    return;
    
  }
  
  let results =
    JSON.parse(localStorage.getItem("cbtResults")) || [];
  
  results.splice(index, 1);
  
  localStorage.setItem(
    "cbtResults",
    JSON.stringify(results)
  );
  
  alert("✅ Result deleted successfully.");
  
  loadDashboardStats();
  
  viewAllResults();
  
}

/* =========================================
   APPROVE STUDENT APPLICATIONS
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
  let applicants = typeof filterByActiveSchool === "function" ?
    filterByActiveSchool(allApplicants, "applicantBank") :
    [];
  
  let html = '<div class="card">';
  html += '<h2>📝 Student Applications (Your School Only)</h2>';
  
  if (applicants.length === 0) {
    html += '<p>No student applications submitted for your school yet.</p>';
  } else {
    for (let i = 0; i < applicants.length; i++) {
      let app = applicants[i];
      let realIndex = allApplicants.indexOf(app);
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<p><b>Name:</b> ' + app.fullName + '</p>';
      html += '<p><b>Application ID:</b> ' + app.applicantId + '</p>';
      html += '<p><b>Department:</b> ' + (app.department || 'N/A') + '</p>';
      html += '<p><b>Programme:</b> ' + (app.programme || 'N/A') + '</p>';
      html += '<p><b>Status:</b> <b>' + app.status + '</b></p>';
      
      if (app.status === "Approved") {
        html += '<p><b>Student ID:</b> ' + (app.studentId || 'N/A') + '</p>';
        if (app.temporaryPassword) {
          html += '<p><b>Generated Password:</b> ' + app.temporaryPassword + '</p>';
          html += '<button onclick="copyAsooCredentials(' +
            JSON.stringify(app.fullName + " (" + (app.school || "") + ")").replace(/"/g, "&quot;") + ',\'Student ID\',' +
            JSON.stringify(app.studentId || "").replace(/"/g, "&quot;") + ',' +
            JSON.stringify(app.email || "").replace(/"/g, "&quot;") + ',' +
            JSON.stringify(app.temporaryPassword).replace(/"/g, "&quot;") +
            ')" style="background:#003366;color:white;">📋 Copy Login Details</button>';
        } else {
          html += '<p><small style="color:#555;">Student already changed their temporary password.</small></p>';
        }
      }
      
      if (app.status === "Pending") {
        html += '<button onclick="approveApplicant(' + realIndex + ')" style="background:green;color:white;">✅ Approve</button> ';
        html += '<button onclick="rejectApplicant(' + realIndex + ')" style="background:red;color:white;">❌ Reject</button>';
      }
      html += '</div>';
    }
  }
  
  html += '<button onclick="location.reload()">⬅ Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function approveApplicant(index) {
  if (typeof isSuperAdmin === "function" && isSuperAdmin()) {
    alert("🔒 Only the student's School Administrator can approve this application.");
    return;
  }
  
  let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  let students = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let app = applicants[index];
  if (!app) return;
  
  let activeSchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if ((app.school || "").trim().toLowerCase() !== activeSchool.toLowerCase()) {
    alert("🔒 You can only approve applicants for your own school.");
    return;
  }
  
  let studentId = "STU" + Math.floor(100000 + Math.random() * 900000);
  let generatedPass = "ASOO" + Math.floor(1000 + Math.random() * 9000);
  let emailLower = (app.email || "").trim().toLowerCase();
  
  delete app.password;
  app.status = "Approved";
  app.studentId = studentId;
  app.temporaryPassword = generatedPass;
  
  students = students.filter(function(s) {
    return (s.email || "").trim().toLowerCase() !== emailLower;
  });
  
  students.push({
    id: Date.now(),
    applicantId: app.applicantId,
    fullName: app.fullName,
    email: emailLower,
    phone: app.phone || "",
    institution: app.school,
    school: app.school,
    department: app.department || "",
    level: "100 Level",
    studentId: studentId,
    password: generatedPass,
    mustChangePassword: true,
    role: "Student",
    status: "Active"
  });
  
  localStorage.setItem("applicantBank", JSON.stringify(applicants));
  localStorage.setItem("studentAccounts", JSON.stringify(students));
  
  alert("✅ Student Approved!\n\nStudent ID: " + studentId + "\nGenerated Password: " + generatedPass);
  reviewStudentApplications();
}

function rejectApplicant(index) {
  if (typeof isSuperAdmin === "function" && isSuperAdmin()) {
    alert("🔒 Only the student's School Administrator can reject this application.");
    return;
  }
  
  let reason = prompt("Enter reason for rejection:");
  if (reason === null) return;
  
  let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  applicants[index].status = "Rejected";
  applicants[index].rejectionReason = reason;
  
  localStorage.setItem("applicantBank", JSON.stringify(applicants));
  alert("❌ Application Rejected.");
  reviewStudentApplications();
}
/* =========================================
   ADMIN MANAGER - PART 2
========================================= */

function viewAllResults() {
  let allResults = JSON.parse(localStorage.getItem("cbtResults")) || [];
  let results = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allResults) : allResults;

  let html = '<div class="card">';
  html += '<h2>📊 CBT Results</h2>';
  html += '<input type="text" id="resultSearch" placeholder="🔍 Search by student, course, institution..." onkeyup="searchResults()" style="width:100%;padding:12px;margin-bottom:20px;">';
  html += '<div id="resultList">';

  if (results.length === 0) {
    html += "<p>No examination results available.</p>";
  } else {
    for (let i = 0; i < results.length; i++) {
      let realIndex = allResults.indexOf(results[i]);
      html += '<div class="result-card" style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += "<p><b>Student:</b> " + results[i].student + "</p>";
      html += "<p><b>Institution:</b> " + (results[i].institution || "ASOO Education Platform") + "</p>";
      html += "<p><b>Department:</b> " + (results[i].department || "General") + "</p>";
      html += "<p><b>Level:</b> " + (results[i].level || "100 Level") + "</p>";
      html += "<p><b>Course:</b> " + (results[i].course || "General CBT") + "</p>";
      html += "<p><b>Score:</b> " + results[i].score + "/" + results[i].total + "</p>";
      html += "<p><b>Percentage:</b> " + results[i].percentage + "%</p>";
      html += "<p><b>Grade:</b> " + results[i].grade + "</p>";
      html += "<p><b>Date:</b> " + results[i].date + "</p>";
      html += '<button onclick="deleteResult(' + realIndex + ')" style="background:red;color:white;">🗑 Delete Result</button>';
      html += "</div>";
    }
  }

  html += "</div>";
  html += '<button onclick="location.reload()">⬅ Dashboard</button>';
  html += "</div>";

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
  localStorage.setItem("cbtResults", JSON.stringify(results));

  alert("✅ Result deleted successfully.");
  loadDashboardStats();
  viewAllResults();
}

function reviewStudentApplications() {
  if (typeof isSuperAdmin === "function" && isSuperAdmin()) {
    document.getElementById("app").innerHTML =
      '<div class="card"><h2>🔒 Private School Data</h2>' +
      '<p>Student applications belong privately to each school. Only the approved School Administrator can view and approve their school\'s students.</p>' +
      '<button onclick="location.reload()">⬅ Dashboard</button></div>';
    return;
  }
  
  let allApplicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  let applicants = typeof filterByActiveSchool === "function" ?
    filterByActiveSchool(allApplicants, "applicantBank") :
    [];
  
  let html = '<div class="card">';
  html += '<h2>📝 Student Applications (Your School Only)</h2>';
  
  if (applicants.length === 0) {
    html += '<p>No student applications submitted for your school yet.</p>';
  } else {
    for (let i = 0; i < applicants.length; i++) {
      let app = applicants[i];
      let realIndex = allApplicants.indexOf(app);
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<p><b>Name:</b> ' + app.fullName + '</p>';
      html += '<p><b>Application ID:</b> ' + app.applicantId + '</p>';
      html += '<p><b>Department:</b> ' + (app.department || 'N/A') + '</p>';
      html += '<p><b>Programme:</b> ' + (app.programme || 'N/A') + '</p>';
      html += '<p><b>Status:</b> <b>' + app.status + '</b></p>';
      
      if (app.status === "Approved") {
        html += '<p><b>Student ID:</b> ' + (app.studentId || 'N/A') + '</p>';
        if (app.temporaryPassword) {
          html += '<p><b>Generated Password:</b> ' + app.temporaryPassword + '</p>';
        } else {
          html += '<p><small style="color:#555;">Student already changed their temporary password.</small></p>';
        }
      }
      
      if (app.status === "Pending") {
        html += '<button onclick="approveApplicant(' + realIndex + ')" style="background:green;color:white;">✅ Approve</button> ';
        html += '<button onclick="rejectApplicant(' + realIndex + ')" style="background:red;color:white;">❌ Reject</button>';
      }
      html += '</div>';
    }
  }
  
  html += '<button onclick="location.reload()">⬅ Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}
function approveApplicant(index) {
  let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  let students = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let app = applicants[index];

  let studentId = "STU" + Math.floor(100000 + Math.random() * 900000);
  let chosenPass = app.password || ("ASOO" + Math.floor(1000 + Math.random() * 9000));
  let emailLower = (app.email || "").trim().toLowerCase();

  app.status = "Approved";
  app.studentId = studentId;
  if (!app.password) {
    app.temporaryPassword = chosenPass;
  }

  // Upgrade existing student account without duplicating or erasing their password
  let existingIndex = students.findIndex(function(s) {
    return (s.email || "").trim().toLowerCase() === emailLower;
  });

  if (existingIndex !== -1) {
    students[existingIndex].studentId = studentId;
    students[existingIndex].level = "100 Level";
    students[existingIndex].role = "Student";
    students[existingIndex].status = "Active";
    students[existingIndex].password = chosenPass;
  } else {
    students.push({
      id: Date.now(),
      fullName: app.fullName,
      email: emailLower,
      phone: app.phone,
      institution: app.school || "ASOO Education Platform",
      school: app.school || "ASOO Education Platform",
      department: app.department,
      level: "100 Level",
      studentId: studentId,
      password: chosenPass,
      role: "Student",
      status: "Active"
    });
  }

  localStorage.setItem("applicantBank", JSON.stringify(applicants));
  localStorage.setItem("studentAccounts", JSON.stringify(students));

  if (app.password) {
    alert("✅ Student Approved!\n\nStudent ID: " + studentId + "\nStudent can log in with the password they created during registration.");
  } else {
    alert("✅ Student Approved!\n\nStudent ID: " + studentId + "\nTemp Password: " + chosenPass);
  }

  reviewStudentApplications();
}

function rejectApplicant(index) {
  let reason = prompt("Enter reason for rejection:");
  if (reason === null) return;

  let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  applicants[index].status = "Rejected";
  applicants[index].rejectionReason = reason;

  localStorage.setItem("applicantBank", JSON.stringify(applicants));
  alert("❌ Application Rejected.");
  reviewStudentApplications();
}
