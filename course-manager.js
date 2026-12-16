/* =========================================
   COURSE MANAGER - PART 1
========================================= */

function courseManager() {
  var html = "";
  
  html += '<div class="card">';
  html += '<h2>📚 Course Manager</h2>';
  html += '<p>Manage courses for every institution, department and level.</p>';
  html += '<br>';
  
  html += '<button onclick="addAcademicCourse()">➕ Add Course</button> ';
  html += '<button onclick="viewCourses()">📖 View Courses</button> ';
  html += '<button onclick="editCourses()">✏ Edit Courses</button> ';
  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
}

function addAcademicCourse() {
  var semesters = JSON.parse(localStorage.getItem("academicSemesters")) || [];
  var semOptions = '<option value="">Select Semester</option>';
  
  if (semesters.length > 0) {
    for (var s = 0; s < semesters.length; s++) {
      var semName = semesters[s].name || semesters[s];
      semOptions += '<option value="' + semName + '">' + semName + '</option>';
    }
  } else {
    semOptions += '<option value="First Semester">First Semester</option>';
    semOptions += '<option value="Second Semester">Second Semester</option>';
  }
  
  var html = "";
  html += '<div class="card">';
  html += '<h2>➕ Add Course</h2>';
  
  html += '<label><b>🏛 Institution</b></label><br><br>';
  html += '<select id="courseInstitution" onchange="loadCourseDepartments()"></select><br><br>';
  
  html += '<label><b>🏢 Department</b></label><br><br>';
  html += '<select id="courseDepartment" onchange="loadCourseLevels()"></select><br><br>';
  
  html += '<label><b>🎓 Level</b></label><br><br>';
  html += '<select id="courseLevel"></select><br><br>';
  
  html += '<label><b>📅 Semester</b></label><br><br>';
  html += '<select id="courseSemester">' + semOptions + '</select><br><br>';
  
  html += '<label><b>📚 Course Name</b></label><br><br>';
  html += '<input id="courseName" placeholder="Enter Course Name"><br><br>';
  
  html += '<button onclick="saveCourseManager()">💾 Save Course</button> ';
  html += '<button onclick="courseManager()">⬅ Back</button>';
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  loadCourseInstitutions();
}

function loadCourseInstitutions() {
  var select = document.getElementById("courseInstitution");
  if (!select) return;
  
  var activeSchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  var institutions = JSON.parse(localStorage.getItem("institutionBank")) || [];
  var schools = JSON.parse(localStorage.getItem("schools")) || [];
  
  var names = [];
  if (activeSchool) {
    names.push(activeSchool);
  } else {
    institutions.forEach(function(item) { if (item.name) names.push(item.name); });
    schools.forEach(function(item) { if (item.name && !names.includes(item.name)) names.push(item.name); });
  }
  
  select.innerHTML = '<option value="">Select Institution</option>';
  for (var i = 0; i < names.length; i++) {
    select.innerHTML +=
      '<option value="' + names[i] + '"' + (activeSchool === names[i] ? ' selected' : '') + '>' +
      names[i] + '</option>';
  }
  
  if (activeSchool) {
    loadCourseDepartments();
  }
}

function loadCourseDepartments() {
  var institution = document.getElementById("courseInstitution").value;
  var select = document.getElementById("courseDepartment");
  if (!select) return;
  
  var departments = JSON.parse(localStorage.getItem("departmentBank")) || [];
  select.innerHTML = '<option value="">Select Department</option>';
  
  for (var i = 0; i < departments.length; i++) {
    var deptSchool = departments[i].institution || departments[i].school || "";
    if (deptSchool.trim().toLowerCase() === institution.trim().toLowerCase()) {
      select.innerHTML +=
        '<option value="' + departments[i].name + '">' + departments[i].name + '</option>';
    }
  }
  
  var levelSelect = document.getElementById("courseLevel");
  if (levelSelect) {
    levelSelect.innerHTML = '<option value="">Select Level</option>';
  }
}

function loadCourseLevels() {
  var institution = document.getElementById("courseInstitution").value;
  var select = document.getElementById("courseLevel");
  if (!select) return;
  
  var levels = JSON.parse(localStorage.getItem("levelBank")) || [];
  select.innerHTML = '<option value="">Select Level</option>';
  
  for (var i = 0; i < levels.length; i++) {
    var lvlSchool = levels[i].institution || levels[i].school || "";
    if (!lvlSchool || lvlSchool.trim().toLowerCase() === institution.trim().toLowerCase()) {
      select.innerHTML +=
        '<option value="' + levels[i].name + '">' + levels[i].name + '</option>';
    }
  }
}
/* =========================================
   COURSE MANAGER - PART 2
========================================= */

