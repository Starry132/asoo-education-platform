/* =========================================
   ASOO EDUCATION PLATFORM
   SMART PREMIUM FEATURE GATE
   Free Plan: Max 3 Students per School,
   1 CBT Exam per Student, Library View-Only
========================================= */

const GATE_SETTING_KEY = "asoo_premium_gate_enabled";
const FREE_SCHOOL_STUDENT_LIMIT = 3;
const FREE_STUDENT_CBT_LIMIT = 1;

function isPremiumGateEnabled() {
  return localStorage.getItem(GATE_SETTING_KEY) !== "false";
}

function togglePremiumGate() {
  let current = isPremiumGateEnabled();
  localStorage.setItem(GATE_SETTING_KEY, current ? "false" : "true");
  alert(current ? "🔓 Premium Restrictions turned OFF (All features free)." : "🔒 Premium Restrictions turned ON!");
  if (typeof premiumManager === "function") premiumManager();
}

function schoolHasRoomForAnotherStudent(schoolName) {
  if (!isPremiumGateEnabled()) return true;
  if (!schoolName) return true;
  if (typeof isSchoolPremium === "function" && isSchoolPremium(schoolName)) {
    return true;
  }
  
  let target = schoolName.trim().toLowerCase();
  let students = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let currentCount = students.filter(function(s) {
    return (s.institution || s.school || "").trim().toLowerCase() === target;
  }).length;
  
  if (currentCount >= FREE_SCHOOL_STUDENT_LIMIT) {
    alert(
      "🔒 FREE PLAN LIMIT REACHED\n\n" +
      schoolName + " already has " + currentCount + " of " + FREE_SCHOOL_STUDENT_LIMIT + " allowed students on the Free Plan.\n" +
      "Upgrade this school to Premium to add or approve more students."
    );
    return false;
  }
  return true;
}

function checkStudentCanAccessFeature(featureName) {
  if (!isPremiumGateEnabled()) return true;
  
  let student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return true;
  
  if (typeof isStudentPremium === "function" && isStudentPremium(student)) {
    return true;
  }
  
  // Library: Free students can see titles in the list, zero access to open any material
  if (featureName === "Study Library Material") {
    alert(
      "🔒 STUDY LIBRARY LOCKED (FREE PLAN)\n\n" +
      "You can view available titles on the Free Plan, but opening materials requires Premium VIP Access."
    );
    if (typeof studentPremiumPortal === "function") {
      studentPremiumPortal();
    }
    return false;
  }
  
  // CBT Exam: 1 exam total on Free Plan, blocked after that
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
    
    if (takenCount < FREE_STUDENT_CBT_LIMIT) {
      return true;
    }
  }
  
  alert(
    "⭐ PREMIUM VIP FEATURE\n\n" +
    "You have reached the Free Plan limit for " + featureName + ".\n" +
    "Activate a Premium PIN or upgrade via Bank Transfer to unlock access."
  );
  
  if (typeof studentPremiumPortal === "function") {
    studentPremiumPortal();
  }
  return false;
}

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
  
  if (typeof approveApplicant === "function") {
    const origApproveApplicant = approveApplicant;
    approveApplicant = function(index) {
      let applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
      let app = applicants[index];
      if (app && !schoolHasRoomForAnotherStudent(app.school || app.institution || "")) {
        return;
      }
      origApproveApplicant(index);
    };
  }
  
  if (typeof registerStudent === "function") {
    const origRegisterStudent = registerStudent;
    registerStudent = function() {
      let instEl = document.getElementById("regInstitution");
      let chosenSchool = instEl ? instEl.value : "";
      if (chosenSchool && !schoolHasRoomForAnotherStudent(chosenSchool)) {
        return;
      }
      origRegisterStudent();
    };
  }
});
/* =========================================
   SCHOOL ADMIN VITAL OFFICE & TOOL LOCKS (FREE PLAN)
========================================= */

