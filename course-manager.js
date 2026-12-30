/* =========================================
   COURSE MANAGER - PART 1 (PROGRAMME, LEVEL, SEMESTER/TERM & UNIT)
========================================= */

function crsSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function courseManager() {
  var html = '<div class="card">';
  html += '<h2>📚 Course / Subject Manager</h2>';
  html += '<p style="color:#666;">Add, view, or edit courses/subjects tagged by Programme, Level, and Semester/Term.</p><br>';
  html += '<button onclick="addCourseForm()">➕ Add Course / Subject</button> ';
  html += '<button onclick="viewCourses()">👁 View Courses</button> ';
  html += '<button onclick="editCourses()">✏ Edit Courses</button> ';
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function getCoursePeriodOptions(schoolName, selectedPeriod) {
  var isSec = typeof isSchoolSecondaryOrPrimary === "function" && isSchoolSecondaryOrPrimary(schoolName);
  var periods = isSec ?
    ["First Term", "Second Term", "Third Term"] :
    ["First Semester", "Second Semester"];
  var html = '<option value="">-- Select ' + (isSec ? "Term" : "Semester") + ' --</option>';
  periods.forEach(function(p) {
    html += '<option value="' + p + '"' + (p === selectedPeriod ? ' selected' : '') + '>' + p + '</option>';
  });
  return html;
}

function addCourseForm() {
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  var isSec = typeof isSchoolSecondaryOrPrimary === "function" && isSchoolSecondaryOrPrimary(mySchool);
  
  var html = '<div class="card">';
  html += '<h2>➕ Add ' + (isSec ? "Subject" : "Course") + '</h2><br>';
  html += '<label><b>Institution / School</b></label><br>';
  html += '<select id="courseInstitution" onchange="loadCourseSchoolOptions()"></select><br><br>';
  html += '<label><b>Department</b></label><br>';
  html += '<select id="courseDepartment" onchange="loadCourseProgrammesForDept()"></select><br><br>';
  html += '<label><b>Programme</b></label><br>';
  html += '<select id="courseProgramme"></select><br><br>';
  html += '<label><b>' + (isSec ? "Class / Level" : "Level") + '</b></label><br>';
  html += '<select id="courseLevel"></select><br><br>';
  html += '<label><b>' + (isSec ? "Term" : "Semester") + '</b></label><br>';
  html += '<select id="coursePeriod"></select><br><br>';
  html += '<label><b>' + (isSec ? "Subject Weight (Default 1)" : "Credit Unit") + '</b></label><br>';
  html += '<input type="number" id="courseUnit" value="' + (isSec ? "1" : "3") + '" min="1" max="12"><br><br>';
  html += '<label><b>' + (isSec ? "Subject Title" : "Course Code & Title") + '</b></label><br>';
  html += '<input type="text" id="courseName" placeholder="' + (isSec ? "e.g. Mathematics, English Language" : "e.g. CSC 101 - Intro to Computing") + '"><br><br>';
  html += '<button onclick="saveCourse()" style="background:#28a745;color:white;">💾 Save ' + (isSec ? "Subject" : "Course") + '</button> ';
  html += '<button onclick="courseManager()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
  
  fillCourseInstitutionSelect("courseInstitution", "");
  loadCourseSchoolOptions();
}

function fillCourseInstitutionSelect(selectId, selectedVal) {
  var sel = document.getElementById(selectId);
  if (!sel) return;
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (mySchool) {
    sel.innerHTML = '<option value="' + mySchool + '" selected>' + mySchool + '</option>';
    return;
  }
  var insts = JSON.parse(localStorage.getItem("institutionBank")) || [];
  var schools = JSON.parse(localStorage.getItem("schools")) || [];
  var names = [];
  insts.forEach(function(i) { if (i.name && names.indexOf(i.name) === -1) names.push(i.name); });
  schools.forEach(function(s) { if (s.name && s.status === "Approved" && names.indexOf(s.name) === -1) names.push(s.name); });
  
  var html = '<option value="">-- Select Institution --</option>';
  names.forEach(function(n) {
    html += '<option value="' + n + '"' + (crsSameSchool(n, selectedVal) ? ' selected' : '') + '>' + n + '</option>';
  });
  sel.innerHTML = html;
}

function loadCourseProgrammesForDept(selectedProg) {
  var instEl = document.getElementById("courseInstitution");
  var deptEl = document.getElementById("courseDepartment");
  var progSel = document.getElementById("courseProgramme");
  if (!instEl || !progSel) return;
  
  var school = instEl.value.trim();
  var dept = deptEl ? deptEl.value.trim() : "";
  var progs = JSON.parse(localStorage.getItem("programmeBank")) || [];
  
  var progHtml = '<option value="All Programmes">All Programmes (General)</option>';
  progs.forEach(function(p) {
    if (!p || !p.name) return;
    if (!crsSameSchool(p.institution || p.school, school)) return;
    if (!dept || !p.department || p.department === "All Departments" || crsSameSchool(p.department, dept)) {
      progHtml += '<option value="' + p.name + '"' + (p.name === selectedProg ? ' selected' : '') + '>' + p.name + '</option>';
    }
  });
  progSel.innerHTML = progHtml;
}

function loadCourseSchoolOptions(selectedDept, selectedLvl, selectedProg, selectedPeriod) {
  var instEl = document.getElementById("courseInstitution");
  var deptSel = document.getElementById("courseDepartment");
  var lvlSel = document.getElementById("courseLevel");
  var perSel = document.getElementById("coursePeriod");
  if (!instEl || !deptSel || !lvlSel) return;
  
  var school = instEl.value.trim();
  var depts = JSON.parse(localStorage.getItem("departmentBank")) || [];
  var lvls = JSON.parse(localStorage.getItem("levelBank")) || [];
  
  var deptHtml = '<option value="">-- Select Department --</option>';
  depts.forEach(function(d) {
    var dSchool = d.institution || d.school || "";
    var dName = d.name || d.departmentName || "";
    if (dName && school && crsSameSchool(dSchool, school)) {
      deptHtml += '<option value="' + dName + '"' + (dName === selectedDept ? ' selected' : '') + '>' + dName + '</option>';
    }
  });
  deptSel.innerHTML = deptHtml;
  
  var lvlHtml = '<option value="">-- Select Level / Class --</option>';
  lvls.forEach(function(l) {
    var lSchool = l.institution || l.school || "";
    var lName = l.name || l.levelName || "";
    if (lName && school && crsSameSchool(lSchool, school)) {
      lvlHtml += '<option value="' + lName + '"' + (lName === selectedLvl ? ' selected' : '') + '>' + lName + '</option>';
    }
  });
  lvlSel.innerHTML = lvlHtml;
  
  loadCourseProgrammesForDept(selectedProg || "");
  if (perSel) {
    perSel.innerHTML = getCoursePeriodOptions(school, selectedPeriod || "");
  }
}

function saveCourse() {
  var institution = document.getElementById("courseInstitution").value.trim();
  var department = document.getElementById("courseDepartment").value.trim();
  var programme = document.getElementById("courseProgramme") ? document.getElementById("courseProgramme").value.trim() : "All Programmes";
  var level = document.getElementById("courseLevel").value.trim();
  var period = document.getElementById("coursePeriod") ? document.getElementById("coursePeriod").value.trim() : "";
  var unit = Number(document.getElementById("courseUnit") ? document.getElementById("courseUnit").value : 3) || 1;
  var name = document.getElementById("courseName").value.trim();
  
  if (!institution || !department || !level || !period || !name) {
    alert("⚠ Please fill in Institution, Department, Level, Semester/Term, and Course/Subject Name.");
    return;
  }
  
  var all = JSON.parse(localStorage.getItem("courseBank")) || [];
  var dup = all.find(function(c) {
    return crsSameSchool(c.institution || c.school, institution) &&
      crsSameSchool(c.department, department) &&
      crsSameSchool(c.programme || "All Programmes", programme) &&
      crsSameSchool(c.level, level) &&
      crsSameSchool(c.name || c.courseName, name);
  });
  if (dup) {
    alert("⚠ This course/subject already exists for this programme and level.");
    return;
  }
  
  all.push({
    id: Date.now(),
    institution: institution,
    school: institution,
    department: department,
    programme: programme || "All Programmes",
    level: level,
    semester: period,
    term: period,
    unit: unit,
    name: name,
    status: "Active"
  });
  
  var jsonStr = JSON.stringify(all);
  localStorage.setItem("courseBank", jsonStr);
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("courseBank").set({
      data: jsonStr,
      updatedAt: new Date().toISOString()
    }).catch(function() {});
  }
  alert("✅ Saved for " + institution + " (" + programme + " • " + level + " • " + period + ")!");
  courseManager();
}
/* =========================================
   COURSE MANAGER - PART 2 (VIEW, EDIT & DELETE)
========================================= */

