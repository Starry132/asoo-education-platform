/* =========================================
   SCHOOL MANAGER - PART 1 OF 3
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
  var html = '<div class="card">';
  html += '<h2>🏫 Register School</h2>';
  html += '<p style="color:#666;">No password needed now. Once approved, the platform generates your login password automatically.</p><br>';
  html += '<label><b>School Name</b></label><br><br>';
  html += '<input type="text" id="schoolName" placeholder="Enter School Name"><br><br>';
  html += '<label><b>School Email</b></label><br><br>';
  html += '<input type="email" id="schoolEmail" placeholder="Enter School Email"><br><br>';
  html += '<label><b>School Phone</b></label><br><br>';
  html += '<input type="text" id="schoolPhone" placeholder="Enter School Phone"><br><br>';
  html += '<label><b>School Address</b></label><br><br>';
  html += '<textarea id="schoolAddress" rows="3" placeholder="Enter School Address"></textarea><br><br>';
  html += '<label><b>Administrator / Principal Name</b></label><br><br>';
  html += '<input type="text" id="adminName" placeholder="Enter Administrator Name"><br><br>';
  html += '<label><b>Administrator Email</b></label><br><br>';
  html += '<input type="email" id="adminEmail" placeholder="Enter Administrator Email"><br><br>';
  html += '<button onclick="saveSchool(' + (isPublic ? "true" : "false") + ')">💾 Submit School Application</button> ';
  if (isPublic) {
    html += '<button onclick="checkSchoolStatusForm()">🔎 Check Approval & Password</button> ';
    html += '<button onclick="publicSchoolLoginForm()">🔐 School Login</button> ';
    html += '<button onclick="window.location.href=\'login.html\'">⬅ Back</button>';
  } else {
    html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  }
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function makeSchoolTempPassword() {
  return "SCHPASS" + Math.floor(1000 + Math.random() * 9000);
}

function generateUniqueSchoolId(schools) {
  var maxNum = 0;
  for (var i = 0; i < schools.length; i++) {
    var m = String((schools[i] && schools[i].id) || "").match(/^SCH(\d+)/i);
    if (m) {
      var n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  var nextSeq = String(maxNum + 1).padStart(3, "0");
  var suffix = String(Math.floor(100 + Math.random() * 900));
  return "SCH" + nextSeq + "-" + suffix;
}
/* =========================================
   SCHOOL MANAGER - PART 2 OF 3
========================================= */

