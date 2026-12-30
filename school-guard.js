/* =========================================
   ASOO EDUCATION PLATFORM
   MULTI-SCHOOL ISOLATION & PRIVACY GUARD
========================================= */

const PRIVATE_SCHOOL_KEYS = [
  "questionBank",
  "studentAccounts",
  "applicantBank",
  "cbtResults",
  "libraryBank",
  "feeBank",
  "schoolBankAccounts",
  "clearanceBank",
  "officeMemos",
  "documentBank",
  "scheduledExamBank",
  "easyCbtBank"
];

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

function isSuperAdmin() {
  return (
    localStorage.getItem("adminLoggedIn") === "true" &&
    !localStorage.getItem("loggedInSchoolAdmin")
  );
}

function filterByActiveSchool(items, storageKey) {
  if (!Array.isArray(items)) return [];
  
  if (isSuperAdmin()) {
    if (storageKey && PRIVATE_SCHOOL_KEYS.includes(storageKey)) {
      return [];
    }
    return items;
  }
  
  const mySchool = getActiveUserSchool().toLowerCase();
  if (!mySchool) return [];
  
  return items.filter(function(item) {
    const itemSchool = (item.institution || item.school || "").trim().toLowerCase();
    return itemSchool === mySchool;
  });
}

(function() {
  const STAMP_KEYS = [
    "courseBank",
    "departmentBank",
    "levelBank",
    "questionBank",
    "libraryBank",
    "cbtResults",
    "officeMemos",
    "documentBank",
    "feeBank",
    "schoolBankAccounts",
    "clearanceBank",
    "scheduledExamBank",
    "easyCbtBank"
  ];
  
  const origSetItem = localStorage.setItem.bind(localStorage);
  
  localStorage.setItem = function(key, value) {
    if (STAMP_KEYS.includes(key)) {
      const mySchool = getActiveUserSchool();
      if (mySchool) {
        try {
          let list = JSON.parse(value);
          if (Array.isArray(list)) {
            let changed = false;
            list = list.map(function(entry) {
              if (entry && typeof entry === "object" && !entry.school && !entry.institution) {
                entry.school = mySchool;
                entry.institution = mySchool;
                changed = true;
              }
              return entry;
            });
            if (changed) {
              value = JSON.stringify(list);
            }
          }
        } catch (e) {}
      }
    }
    origSetItem(key, value);
  };
})();