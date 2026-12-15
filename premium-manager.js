/* =========================================
   ASOO EDUCATION PLATFORM
   PREMIUM & SUBSCRIPTION MANAGER - PART 1
========================================= */

const PREMIUM_KEY = "premiumBank";

function getPremiumData() {
  let raw = JSON.parse(localStorage.getItem(PREMIUM_KEY) || "null");
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      schoolPlans: [],
      studentPasses: [],
      accessPins: []
    };
  }
  raw.schoolPlans = raw.schoolPlans || [];
  raw.studentPasses = raw.studentPasses || [];
  raw.accessPins = raw.accessPins || [];
  return raw;
}

function savePremiumData(data) {
  localStorage.setItem(PREMIUM_KEY, JSON.stringify(data));
}

function premSameText(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function isSchoolPremium(schoolName) {
  if (!schoolName) return false;
  let data = getPremiumData();
  let plan = data.schoolPlans.find(function(p) {
    return premSameText(p.school, schoolName) && p.plan === "Premium";
  });
  if (!plan) return false;
  if (plan.expiryDate && new Date(plan.expiryDate) < new Date()) return false;
  return true;
}

function isStudentPremium(student) {
  if (!student) return false;
  let schoolName = student.institution || student.school || "";
  if (isSchoolPremium(schoolName)) return true;

  let data = getPremiumData();
  let pass = data.studentPasses.find(function(p) {
    return (
      (student.email && p.email && premSameText(p.email, student.email)) ||
      (student.studentId && p.studentId && premSameText(p.studentId, student.studentId)) ||
      premSameText(p.fullName, student.fullName)
    ) && p.status === "Active";
  });
  return !!pass;
}

/* =========================================
   SUPER ADMIN: PREMIUM & MONETIZATION PANEL
========================================= */

function premiumManager() {
  let data = getPremiumData();
  let schools = JSON.parse(localStorage.getItem("schools")) || [];
  let institutions = JSON.parse(localStorage.getItem("institutionBank")) || [];

  let allSchoolNames = [];
  schools.forEach(function(s) { if (s.name) allSchoolNames.push(s.name); });
  institutions.forEach(function(i) { if (i.name && !allSchoolNames.includes(i.name)) allSchoolNames.push(i.name); });

  let schoolOptions = '<option value="">-- Select School --</option>';
  allSchoolNames.forEach(function(name) {
    schoolOptions += '<option value="' + name + '">' + name + '</option>';
  });

  let unusedPins = data.accessPins.filter(function(p) { return !p.used; }).length;
  let activePremiumSchools = data.schoolPlans.filter(function(p) { return p.plan === "Premium"; }).length;

  let html = '<div class="card">';
  html += '<h2>⭐ Premium & Subscription Control Center</h2>';
  html += '<p style="color:#666;">Manage school subscriptions, generate student Premium PINs, and unlock VIP features.</p><hr>';

  html += '<div class="stats-grid" style="margin-bottom:20px;">';
  html += '<div class="stat-card"><h2>' + activePremiumSchools + '</h2><p>🏫 Premium Schools</p></div>';
  html += '<div class="stat-card"><h2>' + data.studentPasses.length + '</h2><p>🎓 Premium Students</p></div>';
  html += '<div class="stat-card"><h2>' + unusedPins + '</h2><p>🔑 Available PINs</p></div>';
  html += '</div>';

  /* --- SECTION A: UPGRADE A SCHOOL --- */
  html += '<h3>🏫 1. Upgrade School Subscription Plan</h3><br>';
  html += '<label><b>Select School</b></label><br>';
  html += '<select id="premSchoolSelect">' + schoolOptions + '</select><br><br>';

  html += '<label><b>Subscription Plan</b></label><br>';
  html += '<select id="premPlanType">';
  html += '<option value="Premium">⭐ Premium Pro (Unlimited Students & Exams)</option>';
  html += '<option value="Free">🆓 Free Basic Plan</option>';
  html += '</select><br><br>';

  html += '<label><b>Expiry Date (Optional)</b></label><br>';
  html += '<input type="date" id="premSchoolExpiry"><br><br>';

  html += '<button onclick="saveSchoolSubscription()" style="background:#28a745;color:white;">💾 Update School Plan</button><br><br>';

  if (data.schoolPlans.length > 0) {
    data.schoolPlans.forEach(function(sp, idx) {
      html += '<div style="border:1px solid #ddd;padding:10px;border-radius:8px;margin-bottom:8px;">';
      html += '<b>' + sp.school + '</b> — <span style="color:#003366;font-weight:bold;">' + sp.plan + '</span>';
      if (sp.expiryDate) html += ' (Expires: ' + sp.expiryDate + ')';
      html += ' <button onclick="removeSchoolPlan(' + idx + ')" style="background:red;color:white;padding:4px 8px;font-size:12px;">Remove</button>';
      html += '</div>';
    });
  }

  html += '<hr><br>';

  /* --- SECTION B: GENERATE STUDENT PREMIUM PINS --- */
  html += '<h3>🔑 2. Generate Student Premium Access PINs</h3>';
  html += '<p style="color:#666;">Generate scratch/access PINs for students to unlock Premium Study Library & CBT access.</p><br>';

  html += '<label><b>How many PINs to generate?</b></label><br>';
  html += '<input type="number" id="pinCountInput" value="5" min="1" max="50"><br><br>';

  html += '<label><b>Label / Batch Note (e.g. 2026 First Term Batch)</b></label><br>';
  html += '<input type="text" id="pinBatchNote" placeholder="e.g. NGN 2,000 Exam & Library Pass"><br><br>';

  html += '<button onclick="generatePremiumPins()" style="background:#6f42c1;color:white;">✨ Generate PINs</button><br><br>';

  if (data.accessPins.length > 0) {
    html += '<div style="max-height:240px;overflow-y:auto;border:1px solid #ddd;padding:10px;border-radius:8px;">';
    for (let i = data.accessPins.length - 1; i >= 0; i--) {
      let pinObj = data.accessPins[i];
      html += '<p style="margin:6px 0;border-bottom:1px solid #eee;padding-bottom:6px;">';
      html += '<b>' + pinObj.pin + '</b> — ';
      if (pinObj.used) {
        html += '<span style="color:red;">Used by ' + pinObj.usedBy + '</span>';
      } else {
        html += '<span style="color:green;font-weight:bold;">Available</span> (' + (pinObj.note || "Standard Pass") + ')';
      }
      html += '</p>';
    }
    html += '</div>';
  }

  html += '<br><button onclick="location.reload()">⬅ Dashboard</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}
/* =========================================
   PREMIUM & SUBSCRIPTION MANAGER - PART 2
========================================= */

function saveSchoolSubscription() {
  let school = document.getElementById("premSchoolSelect").value;
  let plan = document.getElementById("premPlanType").value;
  let expiry = document.getElementById("premSchoolExpiry").value;

  if (!school) {
    alert("⚠ Please select a school.");
    return;
  }

  let data = getPremiumData();
  let existing = data.schoolPlans.findIndex(function(p) { return premSameText(p.school, school); });

  let record = {
    school: school,
    plan: plan,
    expiryDate: expiry || "",
    updatedAt: new Date().toLocaleDateString()
  };

  if (existing !== -1) {
    data.schoolPlans[existing] = record;
  } else {
    data.schoolPlans.push(record);
  }

  savePremiumData(data);
  alert("✅ " + school + " updated to " + plan + "!");
  premiumManager();
}

function removeSchoolPlan(index) {
  let data = getPremiumData();
  data.schoolPlans.splice(index, 1);
  savePremiumData(data);
  premiumManager();
}

function generatePremiumPins() {
  let count = Number(document.getElementById("pinCountInput").value) || 1;
  let note = document.getElementById("pinBatchNote").value.trim() || "Premium Student Pass";

  if (count < 1 || count > 50) {
    alert("⚠ Please enter a number between 1 and 50.");
    return;
  }

  let data = getPremiumData();
  for (let i = 0; i < count; i++) {
    let code = "PREM-" + Math.floor(100000 + Math.random() * 900000);
    data.accessPins.push({
      pin: code,
      note: note,
      used: false,
      usedBy: "",
      createdAt: new Date().toLocaleDateString()
    });
  }

  savePremiumData(data);
  alert("✅ Generated " + count + " Premium Access PIN(s)!");
  premiumManager();
}

/* =========================================
   STUDENT PORTAL: PREMIUM STATUS & PIN ACTIVATION
========================================= */

function studentPremiumPortal() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (!student) {
    alert("Please login first.");
    window.location.href = "student-login.html";
    return;
  }

  let active = isStudentPremium(student);
  let schoolName = student.institution || student.school || "";
  let schoolIsPro = isSchoolPremium(schoolName);

  let html = '<div class="card">';
  html += '<h2>⭐ My Premium & VIP Access</h2>';
  html += '<p><b>Student:</b> ' + student.fullName + ' • <b>Institution:</b> ' + schoolName + '</p><hr>';

  if (active) {
    html += '<div style="background:#d4edda;color:#155724;padding:18px;border-radius:10px;border:2px solid #28a745;margin-bottom:15px;">';
    html += '<h3 style="margin-top:0;">🎉 Premium VIP Access Active!</h3>';
    if (schoolIsPro) {
      html += '<p>Your institution (<b>' + schoolName + '</b>) has an active <b>Premium School Subscription</b>. You enjoy full access to all CBT Exams, Study Library notes, and Clearance services!</p>';
    } else {
      html += '<p>Your personal <b>Student Premium Pass</b> is active! You have full VIP access to all CBT Exams, Study Library materials, and Official Result Slips.</p>';
    }
    html += '</div>';
  } else {
    html += '<div style="background:#fff3cd;color:#856404;padding:18px;border-radius:10px;border:2px solid #ffc107;margin-bottom:15px;">';
    html += '<h3 style="margin-top:0;">🔓 Standard Free Account</h3>';
    html += '<p>Activate a <b>Premium Access PIN</b> from your school or platform administrator to unlock full VIP study materials and unlimited CBT exams.</p>';
    html += '</div>';

    html += '<label><b>🔑 Enter Premium Access PIN</b></label><br><br>';
    html += '<input type="text" id="studentPinInput" placeholder="e.g. PREM-123456" style="text-transform:uppercase;"><br><br>';
    html += '<button onclick="activateStudentPremiumPin()" style="background:#28a745;color:white;padding:14px 20px;font-size:16px;">⭐ Activate Premium Now</button> ';
  }

  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}

function activateStudentPremiumPin() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (!student) return;

  let enteredPin = document.getElementById("studentPinInput").value.trim().toUpperCase();
  if (!enteredPin) {
    alert("⚠ Please enter your Premium Access PIN.");
    return;
  }

  let data = getPremiumData();
  let pinObj = data.accessPins.find(function(p) {
    return (p.pin || "").toUpperCase() === enteredPin;
  });

  if (!pinObj) {
    alert("❌ Invalid Premium PIN. Please check the code and try again.");
    return;
  }

  if (pinObj.used) {
    alert("❌ This PIN has already been used.");
    return;
  }

  pinObj.used = true;
  pinObj.usedBy = student.fullName + " (" + (student.email || student.studentId || "") + ")";
  pinObj.usedAt = new Date().toLocaleDateString();

  data.studentPasses.push({
    fullName: student.fullName,
    email: student.email || "",
    studentId: student.studentId || "",
    institution: student.institution || student.school || "",
    pinUsed: enteredPin,
    status: "Active",
    activatedAt: new Date().toLocaleDateString()
  });

  savePremiumData(data);
  alert("🎉 Congratulations! Your Premium VIP Access is now active!");
  studentPremiumPortal();
}
