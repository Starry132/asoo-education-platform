/* =========================================
   SCHOOL MANAGER
========================================= */

const SCHOOL_KEY = "schools";

/* =========================================
   GET ALL SCHOOLS
========================================= */

function getSchools() {
  
  return JSON.parse(localStorage.getItem(SCHOOL_KEY)) || [];
  
}

/* =========================================
   SAVE SCHOOLS
========================================= */

function saveSchools(data) {
  
  localStorage.setItem(
    SCHOOL_KEY,
    JSON.stringify(data)
  );
  
}

/* =========================================
   REGISTER SCHOOL
========================================= */

function registerSchool() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🏫 Register School</h2>';
  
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
  
  html += '<label><b>Temporary Password</b></label><br><br>';
  html += '<input type="password" id="adminPassword" placeholder="Temporary Password"><br><br>';
  
  html += '<button onclick="saveSchool()">💾 Register School</button> ';
  
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   SAVE SCHOOL
========================================= */

function saveSchool() {
  
  var schoolName = document.getElementById("schoolName").value.trim();
  var schoolEmail = document.getElementById("schoolEmail").value.trim();
  var schoolPhone = document.getElementById("schoolPhone").value.trim();
  var schoolAddress = document.getElementById("schoolAddress").value.trim();
  var adminName = document.getElementById("adminName").value.trim();
  var adminEmail = document.getElementById("adminEmail").value.trim();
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
  
  var schoolId = "SCH" + (schools.length + 1).toString().padStart(3, "0");
  
  schools.push({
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
  });
  
  saveSchools(schools);
  
  // Set this school as the current active school

localStorage.setItem(
  "currentSchool",
  JSON.stringify(schools[schools.length - 1])
);
  
  // Automatically create Institution Profile

let profiles =
  JSON.parse(localStorage.getItem("institutionProfiles")) || [];

profiles.push({
  
  institution: schoolName,
  
  schoolName: schoolName,
  
  motto: "",
  
  address: schoolAddress,
  
  phone: schoolPhone,
  
  email: schoolEmail,
  
  website: "",
  
  badge: "",
  
  themeColor: "#003366"
  
});

localStorage.setItem(
  "institutionProfiles",
  JSON.stringify(profiles)
);
 
 // Automatically create School Administrator

let schoolAdmins =
  JSON.parse(localStorage.getItem("schoolAdministrators")) || [];

schoolAdmins.push({
  
  schoolId: schoolId,
  
  schoolName: schoolName,
  
  fullName: adminName,
  
  email: adminEmail,
  
  password: adminPassword,
  
  status: "Active",
  
  createdAt: new Date().toLocaleString()
  
});

localStorage.setItem(
  "schoolAdministrators",
  JSON.stringify(schoolAdmins)
);
  
  alert("🏫 School Registered Successfully!\n\nSchool ID: " + schoolId);
  
  registerSchool();
  
}

/* =========================================
   VIEW SCHOOL ADMINISTRATORS
========================================= */

function viewSchoolAdministrators() {
  
  let admins =
    JSON.parse(localStorage.getItem("schoolAdministrators")) || [];
  
  let html = "";
  
  html += '<div class="card">';
  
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

