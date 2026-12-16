/* =========================================
   SCHOOL MANAGER - PART 1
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
    html += '<p style="color:#666;">Create your school account so your students can select your school and you can manage exams, fees, and clearance.</p><br>';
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
  
  html += '<button onclick="saveSchool(' + (isPublic ? "true" : "false") + ')">💾 Register School</button> ';
  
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
   SCHOOL MANAGER - PART 2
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
    schoolName === "" ||
    schoolEmail === "" ||
    schoolPhone === "" ||
    schoolAddress === "" ||
    adminName === "" ||
    adminEmail === "" ||
    adminPassword === ""
  ) {
    alert("⚠ Please fill all fields.");
    return;
  }
  
  var schools = getSchools();
  var dupSchool = schools.find(function(s) {
    return (s.name || "").trim().toLowerCase() === schoolName.toLowerCase();
  });
  if (dupSchool) {
    alert("⚠ A school with this name is already registered.");
    return;
  }
  
  var schoolId = "SCH" + (schools.length + 1).toString().padStart(3, "0");
  
  var newSchool = {
    id: schoolId,
    name: schoolName,
    email: schoolEmail,
    phone: schoolPhone,
    address: schoolAddress,
    adminName: adminName,
    adminEmail: adminEmail,
    adminPassword: adminPassword,
    status: "Active",
    createdAt: new Date().toLocaleString()
  };
  
  schools.push(newSchool);
  saveSchools(schools);
  
  /* Also add to institutionBank so students & applicants match automatically */
  var institutions = JSON.parse(localStorage.getItem("institutionBank")) || [];
  var hasInst = institutions.find(function(i) {
    return (i.name || "").trim().toLowerCase() === schoolName.toLowerCase();
  });
  if (!hasInst) {
    institutions.push({
      id: Date.now(),
      schoolId: schoolId,
      name: schoolName,
      school: schoolName,
      institution: schoolName,
      status: "Active"
    });
    localStorage.setItem("institutionBank", JSON.stringify(institutions));
  }
  
  localStorage.setItem("currentSchool", JSON.stringify(newSchool));
  
  var profiles = JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  profiles.push({
    institution: schoolName,
    school: schoolName,
    schoolName: schoolName,
    motto: "",
    address: schoolAddress,
    phone: schoolPhone,
    email: schoolEmail,
    website: "",
    badge: "",
    themeColor: "#003366"
  });
  localStorage.setItem("institutionProfiles", JSON.stringify(profiles));
  
  var schoolAdmins = JSON.parse(localStorage.getItem("schoolAdministrators")) || [];
  schoolAdmins.push({
    schoolId: schoolId,
    schoolName: schoolName,
    fullName: adminName,
    email: adminEmail,
    password: adminPassword,
    status: "Active",
    createdAt: new Date().toLocaleString()
  });
  localStorage.setItem("schoolAdministrators", JSON.stringify(schoolAdmins));
  
  alert("🏫 School Registered Successfully!\n\nSchool ID: " + schoolId + "\nStudents can now select " + schoolName + " when registering.");
  
  if (isPublic) {
    publicSchoolLoginForm();
  } else {
    registerSchool();
  }
}

function publicSchoolLoginForm() {
  var html = '<div class="card">';
  html += '<h2>🔐 School Administrator Login</h2>';
  html += '<p style="color:#666;">Sign in to manage only your school\'s courses, exams, students, fees, and clearance.</p><br>';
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
  let admins = JSON.parse(localStorage.getItem("schoolAdministrators")) || [];
  let html = '<div class="card">';
  html += '<h2>👤 School Administrators</h2><br>';
  
  if (admins.length === 0) {
    html += "<p>No School Administrator Found.</p>";
  } else {
    for (let i = 0; i < admins.length; i++) {
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += "<h3>" + admins[i].schoolName + "</h3>";
      html += "<p><b>Administrator:</b> " + admins[i].fullName + "</p>";
      html += "<p><b>Email:</b> " + admins[i].email + "</p>";
      html += "<p><b>Status:</b> " + admins[i].status + "</p>";
      html += "<p><b>School ID:</b> " + admins[i].schoolId + "</p>";
      html += "</div>";
    }
  }
  
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}