function viewCourses() {
  var allCourses = JSON.parse(localStorage.getItem("courseBank")) || [];
  var courses = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allCourses, "courseBank") : allCourses;
  
  var html = '<div class="card">';
  html += '<h2>📚 All Courses / Subjects (' + courses.length + ')</h2>';
  
  if (courses.length === 0) {
    html += '<p>No courses or subjects added for your school yet.</p>';
  } else {
    for (var i = 0; i < courses.length; i++) {
      var c = courses[i];
      var title = typeof c === "string" ? c : (c.name || c.courseName || "Untitled");
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<h3>' + title + '</h3>';
      html += '<p><b>Institution:</b> ' + ((c && (c.institution || c.school)) || "Not Set") + '</p>';
      html += '<p><b>Department:</b> ' + ((c && c.department) || "General") + ' • <b>Programme:</b> ' + ((c && c.programme) || "All Programmes") + '</p>';
      html += '<p><b>Level / Class:</b> ' + ((c && c.level) || "Not Set") + ' • <b>Period:</b> ' + ((c && (c.semester || c.term)) || "Not Set") + ' • <b>Units:</b> ' + ((c && c.unit) || 1) + '</p>';
      html += '</div>';
    }
  }
  
  html += '<br><button onclick="courseManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function editCourses() {
  var allCourses = JSON.parse(localStorage.getItem("courseBank")) || [];
  var courses = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allCourses, "courseBank") : allCourses;
  
  var html = '<div class="card">';
  html += '<h2>✏ Edit Courses / Subjects</h2>';
  
  if (courses.length === 0) {
    html += '<p>No courses available for your school.</p>';
  } else {
    for (var i = 0; i < courses.length; i++) {
      var c = courses[i];
      var realIndex = allCourses.indexOf(c);
      var title = typeof c === "string" ? c : (c.name || c.courseName || "Untitled");
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<h3>' + title + '</h3>';
      html += '<p><b>Programme:</b> ' + ((c && c.programme) || "All Programmes") + ' • <b>Level:</b> ' + ((c && c.level) || "Not Set") + ' • <b>Period:</b> ' + ((c && (c.semester || c.term)) || "Not Set") + '</p>';
      html += '<button onclick="editCourseForm(' + realIndex + ')">✏ Edit</button> ';
      html += '<button onclick="deleteCourse(' + realIndex + ')" style="background:red;color:white;">🗑 Delete</button>';
      html += '</div>';
    }
  }
  
  html += '<br><button onclick="courseManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function editCourseForm(index) {
  var all = JSON.parse(localStorage.getItem("courseBank")) || [];
  var c = all[index];
  if (!c) return;
  
  var html = '<div class="card">';
  html += '<h2>✏ Edit Course / Subject</h2><br>';
  html += '<label><b>Institution / School</b></label><br>';
  html += '<select id="courseInstitution" onchange="loadCourseSchoolOptions()"></select><br><br>';
  html += '<label><b>Department</b></label><br>';
  html += '<select id="courseDepartment" onchange="loadCourseProgrammesForDept()"></select><br><br>';
  html += '<label><b>Programme</b></label><br>';
  html += '<select id="courseProgramme"></select><br><br>';
  html += '<label><b>Level / Class</b></label><br>';
  html += '<select id="courseLevel"></select><br><br>';
  html += '<label><b>Semester / Term</b></label><br>';
  html += '<select id="coursePeriod"></select><br><br>';
  html += '<label><b>Credit Unit / Weight</b></label><br>';
  html += '<input type="number" id="courseUnit" value="' + (c.unit || 3) + '" min="1" max="12"><br><br>';
  html += '<label><b>Course / Subject Title</b></label><br>';
  html += '<input type="text" id="courseName" value="' + (c.name || c.courseName || "") + '"><br><br>';
  html += '<button onclick="saveEditedCourse(' + index + ')" style="background:#28a745;color:white;">💾 Save Changes</button> ';
  html += '<button onclick="editCourses()">⬅ Cancel</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
  
  fillCourseInstitutionSelect("courseInstitution", c.institution || c.school || "");
  loadCourseSchoolOptions(c.department || "", c.level || "", c.programme || "All Programmes", c.semester || c.term || "");
}

