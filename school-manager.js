/* =========================================
   SCHOOL MANAGER - PART 1 (APPROVAL FLOW)
========================================= */

const SCHOOL_KEY = "schools";

function getSchools() {
  return JSON.parse(localStorage.getItem(SCHOOL_KEY)) || [];
}

function saveSchools(data) {
  localStorage.setItem(SCHOOL_KEY, JSON.stringify(data));
}

function registerSchool() {
  renderSchoolRegistrationForm(false);
}

function publicSchoolRegistration() {
  renderSchoolRegistrationForm(true);
}

function renderSchoolRegistrationForm(isPublic) {
  var html = "";
  html += '<div class="card">';
  html += '<h2>🏫 Register School</h2>';
  if (isPublic) {
    html += '<p style="color:#666;">Submit your school application. Once the platform administrator approves your school, you can sign in and approve your own students.</p><br>';
  }
  
  html += '<label><b>School Name</b></label><br><br>';
  html += '<input type="text" id="schoolName" placeholder="Enter School Name"><br><br>';
  
  html += '<label><b>School Email</b></label><br><br>';
  html += '<input type="email" id="schoolEmail" placeholder="Enter School Email"><br><br>';
  
  html += '<label><b>School Phone</b></label><br><br>';
  html += '<input type="text" id="schoolPhone" placeholder="Enter School Phone"><br><br>';
  
  html += '<label><b>School Address</b></label><br><br>';
  html += '<textarea id="schoolAddress" rows="3" placeholder="Enter School Address"></textarea><br><br>';
  
  html += '<label><b>Administrator Name</b></label><br><br>';
  html += '<input type="text" id="adminName" placeholder="Enter Administrator Name"><br><br>';
  
  html += '<label><b>Administrator Email</b></label><br><br>';
  html += '<input type="email" id="adminEmail" placeholder="Enter Administrator Email"><br><br>';
  
  html += '<label><b>Administrator Password</b></label><br><br>';
  html += '<input type="password" id="adminPassword" placeholder="Create Login Password"><br><br>';
  
  html += '<button onclick="saveSchool(' + (isPublic ? "true" : "false") + ')">💾 Submit School Application</button> ';
  
  if (isPublic) {
    html += '<button onclick="publicSchoolLoginForm()">🔐 School Login</button> ';
    html += '<button onclick="window.location.href=\'login.html\'">⬅ Back</button>';
  } else {
    html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  }
  
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}
/* =========================================
   SCHOOL MANAGER - PART 2 (APPROVAL FLOW)
========================================= */

function saveSchool(isPublic) {
  var schoolName = document.getElementById("schoolName").value.trim();
  var schoolEmail = document.getElementById("schoolEmail").value.trim().toLowerCase();
  var schoolPhone = document.getElementById("schoolPhone").value.trim();
  var schoolAddress = document.getElementById("schoolAddress").value.trim();
  var adminName = document.getElementById("adminName").value.trim();
  var adminEmail = document.getElementById("adminEmail").value.trim().toLowerCase();
  var adminPassword = document.getElementById("adminPassword").value.trim();
  
  if (
    !schoolName || !schoolEmail || !schoolPhone ||
    !schoolAddress || !adminName || !adminEmail || !adminPassword
  ) {
    alert("⚠ Please fill all fields.");
    return;
  }
  
  var schools = getSchools();
  var dup = schools.find(function(s) {
    return (s.name || "").trim().toLowerCase() === schoolName.toLowerCase();
  });
  if (dup) {
    alert("⚠ A school with this name already exists.");
    return;
  }
  
  var schoolId = "SCH" + (schools.length + 1).toString().padStart(3, "0");
  var initialStatus = isPublic ? "Pending" : "Approved";
  
  var newSchool = {
    id: schoolId,
    name: schoolName,
    email: schoolEmail,
    phone: schoolPhone,
    address: schoolAddress,
    adminName: adminName,
    adminEmail: adminEmail,
    adminPassword: adminPassword,
    status: initialStatus,
    createdAt: new Date().toLocaleString()
  };
  
  schools.push(newSchool);
  saveSchools(schools);
  
  var schoolAdmins = JSON.parse(localStorage.getItem("schoolAdministrators")) || [];
  schoolAdmins.push({
    schoolId: schoolId,
    schoolName: schoolName,
    fullName: adminName,
    email: adminEmail,
    password: adminPassword,
    status: initialStatus,
    createdAt: new Date().toLocaleString()
  });
  localStorage.setItem("schoolAdministrators", JSON.stringify(schoolAdmins));
  
  if (!isPublic) {
    activateApprovedSchoolRecords(newSchool);
    alert("🏫 School Registered & Approved!\n\nSchool ID: " + schoolId);
    registerSchool();
  } else {
    alert(
      "✅ School Application Submitted!\n\n" +
      "School ID: " + schoolId + "\n" +
      "Status: Pending Developer Admin Approval.\n" +
      "Once approved, you can sign in and approve your students."
    );
    window.location.href = "login.html";
  }
}

function activateApprovedSchoolRecords(school) {
  var institutions = JSON.parse(localStorage.getItem("institutionBank")) || [];
  var hasInst = institutions.find(function(i) {
    return (i.name || "").trim().toLowerCase() === school.name.toLowerCase();
  });
  if (!hasInst) {
    institutions.push({
      id: Date.now(),
      schoolId: school.id,
      name: school.name,
      school: school.name,
      institution: school.name,
      status: "Active"
    });
    localStorage.setItem("institutionBank", JSON.stringify(institutions));
  }
  
  var profiles = JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  var hasProf = profiles.find(function(p) {
    return (p.institution || "").trim().toLowerCase() === school.name.toLowerCase();
  });
  if (!hasProf) {
    profiles.push({
      institution: school.name,
      school: school.name,
      schoolName: school.name,
      motto: "",
      address: school.address,
      phone: school.phone,
      email: school.email,
      website: "",
      badge: "",
      themeColor: "#003366"
    });
    localStorage.setItem("institutionProfiles", JSON.stringify(profiles));
  }
}