function saveSchool(isPublic) {
  var schoolName = document.getElementById("schoolName").value.trim();
  var schoolEmail = document.getElementById("schoolEmail").value.trim().toLowerCase();
  var schoolPhone = document.getElementById("schoolPhone").value.trim();
  var schoolAddress = document.getElementById("schoolAddress").value.trim();
  var adminName = document.getElementById("adminName").value.trim();
  var adminEmail = document.getElementById("adminEmail").value.trim().toLowerCase();
  
  if (!schoolName || !schoolEmail || !schoolPhone || !schoolAddress || !adminName || !adminEmail) {
    alert("Please fill all fields.");
    return;
  }
  
  function commitNewSchool(schools) {
    if (!Array.isArray(schools)) schools = [];
    var dup = schools.find(function(s) {
      return s && (s.name || "").trim().toLowerCase() === schoolName.toLowerCase();
    });
    if (dup) {
      alert("A school with this name already exists (School ID: " + dup.id + ").");
      return;
    }
    
    var schoolId = generateUniqueSchoolId(schools);
    var newSchool = {
      id: schoolId,
      name: schoolName,
      email: schoolEmail,
      phone: schoolPhone,
      address: schoolAddress,
      adminName: adminName,
      adminEmail: adminEmail,
      adminPassword: "",
      temporaryPassword: "",
      mustChangePassword: true,
      status: "Pending",
      createdAt: new Date().toLocaleString()
    };
    
    schools.push(newSchool);
    var schoolsJson = JSON.stringify(schools);
    localStorage.setItem("schools", schoolsJson);
    
    var schoolAdmins = JSON.parse(localStorage.getItem("schoolAdministrators")) || [];
    schoolAdmins.push({
      schoolId: schoolId,
      schoolName: schoolName,
      fullName: adminName,
      email: adminEmail,
      password: "",
      mustChangePassword: true,
      status: "Pending",
      createdAt: new Date().toLocaleString()
    });
    var adminsJson = JSON.stringify(schoolAdmins);
    localStorage.setItem("schoolAdministrators", adminsJson);
    
    function showSubmittedNotice() {
      alert(
        "School Application Submitted (Pending)!\n\n" +
        "School ID: " + schoolId + "\n" +
        "Admin Email: " + adminEmail + "\n\n" +
        "Open School Administrators to approve it, then use School ID + Email on login.html to get the generated password."
      );
      if (isPublic) {
        window.location.href = "login.html";
      } else {
        viewSchoolAdministrators();
      }
    }
    
    if (typeof asooDb !== "undefined" && asooDb) {
      Promise.all([
        asooDb.collection("asoo_platform_data").doc("schools").set({
          data: schoolsJson,
          updatedAt: new Date().toISOString()
        }),
        asooDb.collection("asoo_platform_data").doc("schoolAdministrators").set({
          data: adminsJson,
          updatedAt: new Date().toISOString()
        })
      ]).then(showSubmittedNotice).catch(function(err) {
        alert("Cloud save failed: " + err.message);
      });
    } else {
      showSubmittedNotice();
    }
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("schools").get().then(function(doc) {
      var list = [];
      if (doc.exists && doc.data().data) {
        list = JSON.parse(doc.data().data) || [];
      }
      commitNewSchool(list);
    }).catch(function() {
      commitNewSchool(getSchools());
    });
  } else {
    commitNewSchool(getSchools());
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
    alert("Only the Developer Admin can approve school applications.");
    return;
  }
  var schools = getSchools();
  var school = schools[index];
  if (!school) return;
  
  var generatedPass = makeSchoolTempPassword();
  school.status = "Approved";
  school.adminPassword = generatedPass;
  school.temporaryPassword = generatedPass;
  school.mustChangePassword = true;
  var schoolsJson = JSON.stringify(schools);
  localStorage.setItem("schools", schoolsJson);
  
  var admins = JSON.parse(localStorage.getItem("schoolAdministrators")) || [];
  admins.forEach(function(a) {
    if (a.schoolId === school.id) {
      a.status = "Approved";
      a.password = generatedPass;
      a.mustChangePassword = true;
    }
  });
  var adminsJson = JSON.stringify(admins);
  localStorage.setItem("schoolAdministrators", adminsJson);
  
  activateApprovedSchoolRecords(school);
  
  function done() {
    alert(
      school.name + " Approved!\n\n" +
      "School ID: " + school.id + "\n" +
      "Login Email: " + school.adminEmail + "\n" +
      "Generated Password: " + generatedPass
    );
    viewSchoolAdministrators();
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    Promise.all([
      asooDb.collection("asoo_platform_data").doc("schools").set({
        data: schoolsJson,
        updatedAt: new Date().toISOString()
      }),
      asooDb.collection("asoo_platform_data").doc("schoolAdministrators").set({
        data: adminsJson,
        updatedAt: new Date().toISOString()
      })
    ]).then(done).catch(function() {
      done();
    });
  } else {
    done();
  }
}