function saveEditedCourse(index) {
  var all = JSON.parse(localStorage.getItem("courseBank")) || [];
  if (!all[index]) return;
  
  var inst = document.getElementById("courseInstitution").value.trim();
  var dept = document.getElementById("courseDepartment").value.trim();
  var prog = document.getElementById("courseProgramme") ? document.getElementById("courseProgramme").value.trim() : "All Programmes";
  var lvl = document.getElementById("courseLevel").value.trim();
  var period = document.getElementById("coursePeriod") ? document.getElementById("coursePeriod").value.trim() : "";
  var unit = Number(document.getElementById("courseUnit") ? document.getElementById("courseUnit").value : 3) || 1;
  var name = document.getElementById("courseName").value.trim();
  
  if (!inst || !dept || !lvl || !period || !name) {
    alert("⚠ All fields are required.");
    return;
  }
  
  all[index].institution = inst;
  all[index].school = inst;
  all[index].department = dept;
  all[index].programme = prog || "All Programmes";
  all[index].level = lvl;
  all[index].semester = period;
  all[index].term = period;
  all[index].unit = unit;
  all[index].name = name;
  
  var jsonStr = JSON.stringify(all);
  localStorage.setItem("courseBank", jsonStr);
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("courseBank").set({
      data: jsonStr,
      updatedAt: new Date().toISOString()
    }).catch(function() {});
  }
  alert("✅ Updated!");
  editCourses();
}

function deleteCourse(index) {
  if (!confirm("Delete this course permanently?")) return;
  var all = JSON.parse(localStorage.getItem("courseBank")) || [];
  all.splice(index, 1);
  var jsonStr = JSON.stringify(all);
  localStorage.setItem("courseBank", jsonStr);
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("courseBank").set({
      data: jsonStr,
      updatedAt: new Date().toISOString()
    }).catch(function() {});
  }
  alert("✅ Deleted.");
  editCourses();
}
