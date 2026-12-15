/* =========================================
   APPLICANT MANAGER - PART 1
========================================= */

function checkApplicationStatus() {
  let applicationId = document.getElementById("applicationId").value.trim();

  if (applicationId === "") {
    alert("⚠ Please enter your Application ID.");
    return;
  }

  let applicantBank = JSON.parse(localStorage.getItem("applicantBank")) || [];

  let applicant = applicantBank.find(function(item) {
    return item.applicantId === applicationId;
  });

  if (!applicant) {
    document.getElementById("applicationDashboard").innerHTML =
      "<p style='color:red;'><b>❌ Application not found.</b></p>";
    return;
  }

  let html = "";
  html += '<div class="card">';
  html += '<h2>👤 Applicant Dashboard</h2>';
  html += '<hr>';
  html += '<p><b>👤 Full Name:</b> ' + applicant.fullName + '</p>';
  html += '<p><b>🆔 Application ID:</b> ' + applicant.applicantId + '</p>';
  html += '<p><b>🏫 Department:</b> ' + applicant.department + '</p>';
  html += '<p><b>📚 Programme:</b> ' + applicant.programme + '</p>';
  html += '<p><b>📅 Date Applied:</b> ' + applicant.createdAt + '</p>';
  html += "<hr>";

  html += "<h3>📌 Admission Progress</h3><br>";

  if (applicant.status === "Pending") {
    html += "<div class='card' style='background:#fff3cd;border-left:6px solid orange;'>";
    html += "✅ Application Submitted<br><br>";
    html += "🟡 Under Review<br><br>";
    html += "⬜ Admission Decision Pending";
    html += "</div><br>";
    html += "<p style='color:orange;'><b>🟡 Your application is under review.</b></p>";
  }

  if (applicant.status === "Approved") {
    html += "<div class='card' style='background:#d4edda;border-left:6px solid green;'>";
    html += "✅ Application Submitted<br><br>";
    html += "✅ Documents Reviewed<br><br>";
    html += "🎉 Admission Approved";
    html += "</div><br>";
    html += "<p style='color:green;'><b>🎉 Congratulations! You have been admitted.</b></p>";
    html += "<hr>";
    html += "<p><b>🎓 Student ID:</b> " + (applicant.studentId || "Assigned on Portal") + "</p>";

    if (applicant.password) {
      html += "<p><b>🔑 Password:</b> Use the password you created during registration.</p>";
    } else {
      html += "<p><b>🔑 Temporary Password:</b> " + applicant.temporaryPassword + "</p>";
      html += "<p style='color:red;'><b>⚠ Change your password after first login.</b></p>";
    }

    html += "<hr>";
    html += "<h3>⚡ Available Actions</h3><br>";
    html += "<button onclick=\"printApplicantAdmissionLetter('" + applicant.applicantId + "')\">📄 Print Admission Letter</button><br><br>";
    html += "<button onclick=\"window.location.href='student-login.html'\">🚀 Student Login</button><br><br>";
  }

  if (applicant.status === "Rejected") {
    html += "<div class='card' style='background:#f8d7da;border-left:6px solid red;'>";
    html += "✅ Application Submitted<br><br>";
    html += "✅ Documents Reviewed<br><br>";
    html += "❌ Admission Rejected";
    html += "</div><br>";
    html += "<p style='color:red;'><b>❌ Application Rejected.</b></p>";

    if (applicant.rejectionReason) {
      html += "<p><b>Reason:</b> " + applicant.rejectionReason + "</p>";
    }
  }

  html += "</div>";
  document.getElementById("applicationDashboard").innerHTML = html;
}

function printMyAdmissionLetter(applicantId) {
  let applicantBank = JSON.parse(localStorage.getItem("applicantBank")) || [];

  let applicant = applicantBank.find(function(item) {
    return item.applicantId === applicantId;
  });

  if (!applicant) {
    alert("Admission record not found.");
    return;
  }

  let win = window.open("", "_blank");

  win.document.write(
    '<html><head><title>Admission Letter</title></head>' +
    '<body style="font-family:Arial;padding:40px;">' +
    '<h2 style="text-align:center;">🎓 ' + (applicant.school || "ASOO EDUCATION PLATFORM") + '</h2>' +
    '<h3 style="text-align:center;">OFFICIAL ADMISSION LETTER</h3><hr>' +
    '<p>Dear <b>' + applicant.fullName + '</b>,</p>' +
    '<p>Congratulations! You have been offered provisional admission into <b>' + applicant.programme +
    '</b> under the <b>' + applicant.department + '</b>.</p>' +
    '<p><b>Application ID:</b> ' + applicant.applicantId + '</p>' +
    '<p><b>Student ID:</b> ' + (applicant.studentId || "") + '</p>' +
    '<p><b>Status:</b> ' + applicant.status + '</p>' +
    '<br><br><p>Congratulations and welcome.</p></body></html>'
  );

  win.document.close();
  win.print();
}

