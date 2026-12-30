/* =========================================
   SCHOOL-GUARD.JS — STRICT MULTI-SCHOOL ISOLATION
========================================= */

function isSuperAdmin() {
  return localStorage.getItem("adminLoggedIn") === "true" &&
    !localStorage.getItem("loggedInSchoolAdmin");
}

function getActiveUserSchool() {
  if (isSuperAdmin()) return "";
  
  let schoolAdmin = JSON.parse(localStorage.getItem("loggedInSchoolAdmin") || "null");
  if (schoolAdmin && (schoolAdmin.institution || schoolAdmin.school || schoolAdmin.schoolName)) {
    let sName = (schoolAdmin.institution || schoolAdmin.school || schoolAdmin.schoolName).trim();
    localStorage.setItem("institution", sName);
    localStorage.setItem("schoolName", sName);
    return sName;
  }
  
  let staff = JSON.parse(localStorage.getItem("loggedInStaff") || "null");
  if (staff && (staff.institution || staff.school)) {
    return (staff.institution || staff.school).trim();
  }
  
  let student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (student && (student.institution || student.school)) {
    return (student.institution || student.school).trim();
  }
  
  return "";
}

function sameSchoolName(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function filterByActiveSchool(list, storageKey) {
  if (!Array.isArray(list)) return [];
  if (isSuperAdmin()) return list;
  
  let mySchool = getActiveUserSchool();
  if (!mySchool) return [];
  
  return list.filter(function(item) {
    if (!item || typeof item !== "object") return false;
    let itemSchool = item.institution || item.school || item.schoolName || "";
    return itemSchool && sameSchoolName(itemSchool, mySchool);
  });
}

function loadInstitutionDropdown(selectId) {
  let dropdown = document.getElementById(selectId);
  if (!dropdown) return;
  
  let mySchool = getActiveUserSchool();
  if (mySchool) {
    dropdown.innerHTML = '<option value="' + mySchool + '" selected>' + mySchool + '</option>';
    return;
  }
  
  let schools = (JSON.parse(localStorage.getItem("schools")) || []).filter(function(s) {
    return s.status === "Approved";
  });
  let insts = JSON.parse(localStorage.getItem("institutionBank")) || [];
  let names = [];
  
  schools.forEach(function(s) {
    if (s.name && names.indexOf(s.name) === -1) names.push(s.name);
  });
  insts.forEach(function(i) {
    let n = typeof i === "string" ? i : (i.name || i.schoolName || "");
    if (n && names.indexOf(n) === -1) names.push(n);
  });
  
  dropdown.innerHTML = '<option value="">-- Select Institution --</option>';
  names.forEach(function(n) {
    dropdown.innerHTML += '<option value="' + n + '">' + n + '</option>';
  });
}