function rejectSchoolApplication(index) {
  if (typeof isSuperAdmin === "function" && !isSuperAdmin()) {
    alert("Only the Developer Admin can reject school applications.");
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
  
  alert(school.name + " application rejected.");
  viewSchoolAdministrators();
}
/* =========================================
   SCHOOL MANAGER - PART 3A
========================================= */

function checkSchoolStatusForm() {
  var html = '<div class="card">';
  html += '<h2>🔎 Check School Approval & Password</h2>';
  html += '<p style="color:#666;">Enter your School ID and Administrator Email to pick up your generated login password.</p><br>';
  html += '<label><b>School ID</b></label><br><br>';
  html += '<input type="text" id="chkSchoolId" placeholder="e.g. SCH001-482" style="text-transform:uppercase;"><br><br>';
  html += '<label><b>Administrator Email</b></label><br><br>';
  html += '<input type="email" id="chkSchoolEmail" placeholder="Enter Administrator Email"><br><br>';
  html += '<button onclick="runSchoolStatusCheck()">🔎 Check Status</button> ';
  html += '<button onclick="window.location.href=\'login.html\'">⬅ Back</button>';
  html += '<div id="schoolStatusResult" style="margin-top:15px;"></div>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function runSchoolStatusCheck() {
  var id = document.getElementById("chkSchoolId").value.trim().toUpperCase();
  var email = document.getElementById("chkSchoolEmail").value.trim().toLowerCase();
  var box = document.getElementById("schoolStatusResult");
  if (!id || !email) {
    box.innerHTML = '<p style="color:#dc3545;">Please enter both School ID and Administrator Email.</p>';
    return;
  }
  
  var found = getSchools().find(function(s) {
    return (s.id || "").toUpperCase() === id &&
      ((s.adminEmail || "").trim().toLowerCase() === email ||
        (s.email || "").trim().toLowerCase() === email);
  });
  
  if (!found) {
    box.innerHTML = '<p style="color:#dc3545;">No matching school application found.</p>';
    return;
  }
  if (found.status === "Pending") {
    box.innerHTML = '<p style="color:#856404;background:#fff3cd;padding:12px;border-radius:8px;">⏳ <b>' + found.name + '</b> is still awaiting Developer Admin approval.</p>';
    return;
  }
  if (found.status === "Rejected") {
    box.innerHTML = '<p style="color:#721c24;background:#f8d7da;padding:12px;border-radius:8px;">❌ <b>' + found.name + '</b> was not approved.</p>';
    return;
  }
  
  var tempPass = found.temporaryPassword || (found.mustChangePassword ? found.adminPassword : "");
  var passNote = tempPass ?
    '<p><b>Generated Password:</b> <span style="font-size:18px;font-weight:bold;">' + tempPass + '</span></p>' +
    '<button onclick="copyAsooCredentials(' +
    JSON.stringify(found.name).replace(/"/g, "&quot;") + ',\'School ID\',' +
    JSON.stringify(found.id).replace(/"/g, "&quot;") + ',' +
    JSON.stringify(found.adminEmail).replace(/"/g, "&quot;") + ',' +
    JSON.stringify(tempPass).replace(/"/g, "&quot;") +
    ')" style="background:#003366;color:white;margin-right:8px;">📋 Copy Login Details</button>' :
    '<p>You already changed your password to your own private password.</p>';
  
  box.innerHTML =
    '<div style="background:#d4edda;color:#155724;padding:14px;border-radius:8px;">' +
    '<p><b>✅ Approved:</b> ' + found.name + ' (' + found.id + ')</p>' +
    '<p><b>Login Email:</b> ' + found.adminEmail + '</p>' +
    passNote +
    '<button onclick="publicSchoolLoginForm()" style="background:#3949ab;color:white;">🔐 Go to School Admin Login</button>' +
    '</div>';
}

function publicSchoolLoginForm() {
  var html = '<div class="card">';
  html += '<h2>🔐 School Administrator Login</h2>';
  html += '<p style="color:#666;">Sign in with your Administrator Email and generated password (or your updated password).</p><br>';
  html += '<label><b>Administrator Email</b></label><br><br>';
  html += '<input type="email" id="schoolAdminLoginEmail" placeholder="Enter Administrator Email"><br><br>';
  html += '<label><b>Password</b></label><br><br>';
  html += '<input type="password" id="schoolAdminLoginPassword" placeholder="Enter Password"><br><br>';
  html += '<button onclick="loginSchoolAdmin()">🚀 Sign In</button> ';
  html += '<button onclick="checkSchoolStatusForm()">🔎 Get Password</button> ';
  html += '<button onclick="publicSchoolRegistration()">🏫 Register School</button> ';
  html += '<button onclick="window.location.href=\'login.html\'">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}
/* =========================================
   SCHOOL MANAGER - PART 3B
========================================= */

function loginSchoolAdmin() {
  var email = document.getElementById("schoolAdminLoginEmail").value.trim().toLowerCase();
  var password = document.getElementById("schoolAdminLoginPassword").value.trim();
  if (!email || !password) {
    alert("Please enter your email and password.");
    return;
  }
  
  var schools = getSchools();
  var idx = schools.findIndex(function(s) {
    return (
      ((s.adminEmail || "").trim().toLowerCase() === email ||
        (s.email || "").trim().toLowerCase() === email) &&
      (s.adminPassword || "").trim() === password
    );
  });
  
  if (idx === -1) {
    alert("Invalid School Administrator Email or Password.");
    return;
  }
  
  var matched = schools[idx];
  if (matched.status === "Pending") {
    alert("Your school application (" + matched.name + ") is still awaiting Developer Admin approval.");
    return;
  }
  if (matched.status === "Rejected") {
    alert("Your school application (" + matched.name + ") was not approved.");
    return;
  }
  
  if (matched.mustChangePassword) {
    var html = '<div class="card">';
    html += '<h2>🔒 Change Your Generated Password</h2>';
    html += '<p>Welcome, <b>' + matched.adminName + '</b>. Choose your own private password before entering your dashboard.</p><br>';
    html += '<label><b>New Password</b></label><br><br>';
    html += '<input type="password" id="newSchoolAdminPass" placeholder="At least 6 characters"><br><br>';
    html += '<label><b>Confirm New Password</b></label><br><br>';
    html += '<input type="password" id="confirmSchoolAdminPass" placeholder="Re-enter new password"><br><br>';
    html += '<button onclick="saveChangedSchoolPassword(' + idx + ')" style="background:#28a745;color:white;">💾 Save Password & Enter Dashboard</button>';
    html += '</div>';
    document.getElementById("app").innerHTML = html;
    return;
  }
  
  completeSchoolAdminSignIn(matched);
}

function saveChangedSchoolPassword(index) {
  var p1 = document.getElementById("newSchoolAdminPass").value.trim();
  var p2 = document.getElementById("confirmSchoolAdminPass").value.trim();
  if (p1.length < 6) {
    alert("Password must be at least 6 characters.");
    return;
  }
  if (p1 !== p2) {
    alert("Passwords do not match.");
    return;
  }
  
  var schools = getSchools();
  var school = schools[index];
  if (!school) return;
  
  school.adminPassword = p1;
  school.temporaryPassword = "";
  school.mustChangePassword = false;
  var schoolsJson = JSON.stringify(schools);
  localStorage.setItem("schools", schoolsJson);
  
  var admins = JSON.parse(localStorage.getItem("schoolAdministrators")) || [];
  admins.forEach(function(a) {
    if (a.schoolId === school.id || (a.email || "").toLowerCase() === (school.adminEmail || "").toLowerCase()) {
      a.password = p1;
      a.mustChangePassword = false;
    }
  });
  var adminsJson = JSON.stringify(admins);
  localStorage.setItem("schoolAdministrators", adminsJson);
  
  function proceed() {
    alert("✅ New private password saved! You can now sign in with it anytime.");
    completeSchoolAdminSignIn(school);
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    Promise.all([
      asooDb.collection("asoo_platform_data").doc("schools").set({
        data: schoolsJson,
        updatedAt: new Date().toISOString()
      }),
      asooDb.collection("asoo_platform_data").doc("schoolAdministrators").set({
        data: adminsJson,
        updatedAt: new Date().toISOString()
      })
    ]).then(proceed).catch(function() {
      proceed();
    });
  } else {
    proceed();
  }
}

function completeSchoolAdminSignIn(school) {
  localStorage.setItem("adminLoggedIn", "true");
  localStorage.setItem("loggedInSchoolAdmin", JSON.stringify({
    schoolId: school.id,
    school: school.name,
    institution: school.name,
    adminName: school.adminName,
    adminEmail: school.adminEmail
  }));
  window.location.href = "admin-dashboard.html";
}

function copyAsooCredentials(title, idLabel, idValue, emailValue, tempPass) {
  var text = [title, idLabel + ": " + idValue, "Email: " + emailValue, "Generated Password: " + tempPass].join("\n");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function() {
      alert("Copied!\n\n" + text);
    }).catch(function() {
      prompt("Copy these login details:", text);
    });
  } else {
    prompt("Copy these login details:", text);
  }
}
/* =========================================
   SCHOOL MANAGER - PART 3C
========================================= */

function renderSchoolAdminCards(schools) {
  var html = '<div class="card">';
  html += '<h2>👤 School Applications & Administrators</h2>';
  html += '<button onclick="viewSchoolAdministrators()" style="margin-bottom:12px;">🔄 Refresh List</button><br>';
  
  if (schools.length === 0) {
    html += '<p>No School Applications Found.</p>';
  } else {
    for (var i = 0; i < schools.length; i++) {
      var s = schools[i];
      var color = s.status === "Pending" ? "orange" : (s.status === "Rejected" ? "red" : "green");
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<h3>' + s.name + '</h3>';
      html += '<p><b>School ID:</b> ' + s.id + '</p>';
      html += '<p><b>Administrator:</b> ' + s.adminName + '</p>';
      html += '<p><b>Email:</b> ' + s.adminEmail + '</p>';
      html += '<p><b>Status:</b> <span style="color:' + color + ';font-weight:bold;">' + s.status + '</span></p>';
      if (s.status === "Approved" && s.temporaryPassword) {
        html += '<p><b>Generated Password:</b> ' + s.temporaryPassword + '</p>';
        html += '<button onclick="copyAsooCredentials(' +
          JSON.stringify(s.name).replace(/"/g, "&quot;") + ',\'School ID\',' +
          JSON.stringify(s.id).replace(/"/g, "&quot;") + ',' +
          JSON.stringify(s.adminEmail).replace(/"/g, "&quot;") + ',' +
          JSON.stringify(s.temporaryPassword).replace(/"/g, "&quot;") +
          ')" style="background:#003366;color:white;margin-right:6px;">📋 Copy Login Details</button>';
      }
      if (s.status === "Pending") {
        html += '<button onclick="approveSchoolApplication(' + i + ')" style="background:green;color:white;margin-right:6px;">✅ Approve School</button>';
        html += '<button onclick="rejectSchoolApplication(' + i + ')" style="background:orange;color:white;margin-right:6px;">❌ Reject</button>';
      }
      html += '<button onclick="deleteRegisteredSchool(' + i + ')" style="background:#dc3545;color:white;">🗑 Delete School</button>';
      html += '</div>';
    }
  }
  
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function deleteRegisteredSchool(index) {
  if (typeof isSuperAdmin === "function" && !isSuperAdmin()) {
    alert("Only the Developer Admin can delete schools.");
    return;
  }
  
  var schools = getSchools();
  var target = schools[index];
  if (!target) return;
  
  if (!confirm("Delete " + target.name + " (" + target.id + ") from the platform?")) {
    return;
  }
  
  var targetId = target.id;
  var targetNameLow = (target.name || "").trim().toLowerCase();
  
  schools.splice(index, 1);
  var schoolsJson = JSON.stringify(schools);
  localStorage.setItem("schools", schoolsJson);
  
  var admins = (JSON.parse(localStorage.getItem("schoolAdministrators")) || []).filter(function(a) {
    return a.schoolId !== targetId && (a.schoolName || "").trim().toLowerCase() !== targetNameLow;
  });
  var adminsJson = JSON.stringify(admins);
  localStorage.setItem("schoolAdministrators", adminsJson);
  
  var inst = (JSON.parse(localStorage.getItem("institutionBank")) || []).filter(function(item) {
    return item.schoolId !== targetId && (item.name || "").trim().toLowerCase() !== targetNameLow;
  });
  var instJson = JSON.stringify(inst);
  localStorage.setItem("institutionBank", instJson);
  
  function finishDelete() {
    alert("🗑 Deleted " + target.name + ".");
    renderSchoolAdminCards(schools);
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    Promise.all([
      asooDb.collection("asoo_platform_data").doc("schools").set({
        data: schoolsJson,
        updatedAt: new Date().toISOString()
      }),
      asooDb.collection("asoo_platform_data").doc("schoolAdministrators").set({
        data: adminsJson,
        updatedAt: new Date().toISOString()
      }),
      asooDb.collection("asoo_platform_data").doc("institutionBank").set({
        data: instJson,
        updatedAt: new Date().toISOString()
      })
    ]).then(finishDelete).catch(function(err) {
      alert("Cloud delete warning: " + err.message);
      finishDelete();
    });
  } else {
    finishDelete();
  }
}

function viewSchoolAdministrators() {
  var localList = getSchools();
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("schools").get().then(function(doc) {
      var cloudList = [];
      if (doc.exists && doc.data().data) {
        try {
          cloudList = JSON.parse(doc.data().data) || [];
        } catch (e) {
          cloudList = [];
        }
      }
      var merged = cloudList.slice();
      localList.forEach(function(loc) {
        var exists = merged.some(function(c) {
          return (c.name || "").trim().toLowerCase() === (loc.name || "").trim().toLowerCase();
        });
        if (!exists) merged.push(loc);
      });
      var seen = {};
      var repaired = false;
      for (var i = 0; i < merged.length; i++) {
        if (!merged[i].id || seen[merged[i].id]) {
          merged[i].id = generateUniqueSchoolId(merged);
          repaired = true;
        }
        seen[merged[i].id] = true;
      }
      localStorage.setItem("schools", JSON.stringify(merged));
      if (repaired || merged.length > cloudList.length) {
        saveSchools(merged);
      }
      renderSchoolAdminCards(merged);
    }).catch(function(err) {
      alert("Firestore read error on schools: " + err.message);
      renderSchoolAdminCards(localList);
    });
  } else {
    renderSchoolAdminCards(localList);
  }
}

function checkStudentStatusForm() {
  var html = '<div class="card">';
  html += '<h2>🎓 Check Student Admission & Password</h2>';
  html += '<p style="color:#666;">Enter your Application ID and the Email you applied with to pick up your Student ID and generated password.</p><br>';
  html += '<label><b>Application ID</b></label><br><br>';
  html += '<input type="text" id="chkAppId" placeholder="e.g. APP123456" style="text-transform:uppercase;"><br><br>';
  html += '<label><b>Email Used on Application</b></label><br><br>';
  html += '<input type="email" id="chkAppEmail" placeholder="Enter your email"><br><br>';
  html += '<button onclick="runStudentStatusCheck()" style="background:#198754;color:white;">🔎 Check Status & Password</button> ';
  html += '<button onclick="window.location.href=\'login.html\'">⬅ Back</button>';
  html += '<div id="studentStatusResult" style="margin-top:15px;"></div>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function runStudentStatusCheck() {
  var appId = document.getElementById("chkAppId").value.trim().toUpperCase();
  var email = document.getElementById("chkAppEmail").value.trim().toLowerCase();
  var box = document.getElementById("studentStatusResult");
  
  if (!appId || !email) {
    box.innerHTML = '<p style="color:#dc3545;">Please enter both your Application ID and Email.</p>';
    return;
  }
  
  var applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  var found = applicants.find(function(a) {
    return (a.applicantId || "").trim().toUpperCase() === appId &&
      (a.email || "").trim().toLowerCase() === email;
  });
  
  if (!found) {
    box.innerHTML = '<p style="color:#dc3545;">No matching student application found. Check your Application ID and Email.</p>';
    return;
  }
  if (found.status === "Pending") {
    box.innerHTML = '<p style="color:#856404;background:#fff3cd;padding:12px;border-radius:8px;">⏳ Your application to <b>' + (found.school || "your school") + '</b> is still awaiting School Admin approval.</p>';
    return;
  }
  if (found.status === "Rejected") {
    box.innerHTML = '<p style="color:#721c24;background:#f8d7da;padding:12px;border-radius:8px;">❌ Application rejected. Reason: ' + (found.rejectionReason || "Contact your school.") + '</p>';
    return;
  }
  
  var passNote = found.temporaryPassword ?
    '<p><b>Generated Password:</b> <span style="font-size:18px;font-weight:bold;">' + found.temporaryPassword + '</span></p>' +
    '<button onclick="copyAsooCredentials(' +
    JSON.stringify((found.fullName || "Student") + " (" + (found.school || "") + ")").replace(/"/g, "&quot;") + ',\'Student ID\',' +
    JSON.stringify(found.studentId || "").replace(/"/g, "&quot;") + ',' +
    JSON.stringify(found.email || "").replace(/"/g, "&quot;") + ',' +
    JSON.stringify(found.temporaryPassword).replace(/"/g, "&quot;") +
    ')" style="background:#003366;color:white;margin-right:8px;">📋 Copy Login Details</button>' :
    '<p>You already replaced your temporary password with your own private password.</p>';
  
  box.innerHTML =
    '<div style="background:#d4edda;color:#155724;padding:14px;border-radius:8px;">' +
    '<p><b>✅ Admission Approved:</b> ' + (found.school || "") + '</p>' +
    '<p><b>Student ID:</b> <span style="font-size:18px;font-weight:bold;">' + (found.studentId || "") + '</span></p>' +
    '<p><b>Login Email:</b> ' + found.email + '</p>' +
    passNote +
    '<button onclick="window.location.href=\'student-login.html\'" style="background:#003366;color:white;">👨‍🎓 Go to Student Login</button>' +
    '</div>';
}