function canSchoolUsePremiumOffice(schoolName) {
  if (typeof isSuperAdmin === "function" && isSuperAdmin()) return true;
  var gateFlag = localStorage.getItem("asoo_premium_gate_enabled");
  if (gateFlag === "false") return true;
  if (!schoolName) return false;
  
  if (typeof isSchoolPremium === "function" && isSchoolPremium(schoolName)) {
    return true;
  }
  
  var prem = JSON.parse(localStorage.getItem("premiumBank") || "{}");
  var plans = Array.isArray(prem.schoolPlans) ? prem.schoolPlans : [];
  var target = schoolName.trim().toLowerCase();
  return plans.some(function(p) {
    return p && p.status === "Active" &&
      (p.school || p.institution || "").trim().toLowerCase() === target;
  });
}

function showSchoolUpgradeGateAlert(featureTitle) {
  alert(
    "🔒 " + featureTitle + " is a School Premium Pro feature.\n\n" +
    "Upgrade your school via '⭐ School Subscription Upgrade' (Bank Transfer or PREM-XXXXXX PIN) to unlock Role Offices, Staff Manager, Batch Exams, Clearance, and Unlimited Students."
  );
  if (typeof schoolSubscriptionPortal === "function") {
    schoolSubscriptionPortal();
  }
}

(function initSchoolAdminOfficeLocks() {
  var lockedMatchers = [
    "officemanager", "office bank", "office manager",
    "staffmanager", "staff manager",
    "exambatch", "batch exam", "scheduled exam", "easy cbt",
    "clearancemanager", "clearance",
    "documentmanager", "document bank",
    "certificate", "transcript", "memo"
  ];
  
  function applyLocks() {
    if (typeof isSuperAdmin === "function" && isSuperAdmin()) return;
    var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
    if (!mySchool) return;
    if (canSchoolUsePremiumOffice(mySchool)) return;
    
    var badgeHtml = ' <span style="background:#fff3cd;color:#856404;border:1px solid #ffc107;padding:2px 7px;border-radius:10px;font-size:11px;font-weight:bold;">🔒 Pro</span>';
    
    var buttons = document.querySelectorAll("button");
    buttons.forEach(function(btn) {
      if (btn.closest("header") || btn.id === "logoutBtn") return;
      if (btn.getAttribute("data-pro-locked") === "1") return;
      
      var txt = (btn.textContent || "").toLowerCase();
      var fnAttr = (btn.getAttribute("onclick") || "").toLowerCase();
      var combined = txt + " " + fnAttr;
      
      var isLocked = lockedMatchers.some(function(kw) {
        return combined.indexOf(kw) !== -1;
      });
      if (!isLocked) return;
      
      var cleanTitle = btn.textContent.replace("🔒 Pro", "").trim();
      btn.setAttribute("data-pro-locked", "1");
      btn.innerHTML = cleanTitle + badgeHtml;
      btn.removeAttribute("onclick");
      btn.addEventListener("click", function(e) {
        e.preventDefault();
        e.stopPropagation();
        showSchoolUpgradeGateAlert(cleanTitle);
      }, true);
    });
  }
  
  function syncAndLock() {
    applyLocks();
    if (typeof asooDb !== "undefined" && asooDb) {
      Promise.all([
        asooDb.collection("asoo_platform_data").doc("premiumBank").get(),
        asooDb.collection("asoo_platform_data").doc("asoo_premium_gate_enabled").get()
      ]).then(function(docs) {
        if (docs[0].exists && docs[0].data().data) {
          localStorage.setItem("premiumBank", docs[0].data().data);
        }
        if (docs[1].exists && docs[1].data().data !== undefined) {
          localStorage.setItem("asoo_premium_gate_enabled", docs[1].data().data);
        }
        applyLocks();
      }).catch(function() {});
    }
  }
  
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncAndLock);
  } else {
    syncAndLock();
  }
  
  var obs = new MutationObserver(function() { applyLocks(); });
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
  }
  setTimeout(syncAndLock, 700);
})();