function printApplicantAdmissionLetter(applicantId) {
  let applicantBank = JSON.parse(localStorage.getItem("applicantBank")) || [];

  let applicant = applicantBank.find(function(a) {
    return a.applicantId === applicantId;
  });

  if (!applicant) {
    alert("Applicant not found.");
    return;
  }

  let html = "";
  html += '<div class="card">';
  html += '<h2 style="text-align:center;">🏫 ' + (applicant.school || "ASOO EDUCATION PLATFORM") + '</h2>';
  html += '<h3 style="text-align:center;">OFFICIAL ADMISSION LETTER</h3>';
  html += '<hr><br>';
  html += '<p>Dear <b>' + applicant.fullName + '</b>,</p>';
  html += '<p>Congratulations! You have been offered provisional admission into <b>' +
    applicant.programme + '</b> under the <b>' + applicant.department + '</b>.</p>';
  html += '<br>';
  html += '<p><b>Application ID:</b> ' + applicant.applicantId + '</p>';
  html += '<p><b>Student ID:</b> ' + (applicant.studentId || "") + '</p>';

  if (applicant.password) {
    html += '<p><b>Login Email:</b> ' + applicant.email + '</p>';
    html += '<p>Please log in at the Student Portal using your email and the password you created during registration.</p>';
  } else {
    html += '<p><b>Temporary Password:</b> ' + applicant.temporaryPassword + '</p>';
    html += '<p>Please login using your temporary password and change it immediately after your first login.</p>';
  }

  html += '<br><br>';
  html += '<button onclick="window.print()">🖨 Print Admission Letter</button> ';
  html += '<button onclick="history.back()">⬅ Back</button>';
  html += '</div>';

  document.body.innerHTML = html;
}
/* =========================================
   APPLICANT MANAGER - PART 2
========================================= */

function publicApplicantRegistration() {
  let html = '<div class="card">';
  html += '<h2>📝 Applicant Registration</h2><br>';

  html += '<label><b>Full Name</b></label><br><br>';
  html += '<input id="applicantName" placeholder="Enter Full Name"><br><br>';

  html += '<label><b>Email</b></label><br><br>';
  html += '<input type="email" id="applicantEmail" placeholder="Enter Email"><br><br>';

  html += '<label><b>Phone Number</b></label><br><br>';
  html += '<input id="applicantPhone" placeholder="Enter Phone Number"><br><br>';

  html += '<label><b>Gender</b></label><br><br>';
  html += '<select id="applicantGender">';
  html += '<option value="">Select Gender</option>';
  html += '<option>Male</option>';
  html += '<option>Female</option>';
  html += '</select><br><br>';

  html += '<label><b>Date of Birth</b></label><br><br>';
  html += '<input type="date" id="applicantDOB"><br><br>';

  html += '<label><b>Residential Address</b></label><br><br>';
  html += '<textarea id="applicantAddress" placeholder="Enter Residential Address"></textarea><br><br>';

  html += '<label><b>Institution / School</b></label><br><br>';
  html += '<select id="applicantInstitution" onchange="loadApplicantDepartments()"></select><br><br>';

  html += '<label><b>Department</b></label><br><br>';
  html += '<select id="applicantDepartment" onchange="loadApplicantProgrammes()"></select><br><br>';

  html += '<label><b>Programme</b></label><br><br>';
  html += '<select id="applicantProgramme"></select><br><br>';

  html += '<label><b>🔒 Create Password</b></label><br><br>';
  html += '<input type="password" id="applicantPassword" placeholder="Create your login password"><br><br>';

  html += '<label><b>🔒 Confirm Password</b></label><br><br>';
  html += '<input type="password" id="applicantConfirmPassword" placeholder="Re-enter your password"><br><br>';

  html += '<h3>📂 Applicant Documents</h3><br>';
  html += (typeof loadApplicantDocuments === "function" ? loadApplicantDocuments() : "");

  html += '<button onclick="submitPublicApplicant()">💾 Submit Application</button> ';
  html += '<button onclick="window.location.href=\'login.html\'">⬅ Back to Portal</button>';
  html += '</div>';

  document.getElementById("officeContent").innerHTML = html;

  loadApplicantInstitutions();
}

