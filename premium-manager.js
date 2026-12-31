/* =========================================
   ASOO EDUCATION PLATFORM
   PREMIUM & PAYMENT RECEIVING MANAGER - PART 1A
========================================= */

const PREMIUM_KEY = "premiumBank";

function getPremiumData() {
  let raw = JSON.parse(localStorage.getItem(PREMIUM_KEY) || "null");
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ownerPayment: {
        bankName: "",
        accountNumber: "",
        accountName: "",
        schoolPrice: "NGN 15,000 / Term",
        studentPrice: "NGN 2,000 / Term",
        paystackLink: ""
      },
      paymentRequests: [],
      schoolPlans: [],
      studentPasses: [],
      accessPins: []
    };
  }
  raw.ownerPayment = raw.ownerPayment || {
    bankName: "",
    accountNumber: "",
    accountName: "",
    schoolPrice: "NGN 15,000 / Term",
    studentPrice: "NGN 2,000 / Term",
    paystackLink: ""
  };
  raw.paymentRequests = raw.paymentRequests || [];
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
   PREMIUM & PAYMENT RECEIVING MANAGER - PART 1B
========================================= */

function premiumManager() {
  let data = getPremiumData();
  let op = data.ownerPayment;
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
  let pendingRequests = data.paymentRequests.filter(function(r) { return r.status === "Pending"; });
  
  let gateOn = typeof isPremiumGateEnabled === "function" ?
    isPremiumGateEnabled() :
    (localStorage.getItem("asoo_premium_gate_enabled") !== "false");
  
  let gateBoxBg = gateOn ? "#d4edda" : "#f8d7da";
  let gateBoxBorder = gateOn ? "#28a745" : "#dc3545";
  let gateTextColor = gateOn ? "#155724" : "#721c24";
  let gateStatusLabel = gateOn ?
    "🔒 ON (Max 3 students/school, 1 CBT, Library view-only)" :
    "🔓 OFF (All features open for free)";
  let gateBtnLabel = gateOn ?
    "🔓 Turn Free Plan Limits OFF" :
    "🔒 Turn Free Plan Limits ON";
  let gateBtnColor = gateOn ? "#dc3545" : "#28a745";
  
  let html = '<div class="card">';
  html += '<h2>⭐ Premium, Subscriptions & Your Receiving Account</h2>';
  html += '<p style="color:#666;">Set your bank account details to receive subscription payments from schools & students.</p><hr>';
  
  html += '<div style="background:' + gateBoxBg + ';border:2px solid ' + gateBoxBorder + ';color:' + gateTextColor + ';padding:14px;border-radius:10px;margin-bottom:18px;">';
  html += '<p style="margin:0 0 10px 0;"><b>Free Plan Restrictions:</b> ' + gateStatusLabel + '</p>';
  html += '<button onclick="togglePremiumGate()" style="background:' + gateBtnColor + ';color:white;">' + gateBtnLabel + '</button>';
  html += '</div>';
  
  html += '<div class="stats-grid" style="margin-bottom:20px;">';
  html += '<div class="stat-card"><h2>' + pendingRequests.length + '</h2><p>🔔 Pending Payments</p></div>';
  html += '<div class="stat-card"><h2>' + activePremiumSchools + '</h2><p>🏫 Premium Schools</p></div>';
  html += '<div class="stat-card"><h2>' + data.studentPasses.length + '</h2><p>🎓 Premium Students</p></div>';
  html += '<div class="stat-card"><h2>' + unusedPins + '</h2><p>🔑 Unused PINs</p></div>';
  html += '</div>';
  
  if (pendingRequests.length > 0) {
    html += '<div style="background:#fff3cd;border:2px solid #ffc107;padding:15px;border-radius:10px;margin-bottom:20px;">';
    html += '<h3 style="margin-top:0;color:#856404;">🔔 Incoming Subscription Payments to Verify (' + pendingRequests.length + ')</h3>';
    data.paymentRequests.forEach(function(req, idx) {
      if (req.status !== "Pending") return;
      html += '<div style="background:white;border:1px solid #ddd;padding:12px;border-radius:8px;margin-bottom:10px;">';
      html += '<p><b>Type:</b> ' + req.type + ' • <b>From:</b> ' + req.payerName + ' (' + req.school + ')</p>';
      html += '<p><b>Sender Name:</b> ' + req.senderName + ' • <b>Ref/Teller:</b> ' + req.reference + '</p>';
      html += '<p><b>Amount Paid:</b> ' + req.amount + ' • <b>Date:</b> ' + req.date + '</p>';
      html += '<button onclick="approvePremiumPayment(' + idx + ')" style="background:#28a745;color:white;">✅ Confirm Payment & Activate</button> ';
      html += '<button onclick="rejectPremiumPayment(' + idx + ')" style="background:#dc3545;color:white;">❌ Reject</button>';
      html += '</div>';
    });
    html += '</div>';
  }
  
  html += '<h3>💳 1. Your Receiving Account Details (Platform Owner)</h3>';
  html += '<p style="color:#666;">Schools and students will see these details when paying you for Premium.</p><br>';
  
  html += '<label><b>Your Bank Name</b></label><br>';
  html += '<input type="text" id="ownerBankName" value="' + (op.bankName || "") + '" placeholder="e.g. GTBank, Access Bank, OPay, Moniepoint"><br><br>';
  
  html += '<label><b>Your Account Number</b></label><br>';
  html += '<input type="text" id="ownerAccountNumber" value="' + (op.accountNumber || "") + '" placeholder="e.g. 0123456789"><br><br>';
  
  html += '<label><b>Your Account Name</b></label><br>';
  html += '<input type="text" id="ownerAccountName" value="' + (op.accountName || "") + '" placeholder="e.g. ASOO Education Technologies"><br><br>';
  
  html += '<label><b>School Subscription Price Display</b></label><br>';
  html += '<input type="text" id="ownerSchoolPrice" value="' + (op.schoolPrice || "NGN 15,000 / Term") + '" placeholder="e.g. NGN 15,000 / Term or $20 / Term"><br><br>';
  
  html += '<label><b>Student VIP Pass Price Display</b></label><br>';
  html += '<input type="text" id="ownerStudentPrice" value="' + (op.studentPrice || "NGN 2,000 / Term") + '" placeholder="e.g. NGN 2,000 / Term or $3 / Term"><br><br>';
  
  html += '<label><b>Online Payment Link (Optional — Paystack / Flutterwave / Stripe URL)</b></label><br>';
  html += '<input type="text" id="ownerPaystackLink" value="' + (op.paystackLink || "") + '" placeholder="https://paystack.com..."><br><br>';
  
  html += '<button onclick="saveOwnerPaymentSettings()" style="background:#003366;color:white;">💾 Save My Receiving Account</button>';
  html += '<hr><br>';
  
  html += '<h3>🏫 2. Upgrade School Subscription Plan</h3><br>';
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
  
  html += '<h3>🔑 3. Generate Student Premium Access PINs</h3><br>';
  html += '<label><b>How many PINs to generate?</b></label><br>';
  html += '<input type="number" id="pinCountInput" value="5" min="1" max="50"><br><br>';
  html += '<label><b>Label / Batch Note</b></label><br>';
  html += '<input type="text" id="pinBatchNote" placeholder="e.g. 2026 First Term Batch"><br><br>';
  html += '<button onclick="generatePremiumPins()" style="background:#6f42c1;color:white;">✨ Generate PINs</button><br><br>';
  
  if (data.accessPins.length > 0) {
    html += '<div style="max-height:220px;overflow-y:auto;border:1px solid #ddd;padding:10px;border-radius:8px;">';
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
   PREMIUM & PAYMENT RECEIVING MANAGER - PART 2A
========================================= */

function saveOwnerPaymentSettings() {
  let data = getPremiumData();
  data.ownerPayment = {
    bankName: document.getElementById("ownerBankName").value.trim(),
    accountNumber: document.getElementById("ownerAccountNumber").value.trim(),
    accountName: document.getElementById("ownerAccountName").value.trim(),
    schoolPrice: document.getElementById("ownerSchoolPrice").value.trim() || "NGN 15,000 / Term",
    studentPrice: document.getElementById("ownerStudentPrice").value.trim() || "NGN 2,000 / Term",
    paystackLink: document.getElementById("ownerPaystackLink").value.trim()
  };
  
  let premJson = JSON.stringify(data);
  localStorage.setItem(PREMIUM_KEY, premJson);
  
  function done() {
    alert("✅ Your receiving account details have been saved!");
    premiumManager();
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("premiumBank").set({
      data: premJson,
      updatedAt: new Date().toISOString()
    }).then(done).catch(function(err) {
      alert("Cloud save failed: " + err.message);
    });
  } else {
    done();
  }
}
function approvePremiumPayment(idx) {
  let data = getPremiumData();
  let req = data.paymentRequests[idx];
  if (!req) return;

  req.status = "Approved";
  req.approvedAt = new Date().toLocaleDateString();

  if (req.type === "School Subscription") {
    let existing = data.schoolPlans.findIndex(function(p) { return premSameText(p.school, req.school); });
    let planRecord = {
      school: req.school,
      plan: "Premium",
      expiryDate: "",
      updatedAt: new Date().toLocaleDateString()
    };
    if (existing !== -1) data.schoolPlans[existing] = planRecord;
    else data.schoolPlans.push(planRecord);
  } else {
    data.studentPasses.push({
      fullName: req.payerName,
      email: req.payerEmail || "",
      studentId: req.studentId || "",
      institution: req.school || "",
      pinUsed: "TRANSFER-" + req.reference,
      status: "Active",
      activatedAt: new Date().toLocaleDateString()
    });
  }

  savePremiumData(data);
  alert("✅ Payment verified and Premium access activated!");
  premiumManager();
}

function rejectPremiumPayment(idx) {
  let data = getPremiumData();
  if (!data.paymentRequests[idx]) return;
  data.paymentRequests[idx].status = "Rejected";
  savePremiumData(data);
  alert("❌ Payment request rejected.");
  premiumManager();
}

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

  if (existing !== -1) data.schoolPlans[existing] = record;
  else data.schoolPlans.push(record);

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
   PREMIUM & PAYMENT RECEIVING MANAGER - PART 2B
========================================= */

function renderStudentPremiumView(student, data) {
  let op = data.ownerPayment || {};
  let active = isStudentPremium(student);
  let schoolName = student.institution || student.school || "";
  let schoolIsPro = isSchoolPremium(schoolName);
  
  let html = '<div class="card">';
  html += '<h2>⭐ My Student VIP Access</h2>';
  html += '<p><b>Student:</b> ' + student.fullName + ' • <b>Institution:</b> ' + schoolName + '</p><hr>';
  
  if (active) {
    html += '<div style="background:#d4edda;color:#155724;padding:18px;border-radius:10px;border:2px solid #28a745;margin-bottom:15px;">';
    html += '<h3 style="margin-top:0;">🎉 Student VIP Access Active!</h3>';
    if (schoolIsPro) {
      html += '<p>Your institution (<b>' + schoolName + '</b>) covers VIP access for all enrolled students.</p>';
    } else {
      html += '<p>Your personal <b>Student VIP Pass</b> is active! You enjoy unlimited Practice CBT, Study Library, and Student Clearance.</p>';
    }
    html += '</div>';
  } else {
    html += '<div style="background:#fff3cd;color:#856404;padding:15px;border-radius:10px;border:2px solid #ffc107;margin-bottom:15px;">';
    html += '<h3 style="margin-top:0;">🔓 Upgrade to Student VIP Pass</h3>';
    html += '<p><b>Student VIP Fee:</b> ' + (op.studentPrice || "NGN 2,000 / Term") + '</p>';
    html += '<small>Unlocks unlimited Practice CBT, full Study Library access, and Student Clearance.</small>';
    html += '</div>';
    
    html += '<div style="background:#f8f9fa;border:2px solid #003366;padding:15px;border-radius:10px;margin-bottom:15px;">';
    html += '<h3 style="margin-top:0;color:#003366;">🏦 Option A: Pay via Bank Transfer</h3>';
    if (op.bankName && op.accountNumber) {
      html += '<p><b>Bank Name:</b> ' + op.bankName + '</p>';
      html += '<p><b>Account Number:</b> <span style="font-size:18px;font-weight:bold;color:#003366;">' + op.accountNumber + '</span></p>';
      html += '<p><b>Account Name:</b> ' + (op.accountName || "") + '</p>';
    } else {
      html += '<p style="color:#666;">Platform receiving bank account is not set yet. Please contact the platform administrator.</p>';
    }
    
    if (op.paystackLink) {
      html += '<br><a href="' + op.paystackLink + '" target="_blank" style="display:inline-block;background:#0ba4db;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">💳 Pay Online Now (Card / Transfer)</a><br>';
    }
    
    html += '<hr><h4>📤 Submit Payment Proof After Transfer</h4>';
    html += '<input type="hidden" id="premPayType" value="Student VIP Pass">';
    html += '<input type="text" id="premSenderName" placeholder="Account Name Used to Send Money"><br><br>';
    html += '<input type="text" id="premPayRef" placeholder="Transaction Reference / Receipt No"><br><br>';
    html += '<button onclick="submitPremiumPaymentProof()" style="background:#003366;color:white;">✅ Submit VIP Payment Proof</button>';
    html += '</div>';
    
    html += '<div style="background:#f8f9fa;border:1px solid #ddd;padding:15px;border-radius:10px;margin-bottom:15px;">';
    html += '<h3 style="margin-top:0;">🔑 Option B: Already Have a VIP PIN?</h3>';
    html += '<input type="text" id="studentPinInput" placeholder="e.g. PREM-123456" style="text-transform:uppercase;"><br><br>';
    html += '<button onclick="activateStudentPremiumPin()" style="background:#28a745;color:white;">⭐ Activate PIN Now</button>';
    html += '</div>';
  }
  
  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function studentPremiumPortal() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (!student) {
    alert("Please login first.");
    window.location.href = "student-login.html";
    return;
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("premiumBank").get().then(function(doc) {
      if (doc.exists && doc.data().data) {
        localStorage.setItem(PREMIUM_KEY, doc.data().data);
      }
      renderStudentPremiumView(student, getPremiumData());
    }).catch(function() {
      renderStudentPremiumView(student, getPremiumData());
    });
  } else {
    renderStudentPremiumView(student, getPremiumData());
  }
}

function submitPremiumPaymentProof() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (!student) return;

  let payType = document.getElementById("premPayType").value;
  let senderName = document.getElementById("premSenderName").value.trim();
  let reference = document.getElementById("premPayRef").value.trim();

  if (!senderName || !reference) {
    alert("⚠ Please enter the Sender Name and Transaction Reference.");
    return;
  }

  let data = getPremiumData();
  let op = data.ownerPayment || {};
  let amountLabel = payType === "School Subscription" ? (op.schoolPrice || "School Plan") : (op.studentPrice || "Student Pass");

  data.paymentRequests.push({
    type: payType,
    payerName: student.fullName,
    payerEmail: student.email || "",
    studentId: student.studentId || "",
    school: student.institution || student.school || "Individual",
    senderName: senderName,
    reference: reference,
    amount: amountLabel,
    status: "Pending",
    date: new Date().toLocaleDateString()
  });

  savePremiumData(data);
  alert("✅ Payment proof submitted! Once confirmed by the administrator, your Premium access will activate automatically.");
  studentPremiumPortal();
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

/* =========================================
   SCHOOL ADMIN SUBSCRIPTION UPGRADE PORTAL
========================================= */

function schoolSubscriptionPortal() {
  if (typeof isSuperAdmin === "function" && isSuperAdmin()) {
    alert("You are signed in as Developer Admin. Use ⭐ Premium Plans to manage subscriptions.");
    return;
  }
  
  let schoolName = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (!schoolName) {
    alert("⚠ School session not detected. Please sign in via School Admin Login.");
    return;
  }
  
  function renderView(data) {
    let op = data.ownerPayment || {};
    let isPro = isSchoolPremium(schoolName);
    let allStudents = JSON.parse(localStorage.getItem("studentAccounts")) || [];
    let schoolStudents = allStudents.filter(function(s) {
      return (s.institution || s.school || "").trim().toLowerCase() === schoolName.toLowerCase();
    });
    let maxFree = typeof FREE_SCHOOL_STUDENT_LIMIT === "number" ? FREE_SCHOOL_STUDENT_LIMIT : 3;
    
    let banner = typeof buildSchoolBrandBanner === "function" ?
      buildSchoolBrandBanner(schoolName, "School Plan & Capacity Management") :
      "";
    
    let html = '<div class="card">' + banner;
    html += '<h2>⭐ School Subscription Upgrade</h2>';
    html += '<p><b>Institution:</b> ' + schoolName + ' • <b>Enrolled Students:</b> ' + schoolStudents.length + (isPro ? ' (Unlimited Plan)' : ' / ' + maxFree + ' Free Seats') + '</p><hr>';
    
    if (isPro) {
      html += '<div style="background:#d4edda;color:#155724;padding:18px;border-radius:10px;border:2px solid #28a745;margin-bottom:15px;">';
      html += '<h3 style="margin-top:0;">🎉 School Premium Pro Active!</h3>';
      html += '<p><b>' + schoolName + '</b> has unlimited student admissions, unlimited Practice CBT exams, full Study Library access, and Student Clearance for all students.</p>';
      html += '</div>';
    } else {
      html += '<div style="background:#fff3cd;color:#856404;padding:15px;border-radius:10px;border:2px solid #ffc107;margin-bottom:15px;">';
      html += '<h3 style="margin-top:0;">🔓 Unlock Unlimited Students & Full School Features</h3>';
      html += '<p><b>School Subscription Fee:</b> ' + (op.schoolPrice || "NGN 15,000 / Term") + '</p>';
      html += '<small>Free Trial allows up to ' + maxFree + ' admitted students. Upgrade to remove the student cap and unlock VIP features for your entire school.</small>';
      html += '</div>';
      
      html += '<div style="background:#f8f9fa;border:2px solid #003366;padding:15px;border-radius:10px;margin-bottom:15px;">';
      html += '<h3 style="margin-top:0;color:#003366;">🏦 Option A: Pay via Bank Transfer</h3>';
      if (op.bankName && op.accountNumber) {
        html += '<p><b>Bank Name:</b> ' + op.bankName + '</p>';
        html += '<p><b>Account Number:</b> <span style="font-size:18px;font-weight:bold;color:#003366;">' + op.accountNumber + '</span></p>';
        html += '<p><b>Account Name:</b> ' + (op.accountName || "") + '</p>';
      } else {
        html += '<p style="color:#666;">Platform receiving bank account is not configured yet. Please contact the Developer Admin.</p>';
      }
      
      if (op.paystackLink) {
        html += '<br><a href="' + op.paystackLink + '" target="_blank" style="display:inline-block;background:#0ba4db;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">💳 Pay School Subscription Online</a><br>';
      }
      
      html += '<hr><h4>📤 Submit School Payment Proof</h4>';
      html += '<input type="text" id="schPremSenderName" placeholder="Account Name Used to Send Transfer"><br><br>';
      html += '<input type="text" id="schPremPayRef" placeholder="Transaction Reference / Receipt No"><br><br>';
      html += '<button onclick="submitSchoolSubscriptionProof()" style="background:#003366;color:white;">✅ Submit School Subscription Payment</button>';
      html += '</div>';
      
      html += '<div style="background:#f8f9fa;border:1px solid #ddd;padding:15px;border-radius:10px;margin-bottom:15px;">';
      html += '<h3 style="margin-top:0;">🔑 Option B: Already Have a School Premium PIN?</h3>';
      html += '<input type="text" id="schoolPinInput" placeholder="e.g. PREM-123456" style="text-transform:uppercase;"><br><br>';
      html += '<button onclick="activateSchoolPremiumPin()" style="background:#28a745;color:white;">⭐ Activate School PIN Now</button>';
      html += '</div>';
    }
    
    html += '<button onclick="location.reload()">🏠 Dashboard</button>';
    html += '</div>';
    document.getElementById("app").innerHTML = html;
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(PREMIUM_KEY).get().then(function(doc) {
      if (doc.exists && doc.data().data) {
        localStorage.setItem(PREMIUM_KEY, doc.data().data);
      }
      renderView(getPremiumData());
    }).catch(function() {
      renderView(getPremiumData());
    });
  } else {
    renderView(getPremiumData());
  }
}

function submitSchoolSubscriptionProof() {
  let schoolName = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  let adminInfo = JSON.parse(localStorage.getItem("loggedInSchoolAdmin") || "{}");
  if (!schoolName) return;
  
  let senderName = document.getElementById("schPremSenderName").value.trim();
  let reference = document.getElementById("schPremPayRef").value.trim();
  
  if (!senderName || !reference) {
    alert("⚠ Please enter the Sender Account Name and Transaction Reference.");
    return;
  }
  
  let data = getPremiumData();
  let op = data.ownerPayment || {};
  
  data.paymentRequests.push({
    type: "School Subscription",
    payerName: adminInfo.adminName || schoolName,
    payerEmail: adminInfo.adminEmail || "",
    studentId: adminInfo.schoolId || "",
    school: schoolName,
    senderName: senderName,
    reference: reference,
    amount: op.schoolPrice || "NGN 15,000 / Term",
    status: "Pending",
    date: new Date().toLocaleDateString()
  });
  
  let premJson = JSON.stringify(data);
  localStorage.setItem(PREMIUM_KEY, premJson);
  
  function activateSchoolPremiumPin() {
  let schoolName = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  let adminInfo = JSON.parse(localStorage.getItem("loggedInSchoolAdmin") || "{}");
  if (!schoolName) return;
  
  let enteredPin = document.getElementById("schoolPinInput").value.trim().toUpperCase();
  if (!enteredPin) {
    alert("⚠ Please enter your School Premium PIN.");
    return;
  }
  
  function applyPinActivation() {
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
    pinObj.usedBy = schoolName + " (" + (adminInfo.adminEmail || adminInfo.schoolId || "School Admin") + ")";
    pinObj.usedAt = new Date().toLocaleDateString();
    
    data.schoolPlans.push({
      school: schoolName,
      institution: schoolName,
      schoolId: adminInfo.schoolId || "",
      plan: "School Premium Pro",
      pinUsed: enteredPin,
      status: "Active",
      activatedAt: new Date().toLocaleDateString()
    });
    
    let premJson = JSON.stringify(data);
    localStorage.setItem(PREMIUM_KEY, premJson);
    
    function finishPin() {
      alert("🎉 " + schoolName + " is now upgraded to School Premium Pro with unlimited student capacity!");
      schoolSubscriptionPortal();
    }
    
    if (typeof asooDb !== "undefined" && asooDb) {
      asooDb.collection("asoo_platform_data").doc(PREMIUM_KEY).set({
        data: premJson,
        updatedAt: new Date().toISOString()
      }).then(finishPin).catch(function() { finishPin(); });
    } else {
      finishPin();
    }
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(PREMIUM_KEY).get().then(function(doc) {
      if (doc.exists && doc.data().data) {
        localStorage.setItem(PREMIUM_KEY, doc.data().data);
      }
      applyPinActivation();
    }).catch(function() {
      applyPinActivation();
    });
  } else {
    applyPinActivation();
  }
}
  
  function done() {
    alert("✅ School Subscription payment proof submitted! Once confirmed by the Developer Admin, unlimited student capacity unlocks automatically.");
    schoolSubscriptionPortal();
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(PREMIUM_KEY).set({
      data: premJson,
      updatedAt: new Date().toISOString()
    }).then(done).catch(function() { done(); });
  } else {
    done();
  }
}
window.addEventListener("load", function() {
  var appRoot = document.getElementById("app");
  if (!appRoot) return;
  var obs = new MutationObserver(function() {
    var bankInp = document.getElementById("ownerBankName");
    if (!bankInp || document.getElementById("devBankSummaryBox")) return;
    
    var data = typeof getPremiumData === "function" ? getPremiumData() : {};
    var op = data.ownerPayment || {};
    if (!op.bankName && !op.accountNumber) return;
    
    var box = document.createElement("div");
    box.id = "devBankSummaryBox";
    box.style.cssText = "background:#eef4fb;border:1px solid #003366;padding:12px;border-radius:8px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;";
    box.innerHTML =
      '<div><b>🏦 Saved Receiving Account:</b> ' + op.bankName + ' • <b>' + op.accountNumber + '</b> (' + (op.accountName || "") + ')</div>' +
      '<button type="button" onclick="document.getElementById(\'ownerBankName\').focus();document.getElementById(\'ownerBankName\').select();" style="background:#003366;color:white;padding:8px 12px;flex-shrink:0;">✏ Edit</button>';
    bankInp.parentNode.insertBefore(box, bankInp.previousElementSibling || bankInp);
  });
  obs.observe(appRoot, { childList: true, subtree: true });
});

/* =========================================
   DUAL PIN GENERATOR (STUDENT VIP VS SCHOOL PRO)
========================================= */

function generateTypedAccessPin() {
  let typeEl = document.getElementById("devPinTypeSelect");
  let schEl = document.getElementById("devPinTargetSchool");
  let pinType = typeEl ? typeEl.value : "Student VIP Pass";
  let targetSchool = (pinType === "School Premium Pro" && schEl) ? schEl.value.trim() : "";
  
  let prefix = pinType === "School Premium Pro" ? "SCH-" : "VIP-";
  let code = prefix + Math.floor(100000 + Math.random() * 900000);
  
  let data = getPremiumData();
  data.accessPins.push({
    pin: code,
    pinType: pinType,
    targetSchool: targetSchool,
    used: false,
    usedBy: "",
    createdAt: new Date().toLocaleDateString()
  });
  
  let premJson = JSON.stringify(data);
  localStorage.setItem(PREMIUM_KEY, premJson);
  
  function done() {
    let forLabel = targetSchool ? " for " + targetSchool : " (Any " + (pinType === "School Premium Pro" ? "School" : "Student") + ")";
    alert("✅ Generated " + pinType + " PIN" + forLabel + ":\n\n" + code);
    if (typeof premiumManager === "function") premiumManager();
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(PREMIUM_KEY).set({
      data: premJson,
      updatedAt: new Date().toISOString()
    }).then(done).catch(function() { done(); });
  } else {
    done();
  }
}

function toggleDevPinSchoolDropdown() {
  let typeEl = document.getElementById("devPinTypeSelect");
  let wrap = document.getElementById("devPinSchoolWrap");
  if (!typeEl || !wrap) return;
  wrap.style.display = typeEl.value === "School Premium Pro" ? "block" : "none";
}

// Upgrade School PIN redemption to require a School Premium Pro PIN (and check targetSchool if bound)
window.activateSchoolPremiumPin = function() {
  let schoolName = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  let adminInfo = JSON.parse(localStorage.getItem("loggedInSchoolAdmin") || "{}");
  if (!schoolName) return;
  
  let enteredPin = (document.getElementById("schoolPinInput").value || "").trim().toUpperCase();
  if (!enteredPin) {
    alert("⚠ Please enter your School Premium PIN.");
    return;
  }
  
  function applyPin() {
    let data = getPremiumData();
    let pinObj = data.accessPins.find(function(p) {
      return (p.pin || "").toUpperCase() === enteredPin;
    });
    
    if (!pinObj) {
      alert("❌ Invalid PIN. Please check the code and try again.");
      return;
    }
    if (pinObj.used) {
      alert("❌ This PIN has already been used.");
      return;
    }
    if (pinObj.pinType === "Student VIP Pass" || enteredPin.indexOf("VIP-") === 0) {
      alert("❌ This is a Student VIP PIN. Please enter a School Premium Pro PIN (SCH-XXXXXX or PREM-XXXXXX).");
      return;
    }
    if (pinObj.targetSchool && pinObj.targetSchool.trim().toLowerCase() !== schoolName.toLowerCase()) {
      alert("❌ This School PIN was issued specifically for " + pinObj.targetSchool + ".");
      return;
    }
    
    pinObj.used = true;
    pinObj.usedBy = schoolName + " (" + (adminInfo.adminEmail || adminInfo.schoolId || "School Admin") + ")";
    pinObj.usedAt = new Date().toLocaleDateString();
    
    data.schoolPlans.push({
      school: schoolName,
      institution: schoolName,
      schoolId: adminInfo.schoolId || "",
      plan: "School Premium Pro",
      pinUsed: enteredPin,
      status: "Active",
      activatedAt: new Date().toLocaleDateString()
    });
    
    let premJson = JSON.stringify(data);
    localStorage.setItem(PREMIUM_KEY, premJson);
    
    function finishPin() {
      alert("🎉 " + schoolName + " is now upgraded to School Premium Pro!");
      schoolSubscriptionPortal();
    }
    
    if (typeof asooDb !== "undefined" && asooDb) {
      asooDb.collection("asoo_platform_data").doc(PREMIUM_KEY).set({
        data: premJson,
        updatedAt: new Date().toISOString()
      }).then(finishPin).catch(function() { finishPin(); });
    } else {
      finishPin();
    }
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(PREMIUM_KEY).get().then(function(doc) {
      if (doc.exists && doc.data().data) localStorage.setItem(PREMIUM_KEY, doc.data().data);
      applyPin();
    }).catch(function() { applyPin(); });
  } else {
    applyPin();
  }
};

// Inject Dual PIN Selector (Student vs School + School Dropdown) into Developer Admin ⭐ Premium Plans
(function injectDualPinBox() {
  function mountBox() {
    var appEl = document.getElementById("app");
    if (!appEl || !document.getElementById("ownerBankName")) return;
    if (document.getElementById("dualPinGeneratorBox")) return;
    
    var schools = (JSON.parse(localStorage.getItem("schools")) || []).filter(function(s) {
      return s && s.status === "Approved";
    });
    var schOpts = '<option value="">-- Any School (Open School PIN) --</option>';
    schools.forEach(function(s) {
      schOpts += '<option value="' + s.name + '">' + s.name + '</option>';
    });
    
    var box = document.createElement("div");
    box.id = "dualPinGeneratorBox";
    box.style.cssText = "background:#f0f7ff;border:2px solid #003366;padding:15px;border-radius:10px;margin:15px 0;";
    box.innerHTML =
      '<h3 style="margin-top:0;color:#003366;">🔑 Generate Access PIN (Student VIP or School Pro)</h3>' +
      '<label><b>Select PIN Category</b></label><br>' +
      '<select id="devPinTypeSelect" onchange="toggleDevPinSchoolDropdown()">' +
      '<option value="Student VIP Pass">🎓 Student VIP Pass (VIP-XXXXXX)</option>' +
      '<option value="School Premium Pro">🏫 School Premium Pro (SCH-XXXXXX)</option>' +
      '</select><br><br>' +
      '<div id="devPinSchoolWrap" style="display:none;margin-bottom:12px;">' +
      '<label><b>Assign to Specific School (Optional)</b></label><br>' +
      '<select id="devPinTargetSchool">' + schOpts + '</select>' +
      '</div>' +
      '<button type="button" onclick="generateTypedAccessPin()" style="background:#003366;color:white;">⚡ Generate Selected PIN</button>';
    
    var card = appEl.querySelector(".card");
    if (card) card.appendChild(box);
  }
  
  var obs = new MutationObserver(mountBox);
  if (document.body) obs.observe(document.body, { childList: true, subtree: true });
})();
/* =========================================
   EXAMINATION SCRATCH-CARD PIN GENERATOR (EXM-XXXXXX)
========================================= */

window.generateAccessPins = function() {
  let countEl = document.getElementById("pinCountInput");
  let noteEl = document.getElementById("pinBatchNote");
  let count = Math.min(50, Math.max(1, Number(countEl ? countEl.value : 1) || 1));
  let note = (noteEl ? noteEl.value : "").trim() || "Official Examination PIN";
  
  let data = getPremiumData();
  let created = [];
  for (let i = 0; i < count; i++) {
    let code = "EXM-" + Math.floor(100000 + Math.random() * 900000);
    data.accessPins.push({
      pin: code,
      pinType: "Examination Scratch Card",
      batchNote: note,
      used: false,
      usedBy: "",
      createdAt: new Date().toLocaleDateString()
    });
    created.push(code);
  }
  
  let premJson = JSON.stringify(data);
  localStorage.setItem(PREMIUM_KEY, premJson);
  
  function done() {
    alert("✅ Generated " + created.length + " Examination Scratch-Card PIN(s):\n\n" + created.join("\n"));
    if (typeof premiumManager === "function") premiumManager();
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(PREMIUM_KEY).set({
      data: premJson,
      updatedAt: new Date().toISOString()
    }).then(done).catch(function() { done(); });
  } else {
    done();
  }
};

(function relabelSection3ToExamPins() {
  var obs = new MutationObserver(function() {
    var appEl = document.getElementById("app");
    if (!appEl) return;
    var headings = appEl.querySelectorAll("h3");
    headings.forEach(function(h) {
      if ((h.textContent || "").indexOf("Generate Student Premium Access PINs") !== -1) {
        h.textContent = "🔑 3. Generate Examination Scratch-Card PINs (EXM-XXXXXX)";
      }
    });
  });
  if (document.body) obs.observe(document.body, { childList: true, subtree: true });
})();

// Wire the purple "✨ Generate PINs" button in Section 3 to generate EXM-XXXXXX Examination Scratch-Card PINs
(function hookExamPinButton() {
  var obs = new MutationObserver(function() {
    var appEl = document.getElementById("app");
    if (!appEl) return;
    var btns = appEl.querySelectorAll("button");
    btns.forEach(function(b) {
      if ((b.textContent || "").indexOf("Generate PINs") !== -1 && b.getAttribute("data-exm-wired") !== "1") {
        b.setAttribute("data-exm-wired", "1");
        b.removeAttribute("onclick");
        b.addEventListener("click", function(e) {
          e.preventDefault();
          e.stopPropagation();
          var inputs = appEl.querySelectorAll("input");
          var count = 1;
          var note = "Official Examination Scratch Card";
          inputs.forEach(function(inp) {
            if (inp.type === "number" && Number(inp.value) > 0) count = Math.min(50, Number(inp.value));
            if ((inp.placeholder || "").toLowerCase().indexOf("batch") !== -1 && inp.value.trim()) note = inp.value.trim();
          });

          var data = getPremiumData();
          var created = [];
          for (var i = 0; i < count; i++) {
            var code = "EXM-" + Math.floor(100000 + Math.random() * 900000);
            data.accessPins.push({
              pin: code,
              pinType: "Examination Scratch Card",
              batchNote: note,
              used: false,
              usedBy: "",
              createdAt: new Date().toLocaleDateString()
            });
            created.push(code);
          }

          var premJson = JSON.stringify(data);
          localStorage.setItem(PREMIUM_KEY, premJson);
          function done() {
            alert("✅ Generated " + created.length + " Examination Scratch-Card PIN(s):\n\n" + created.join("\n"));
            if (typeof premiumManager === "function") premiumManager();
          }
          if (typeof asooDb !== "undefined" && asooDb) {
            asooDb.collection("asoo_platform_data").doc(PREMIUM_KEY).set({
              data: premJson,
              updatedAt: new Date().toISOString()
            }).then(done).catch(function() { done(); });
          } else {
            done();
          }
        }, true);
      }
    });
  });
  if (document.body) obs.observe(document.body, { childList: true, subtree: true });
})();
