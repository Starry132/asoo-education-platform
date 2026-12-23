/* =========================================
   COURSE MANAGER - PART 1 (SCHOOL-ISOLATED)
========================================= */

function crsSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function courseManager() {
  var html = '<div class="card">';
  html += '<h2>📚 Course Manager</h2>';
  html += '<p style="color:#666;">Add, view, or edit courses strictly for your school.</p><br>';
  html += '<button onclick="addCourseForm()">➕ Add Course</button> ';
  html += '<button onclick="viewCourses()">👁 View Courses</button> ';
  html += '<button onclick="editCourses()">✏ Edit Courses</button> ';
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function addCourseForm() {
  var html = '<div class="card">';
  html += '<h2>➕ Add Course</h2><br>';
  html += '<label><b>Institution / School</b></label><br>';
  html += '<select id="courseInstitution" onchange="loadCourseSchoolOptions()"></select><br><br>';
  html += '<label><b>Department</b></label><br>';
  html += '<select id="courseDepartment"></select><br><br>';
  html += '<label><b>Level</b></label><br>';
  html += '<select id="courseLevel"></select><br><br>';
  html += '<label><b>Course Title / Code</b></label><br>';
  html += '<input type="text" id="courseName" placeholder="e.g. CSC 101 - Intro to Computing"><br><br>';
  html += '<button onclick="saveCourse()">💾 Save Course</button> ';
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

function loadCourseSchoolOptions(selectedDept, selectedLvl) {
  var instEl = document.getElementById("courseInstitution");
  var deptSel = document.getElementById("courseDepartment");
  var lvlSel = document.getElementById("courseLevel");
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
  
  var lvlHtml = '<option value="">-- Select Level --</option>';
  lvls.forEach(function(l) {
    var lSchool = l.institution || l.school || "";
    var lName = l.name || l.levelName || "";
    if (lName && school && crsSameSchool(lSchool, school)) {
      lvlHtml += '<option value="' + lName + '"' + (lName === selectedLvl ? ' selected' : '') + '>' + lName + '</option>';
    }
  });
  lvlSel.innerHTML = lvlHtml;
}

function saveCourse() {
  var institution = document.getElementById("courseInstitution").value.trim();
  var department = document.getElementById("courseDepartment").value.trim();
  var level = document.getElementById("courseLevel").value.trim();
  var name = document.getElementById("courseName").value.trim();
  
  if (!institution || !department || !level || !name) {
    alert("⚠ Please select Institution, Department, Level, and enter Course Name.");
    return;
  }
  
  var all = JSON.parse(localStorage.getItem("courseBank")) || [];
  var dup = all.find(function(c) {
    return crsSameSchool(c.institution || c.school, institution) &&
      crsSameSchool(c.department, department) &&
      crsSameSchool(c.level, level) &&
      crsSameSchool(c.name || c.courseName, name);
  });
  if (dup) {
    alert("⚠ This course already exists for " + institution + ".");
    return;
  }
  
  all.push({
    id: Date.now(),
    institution: institution,
    school: institution,
    department: department,
    level: level,
    name: name,
    status: "Active"
  });
  localStorage.setItem("courseBank", JSON.stringify(all));
  alert("✅ Course saved for " + institution + "!");
  courseManager();
}
/* =========================================
   COURSE MANAGER - PART 2 (VIEW & EDIT)
========================================= */

function viewCourses() {
  var allCourses = JSON.parse(localStorage.getItem("courseBank")) || [];
  var courses = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allCourses, "courseBank") : allCourses;
  
  var html = '<div class="card">';
  html += '<h2>📚 All Courses (Your School Only)</h2>';
  
  if (courses.length === 0) {
    html += '<p>No courses have been added for your school yet.</p>';
  } else {
    for (var i = 0; i < courses.length; i++) {
      var c = courses[i];
      var title = typeof c === "string" ? c : (c.name || c.courseName || "Untitled Course");
      var inst = (c && (c.institution || c.school)) || "Not Set";
      var dept = (c && c.department) || "Not Set";
      var lvl = (c && c.level) || "Not Set";
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<h3>' + title + '</h3>';
      html += '<p><b>Institution:</b> ' + inst + '</p>';
      html += '<p><b>Department:</b> ' + dept + '</p>';
      html += '<p><b>Level:</b> ' + lvl + '</p>';
      html += '<p><b>Status:</b> ' + ((c && c.status) || "Active") + '</p>';
      html += '</div>';
    }
  }
  
  html += '<br><button onclick="courseManager()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function editCourses() {
  var allCourses = JSON.parse(localStorage.getItem("courseBank")) || [];
  var courses = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allCourses, "courseBank") : allCourses;
  
  var html = '<div class="card">';
  html += '<h2>✏ Edit Courses</h2>';
  
  if (courses.length === 0) {
    html += '<p>No courses available for your school.</p>';
  } else {
    for (var i = 0; i < courses.length; i++) {
      var c = courses[i];
      var realIndex = allCourses.indexOf(c);
      var title = typeof c === "string" ? c : (c.name || c.courseName || "Untitled Course");
      var inst = (c && (c.institution || c.school)) || "Not Set";
      var dept = (c && c.department) || "Not Set";
      var lvl = (c && c.level) || "Not Set";
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<h3>' + title + '</h3>';
      html += '<p><b>Institution:</b> ' + inst + '</p>';
      html += '<p><b>Department:</b> ' + dept + '</p>';
      html += '<p><b>Level:</b> ' + lvl + '</p>';
      html += '<button onclick="editCourseForm(' + realIndex + ')">✏ Edit</button> ';
      html += '<button onclick="deleteCourse(' + realIndex + ')" style="background:red;color:white;">🗑 Delete</button>';
      html += '</div>';
    }
  }
  
  html += '<br><button onclick="courseManager()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function editCourseForm(index) {
  var all = JSON.parse(localStorage.getItem("courseBank")) || [];
  var c = all[index];
  if (!c) return;
  
  var html = '<div class="card">';
  html += '<h2>✏ Edit Course</h2><br>';
  html += '<label><b>Institution / School</b></label><br>';
  html += '<select id="courseInstitution" onchange="loadCourseSchoolOptions()"></select><br><br>';
  html += '<label><b>Department</b></label><br>';
  html += '<select id="courseDepartment"></select><br><br>';
  html += '<label><b>Level</b></label><br>';
  html += '<select id="courseLevel"></select><br><br>';
  html += '<label><b>Course Title / Code</b></label><br>';
  html += '<input type="text" id="courseName" value="' + (c.name || c.courseName || "") + '"><br><br>';
  html += '<button onclick="saveEditedCourse(' + index + ')">💾 Save Changes</button> ';
  html += '<button onclick="editCourses()">⬅ Cancel</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
  
  fillCourseInstitutionSelect("courseInstitution", c.institution || c.school || "");
  loadCourseSchoolOptions(c.department || "", c.level || "");
}

function saveEditedCourse(index) {
  var all = JSON.parse(localStorage.getItem("courseBank")) || [];
  if (!all[index]) return;
  
  var inst = document.getElementById("courseInstitution").value.trim();
  var dept = document.getElementById("courseDepartment").value.trim();
  var lvl = document.getElementById("courseLevel").value.trim();
  var name = document.getElementById("courseName").value.trim();
  
  if (!inst || !dept || !lvl || !name) {
    alert("⚠ All fields are required.");
    return;
  }
  
  all[index].institution = inst;
  all[index].school = inst;
  all[index].department = dept;
  all[index].level = lvl;
  all[index].name = name;
  
  localStorage.setItem("courseBank", JSON.stringify(all));
  alert("✅ Course updated!");
  editCourses();
}

function deleteCourse(index) {
  if (!confirm("Delete this course permanently?")) return;
  var all = JSON.parse(localStorage.getItem("courseBank")) || [];
  all.splice(index, 1);
  localStorage.setItem("courseBank", JSON.stringify(all));
  alert("✅ Course deleted.");
  editCourses();
}