function approveSchoolApplication(index) {
  if (typeof isSuperAdmin === "function" && !isSuperAdmin()) {
    alert("🔒 Only the Developer Admin can approve school applications.");
    return;
  }
  
  var schools = getSchools();
  var school = schools[index];
  if (!school) return;
  
  school.status = "Approved";
  saveSchools(schools);
  
  var admins = JSON.parse(localStorage.getItem("schoolAdministrators")) || [];
  admins.forEach(function(a) {
    if (a.schoolId === school.id) a.status = "Approved";
  });
  localStorage.setItem("schoolAdministrators", JSON.stringify(admins));
  
  activateApprovedSchoolRecords(school);
  alert("✅ " + school.name + " is now Approved and active for student sign-ups!");
  viewSchoolAdministrators();
}

function rejectSchoolApplication(index) {
  if (typeof isSuperAdmin === "function" && !isSuperAdmin()) {
    alert("🔒 Only the Developer Admin can reject school applications.");
    return;
  }
  
  var schools = getSchools();
  var school = schools[index];
  if (!school) return;
  
  school.status = "Rejected";
  saveSchools(schools);
  
  var admins = JSON.parse(localStorage.getItem("schoolAdministrators")) || [];
  admins.forEach(function(a) {
    if (a.schoolId === school.id) a.status = "Rejected";
  });
  localStorage.setItem("schoolAdministrators", JSON.stringify(admins));
  
  alert("❌ " + school.name + " application rejected.");
  viewSchoolAdministrators();
}

function publicSchoolLoginForm() {
  var html = '<div class="card">';
  html += '<h2>🔐 School Administrator Login</h2>';
  html += '<p style="color:#666;">Sign in to approve your students and manage only your school\'s private records.</p><br>';
  html += '<label><b>Administrator Email</b></label><br><br>';
  html += '<input type="email" id="schoolAdminLoginEmail" placeholder="Enter Administrator Email"><br><br>';
  html += '<label><b>Password</b></label><br><br>';
  html += '<input type="password" id="schoolAdminLoginPassword" placeholder="Enter Password"><br><br>';
  html += '<button onclick="loginSchoolAdmin()">🚀 Sign In</button> ';
  html += '<button onclick="publicSchoolRegistration()">🏫 Register School</button> ';
  html += '<button onclick="window.location.href=\'login.html\'">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function loginSchoolAdmin() {
  var email = document.getElementById("schoolAdminLoginEmail").value.trim().toLowerCase();
  var password = document.getElementById("schoolAdminLoginPassword").value.trim();
  
  if (!email || !password) {
    alert("⚠ Please enter your email and password.");
    return;
  }
  
  var schools = getSchools();
  var matched = schools.find(function(s) {
    return (
      ((s.adminEmail || "").trim().toLowerCase() === email ||
        (s.email || "").trim().toLowerCase() === email) &&
      (s.adminPassword || "").trim() === password
    );
  });
  
  if (!matched) {
    alert("❌ Invalid School Administrator Email or Password.");
    return;
  }
  
  if (matched.status === "Pending") {
    alert("⏳ Your school application (" + matched.name + ") is still awaiting Developer Admin approval.");
    return;
  }
  
  if (matched.status === "Rejected") {
    alert("❌ Your school application (" + matched.name + ") was not approved.");
    return;
  }
  
  localStorage.setItem("adminLoggedIn", "true");
  localStorage.setItem("loggedInSchoolAdmin", JSON.stringify({
    schoolId: matched.id,
    school: matched.name,
    institution: matched.name,
    adminName: matched.adminName,
    adminEmail: matched.adminEmail
  }));
  
  alert("✅ Welcome, " + matched.adminName + " (" + matched.name + ")!");
  window.location.href = "admin-dashboard.html";
}

function viewSchoolAdministrators() {
  var schools = getSchools();
  var html = '<div class="card">';
  html += '<h2>👤 School Applications & Administrators</h2><br>';
  
  if (schools.length === 0) {
    html += "<p>No School Applications Found.</p>";
  } else {
    for (var i = 0; i < schools.length; i++) {
      var s = schools[i];
      var color = s.status === "Pending" ? "orange" : (s.status === "Rejected" ? "red" : "green");
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += "<h3>" + s.name + "</h3>";
      html += "<p><b>School ID:</b> " + s.id + "</p>";
      html += "<p><b>Administrator:</b> " + s.adminName + "</p>";
      html += "<p><b>Email:</b> " + s.adminEmail + "</p>";
      html += '<p><b>Status:</b> <span style="color:' + color + ';font-weight:bold;">' + s.status + '</span></p>';
      
      if (s.status === "Pending" && typeof isSuperAdmin === "function" && isSuperAdmin()) {
        html += '<button onclick="approveSchoolApplication(' + i + ')" style="background:green;color:white;">✅ Approve School</button> ';
        html += '<button onclick="rejectSchoolApplication(' + i + ')" style="background:red;color:white;">❌ Reject</button>';
      }
      html += "</div>";
    }
  }
  
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}