/* =========================================
   ASOO EDUCATION PLATFORM
   SMART PREMIUM FEATURE GATE
========================================= */

const GATE_SETTING_KEY = "asoo_premium_gate_enabled";

function isPremiumGateEnabled() {
  // Enabled by default ("true") unless Super Admin turns it off
  return localStorage.getItem(GATE_SETTING_KEY) !== "false";
}

function togglePremiumGate() {
  let current = isPremiumGateEnabled();
  localStorage.setItem(GATE_SETTING_KEY, current ? "false" : "true");
  alert(current ? "🔓 Premium Restrictions turned OFF (All features free)." : "🔒 Premium Restrictions turned ON!");
  if (typeof premiumManager === "function") premiumManager();
}

function checkStudentCanAccessFeature(featureName) {
  if (!isPremiumGateEnabled()) return true;

  let student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return true;

  if (typeof isStudentPremium === "function" && isStudentPremium(student)) {
    return true;
  }

  // Allow 1 free trial CBT exam before requiring Premium
  if (featureName === "CBT Exam") {
    let results = JSON.parse(localStorage.getItem("cbtResults")) || [];
    let studentEmail = (student.email || "").trim().toLowerCase();
    let studentName = (student.fullName || "").trim().toLowerCase();

    let takenCount = results.filter(function(r) {
      return (
        (studentEmail && (r.studentEmail || "").trim().toLowerCase() === studentEmail) ||
        (r.student || "").trim().toLowerCase() === studentName
      );
    }).length;

    if (takenCount < 1) {
      return true; // Allow first free exam!
    }
  }

  alert(
    "⭐ PREMIUM VIP FEATURE\n\n" +
    "You have reached the Free Plan limit for " + featureName + ".\n" +
    "Upgrade with a Premium PIN or Bank Transfer to unlock unlimited CBT Exams, Full Study Library, and Student Clearance!"
  );

  if (typeof studentPremiumPortal === "function") {
    studentPremiumPortal();
  }
  return false;
}

// Wrap startTest, openStudentMaterial, and studentClearancePortal automatically
window.addEventListener("load", function() {
  if (typeof startTest === "function") {
    const origStartTest = startTest;
    startTest = function() {
      if (!checkStudentCanAccessFeature("CBT Exam")) return;
      origStartTest();
    };
  }

  if (typeof openStudentMaterial === "function") {
    const origOpenMaterial = openStudentMaterial;
    openStudentMaterial = function(id) {
      if (!checkStudentCanAccessFeature("Study Library Material")) return;
      origOpenMaterial(id);
    };
  }

  if (typeof studentClearancePortal === "function") {
    const origClearance = studentClearancePortal;
    studentClearancePortal = function() {
      if (!checkStudentCanAccessFeature("Student Clearance")) return;
      origClearance();
    };
  }
});