function saveCourseManager() {
  var institution = document.getElementById("courseInstitution").value;
  var department = document.getElementById("courseDepartment").value;
  var level = document.getElementById("courseLevel").value;
  var semester = document.getElementById("courseSemester").value;
  var course = document.getElementById("courseName").value.trim();
  
  if (
    institution === "" ||
    department === "" ||
    level === "" ||
    semester === "" ||
    course === ""
  ) {
    alert("Please complete all fields.");
    return;
  }
  
  var courses = JSON.parse(localStorage.getItem("courseBank")) || [];
  
  for (var i = 0; i < courses.length; i++) {
    if (
      courses[i].institution === institution &&
      courses[i].department === department &&
      courses[i].level === level &&
      (courses[i].name || "").toLowerCase() === course.toLowerCase()
    ) {
      alert("Course already exists.");
      return;
    }
  }
  
  courses.push({
    id: Date.now(),
    institution: institution,
    school: institution,
    department: department,
    level: level,
    semester: semester,
    name: course,
    status: "Active"
  });
  
  localStorage.setItem("courseBank", JSON.stringify(courses));
  alert("✅ Course added successfully!");
  courseManager();
}

function viewCourses() {
  var allCourses = JSON.parse(localStorage.getItem("courseBank")) || [];
  var courses = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allCourses) : allCourses;
  
  var html = '<div class="card">';
  html += '<h2>📚 All Courses</h2>';
  
  if (courses.length === 0) {
    html += '<p>No courses have been added yet.</p>';
  } else {
    for (var i = 0; i < courses.length; i++) {
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<h3>' + courses[i].name + '</h3>';
      html += '<p><b>Institution:</b> ' + courses[i].institution + '</p>';
      html += '<p><b>Department:</b> ' + courses[i].department + '</p>';
      html += '<p><b>Level:</b> ' + courses[i].level + '</p>';
      if (courses[i].semester) html += '<p><b>Semester:</b> ' + courses[i].semester + '</p>';
      html += '<p><b>Status:</b> ' + (courses[i].status || "Active") + '</p>';
      html += '</div>';
    }
  }
  
  html += '<br><button onclick="courseManager()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function editCourses() {
  var allCourses = JSON.parse(localStorage.getItem("courseBank")) || [];
  var courses = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allCourses) : allCourses;
  
  var html = '<div class="card">';
  html += '<h2>✏ Edit Courses</h2>';
  
  if (courses.length === 0) {
    html += '<p>No courses available.</p>';
  } else {
    for (var i = 0; i < courses.length; i++) {
      var realIndex = allCourses.indexOf(courses[i]);
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<h3>' + courses[i].name + '</h3>';
      html += '<p><b>Institution:</b> ' + courses[i].institution + '</p>';
      html += '<p><b>Department:</b> ' + courses[i].department + '</p>';
      html += '<p><b>Level:</b> ' + courses[i].level + '</p>';
      html += '<button onclick="editCourseForm(' + realIndex + ')">✏ Edit</button> ';
      html += '<button onclick="deleteCourse(' + realIndex + ')">🗑 Delete</button>';
      html += '</div>';
    }
  }
  
  html += '<br><button onclick="courseManager()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function editCourseForm(index) {
  var courses = JSON.parse(localStorage.getItem("courseBank")) || [];
  var html = '<div class="card">';
  html += '<h2>✏ Edit Course</h2>';
  html += '<input id="editCourseName" value="' + courses[index].name + '" placeholder="Course Name"><br><br>';
  html += '<button onclick="updateCourse(' + index + ')">💾 Save Changes</button> ';
  html += '<button onclick="editCourses()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function updateCourse(index) {
  var courses = JSON.parse(localStorage.getItem("courseBank")) || [];
  var course = document.getElementById("editCourseName").value.trim();
  
  if (course === "") {
    alert("Please enter a course name.");
    return;
  }
  
  for (var i = 0; i < courses.length; i++) {
    if (
      i !== index &&
      courses[i].institution === courses[index].institution &&
      courses[i].department === courses[index].department &&
      courses[i].level === courses[index].level &&
      (courses[i].name || "").toLowerCase() === course.toLowerCase()
    ) {
      alert("This course already exists.");
      return;
    }
  }
  
  courses[index].name = course;
  localStorage.setItem("courseBank", JSON.stringify(courses));
  alert("✅ Course updated successfully!");
  editCourses();
}

function deleteCourse(index) {
  var courses = JSON.parse(localStorage.getItem("courseBank")) || [];
  if (!confirm("⚠ Are you sure you want to delete this course?")) return;
  
  courses.splice(index, 1);
  localStorage.setItem("courseBank", JSON.stringify(courses));
  editCourses();
  
  setTimeout(function() {
    alert("🗑 Course deleted successfully!");
  }, 100);
}