function loadApplicantInstitutions() {
  let select = document.getElementById("applicantInstitution");
  if (!select) return;

  let institutions = JSON.parse(localStorage.getItem("institutionBank")) || [];
  let schools = JSON.parse(localStorage.getItem("schools")) || [];

  let names = [];
  institutions.forEach(function(item) {
    if (item.name) names.push(item.name);
  });
  schools.forEach(function(item) {
    if (item.name && !names.includes(item.name)) names.push(item.name);
  });

  let options = '<option value="">-- Select Institution --</option>';
  names.forEach(function(name) {
    options += '<option value="' + name + '">' + name + '</option>';
  });
  select.innerHTML = options;

  loadApplicantDepartments();
}

function loadApplicantDepartments() {
  let deptSelect = document.getElementById("applicantDepartment");
  if (!deptSelect) return;

  let selectedSchool = document.getElementById("applicantInstitution").value;
  let departments = JSON.parse(localStorage.getItem("departmentBank")) || [];

  let options = '<option value="">-- Select Department --</option>';
  departments.forEach(function(dept) {
    let deptName = dept.name || dept.departmentName || dept;
    let deptSchool = dept.institution || dept.school || "";
    if (!selectedSchool || !deptSchool || deptSchool === selectedSchool) {
      options += '<option value="' + deptName + '">' + deptName + '</option>';
    }
  });
  deptSelect.innerHTML = options;

  loadApplicantProgrammes();
}

function loadApplicantProgrammes() {
  let progSelect = document.getElementById("applicantProgramme");
  if (!progSelect) return;

  let levels = JSON.parse(localStorage.getItem("levelBank")) || [];

  let options = '<option value="">-- Select Programme --</option>';
  let defaults = ["ND (National Diploma)", "HND (Higher National Diploma)", "B.Sc. / Degree", "NCE", "Pre-ND / Remedial"];
  defaults.forEach(function(p) {
    options += '<option value="' + p + '">' + p + '</option>';
  });
  levels.forEach(function(lvl) {
    let name = lvl.name || lvl;
    if (!defaults.includes(name)) {
      options += '<option value="' + name + '">' + name + '</option>';
    }
  });
  progSelect.innerHTML = options;
}

function submitPublicApplicant() {
  let fullName = document.getElementById("applicantName").value.trim();
  let email = document.getElementById("applicantEmail").value.trim().toLowerCase();
  let phone = document.getElementById("applicantPhone").value.trim();
  let gender = document.getElementById("applicantGender").value;
  let dob = document.getElementById("applicantDOB").value;
  let address = document.getElementById("applicantAddress").value.trim();
  let school = document.getElementById("applicantInstitution").value;
  let department = document.getElementById("applicantDepartment").value;
  let programme = document.getElementById("applicantProgramme").value;
  let password = document.getElementById("applicantPassword").value.trim();
  let confirmPassword = document.getElementById("applicantConfirmPassword").value.trim();

  if (!fullName || !email || !school || !department || !password || !confirmPassword) {
    alert("⚠ Please fill in Full Name, Email, Institution, Department, and Password.");
    return;
  }

  if (password.length < 4) {
    alert("⚠ Password must be at least 4 characters long.");
    return;
  }

  if (password !== confirmPassword) {
    alert("⚠ Passwords do not match. Please check and try again.");
    return;
  }

  let applicantBank = JSON.parse(localStorage.getItem("applicantBank")) || [];

  if (applicantBank.find(function(a) { return (a.email || "").toLowerCase() === email; })) {
    alert("⚠ An application with this email already exists.");
    return;
  }

  let applicantId = "APP" + Math.floor(100000 + Math.random() * 900000);

  applicantBank.push({
    applicantId: applicantId,
    fullName: fullName,
    email: email,
    phone: phone,
    gender: gender,
    dob: dob,
    address: address,
    school: school,
    department: department,
    programme: programme,
    password: password,
    status: "Pending",
    createdAt: new Date().toLocaleDateString()
  });

  localStorage.setItem("applicantBank", JSON.stringify(applicantBank));

  let studentAccounts = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  if (!studentAccounts.find(function(s) { return (s.email || "").toLowerCase() === email; })) {
    studentAccounts.push({
      id: Date.now(),
      applicantId: applicantId,
      fullName: fullName,
      email: email,
      phone: phone,
      institution: school,
      department: department,
      level: programme || "Applicant",
      password: password,
      role: "Applicant"
    });
    localStorage.setItem("studentAccounts", JSON.stringify(studentAccounts));
  }

  alert(
    "✅ Application Submitted!\n\n" +
    "Your Application ID is: " + applicantId + "\n" +
    "You can now log in using your Email and Password."
  );

  window.location.href = "student-login.html";
}
