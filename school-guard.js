/* =========================================
   ASOO EDUCATION PLATFORM
   MULTI-SCHOOL ISOLATION & DATA GUARD
========================================= */

function getActiveUserSchool() {
  const student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (student && (student.institution || student.school)) {
    return (student.institution || student.school).trim();
  }

  const staff = JSON.parse(localStorage.getItem("loggedInStaff") || "null");
  if (staff && (staff.institution || staff.school)) {
    return (staff.institution || staff.school).trim();
  }

  const schoolAdmin = JSON.parse(localStorage.getItem("loggedInSchoolAdmin") || "null");
  if (schoolAdmin && (schoolAdmin.institution || schoolAdmin.school)) {
    return (schoolAdmin.institution || schoolAdmin.school).trim();
  }

  return "";
}

function isSuperAdmin() {
  return (
    localStorage.getItem("adminLoggedIn") === "true" &&
    !localStorage.getItem("loggedInSchoolAdmin")
  );
}

function filterByActiveSchool(items) {
  if (!Array.isArray(items)) return [];
  if (isSuperAdmin()) return items;

  const mySchool = getActiveUserSchool().toLowerCase();
  if (!mySchool) return items;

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
    "clearanceBank"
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
