function courseManager() {
  
  alert("course-manager.js loaded");
alert(typeof addCourse);
  
  var html = "";
  
  html += '<div class="card">';
  html += '<h2>📚 Course Manager</h2>';
  html += '<p>Manage courses for every institution, department and level.</p>';
  html += '<br>';
  
  html += '<button id="btnAddCourse">➕ Add Course</button> ';
  html += '<button onclick="viewCourses()">📖 View Courses</button> ';
  html += '<button onclick="editCourses()">✏ Edit Courses</button> ';
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
  document.getElementById("btnAddCourse").onclick = function() {
    addAcademicCourse();
  };
  
}

function addAcademicCourse() {
 
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Add Course</h2>';
  
  html += '<label><b>🏛 Institution</b></label><br><br>';
  
  html += '<select id="courseInstitution" onchange="loadCourseDepartments()"></select><br><br>';
  
  html += '<label><b>🏢 Department</b></label><br><br>';
  
  html += '<select id="courseDepartment" onchange="loadCourseLevels()"></select><br><br>';
  
  html += '<label><b>🎓 Level</b></label><br><br>';
  
  html += '<select id="courseLevel"></select><br><br>';
  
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
  
  var institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Institution</option>';
  
  for (var i = 0; i < institutions.length; i++) {
    
    select.innerHTML +=
      '<option value="' +
      institutions[i].name +
      '">' +
      institutions[i].name +
      '</option>';
    
  }
  
}

function loadCourseDepartments() {
  
  var institution =
    document.getElementById("courseInstitution").value;
  
  var select =
    document.getElementById("courseDepartment");
  
  if (!select) return;
  
  var departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Department</option>';
  
  for (var i = 0; i < departments.length; i++) {
    
    if (departments[i].institution === institution) {
      
      select.innerHTML +=
        '<option value="' +
        departments[i].name +
        '">' +
        departments[i].name +
        '</option>';
      
    }
    
  }
  
  // Clear Level dropdown whenever Institution changes
  var levelSelect =
    document.getElementById("courseLevel");
  
  if (levelSelect) {
    
    levelSelect.innerHTML =
      '<option value="">Select Level</option>';
    
  }
  
}

function loadCourseLevels() {
  
  var institution =
    document.getElementById("courseInstitution").value;
  
  var select =
    document.getElementById("courseLevel");
  
  if (!select) return;
  
  var levels =
    JSON.parse(localStorage.getItem("levelBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Level</option>';
  
  for (var i = 0; i < levels.length; i++) {
    
    if (levels[i].institution === institution) {
      
      select.innerHTML +=
        '<option value="' +
        levels[i].name +
        '">' +
        levels[i].name +
        '</option>';
      
    }
    
  }
  
}

function saveCourseManager() {
  
  var institution =
    document.getElementById("courseInstitution").value;
  
  var department =
    document.getElementById("courseDepartment").value;
  
  var level =
    document.getElementById("courseLevel").value;
  
  var semester =
  document.getElementById("courseSemester").value;
  
  var course =
    document.getElementById("courseName").value.trim();
  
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
  
  var courses =
    JSON.parse(localStorage.getItem("courseBank")) || [];
  
  for (var i = 0; i < courses.length; i++) {
    
    if (
      courses[i].institution === institution &&
      courses[i].department === department &&
      courses[i].level === level &&
      courses[i].name.toLowerCase() === course.toLowerCase()
    ) {
      
      alert("Course already exists.");
      
      return;
      
    }
    
  }
  
  courses.push({
    
    id: Date.now(),
    
    institution: institution,
    
    department: department,
    
    level: level,
    
    semester: semester,
    
    name: course,
    
    status: "Active"
    
  });
  
  localStorage.setItem(
    "courseBank",
    JSON.stringify(courses)
  );
  
  alert("✅ Course added successfully!");
  
   courseManager();
  
}

function viewCourses() {
  
  var courses =
    JSON.parse(localStorage.getItem("courseBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📚 All Courses</h2>';
  
  if (courses.length === 0) {
    
    html += '<p>No  courses have been added yet.</p>';
    
  } else {
    
    for (var i = 0; i < courses.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      
      html += '<h3>' + courses[i].name + '</h3>';
      
      html += '<p><b>Institution:</b> ' + courses[i].institution + '</p>';
      
      html += '<p><b>Department:</b> ' +  courses[i].department + '</p>';
      
      html += '<p><b>Level:</b> ' + courses[i].level + '</p>';
      
      html += '<p><b>Status:</b> ' +  courses[i].status + '</p>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<br>';
  
  html += '<button onclick="courseManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editCourses() {
  
  var courses =
    JSON.parse(localStorage.getItem("courseBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Courses</h2>';
  
  if (courses.length === 0) {
    
    html += '<p>No courses available.</p>';
    
  } else {
    
    for (var i = 0; i < courses.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      
      html += '<h3>' + courses[i].name + '</h3>';
      
      html += '<p><b>Institution:</b> ' + courses[i].institution + '</p>';
      
      html += '<p><b>Department:</b> ' + courses[i].department + '</p>';
      
      html += '<p><b>Level:</b> ' + courses[i].level + '</p>';
      
      html += '<button onclick="editCourseForm(' + i + ')">✏ Edit</button> ';
      
      html += '<button onclick="deleteCourse(' + i + ')">🗑 Delete</button>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<br>';
  
  html += '<button onclick="courseManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editCourseForm(index) {
  
  var courses =
    JSON.parse(localStorage.getItem("courseBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Course</h2>';
  
  html += '<input id="editCourseName" value="' +
    courses[index].name +
    '" placeholder="Course Name"><br><br>';
  
  html += '<button onclick="updateCourse(' + index + ')">💾 Save Changes</button> ';
  
  html += '<button onclick="editCourses()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function updateCourse(index) {
  
  var courses =
    JSON.parse(localStorage.getItem("courseBank")) || [];
  
  var course =
    document.getElementById("editCourseName").value.trim();
  
  if (course === "") {
    
    alert("Please enter a  course name.");
    
    return;
    
  }
  
  // Prevent duplicate course in the same Institution/Department/Level
  for (var i = 0; i < courses.length; i++) {
    
    if (
      i !== index &&
      courses[i].institution === courses[index].institution &&
      courses[i].department === courses[index].department &&
      courses[i].level === courses[index].level &&
      courses[i].name.toLowerCase() === course.toLowerCase()
    ) {
      
      alert("This course already exists.");
      
      return;
      
    }
    
  }
  
  courses[index].name = course;
  
  localStorage.setItem(
    "courseBank",
    JSON.stringify(courses)
  );
  
  alert("✅ Course updated successfully!");
  
  editCourses();
  
}

function deleteCourse(index) {
  
  var courses =
    JSON.parse(localStorage.getItem("courseBank")) || [];
  
  if (!confirm("⚠ Are you sure you want to delete this course?")) {
    return;
  }
  
  courses.splice(index, 1);
  
  localStorage.setItem(
    "courseBank",
    JSON.stringify(courses)
  );
  
  editCourses();
  
  setTimeout(function() {
    alert("🗑 Course deleted successfully!");
  }, 100);
  
}