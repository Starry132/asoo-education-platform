function courseBank() {
  
  var courses = JSON.parse(localStorage.getItem("courseBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📚 Course Bank</h2>';
  
  html += '<p>Total Courses: <b>' + courses.length + '</b></p>';
  
  html += '<br>';
  
  html += '<div class="library-bank-buttons">';

html += '<button onclick="addCourse()">➕ Add Course</button>';

html += '<button onclick="viewCourses()">📖 View Courses</button>';

html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';

html += '</div>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function addCourse() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Add New Course</h2>';
  
  html += '<input id="courseName" placeholder="Enter Course Name"><br><br>';
  
  html += '<button onclick="saveCourse()">💾 Save Course</button>';
  
  html += ' ';
  
  html += '<button onclick="courseBank()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function viewCourses() {
  
  var courseNames = JSON.parse(localStorage.getItem("courseBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📖 All Courses</h2>';
  
  if (courses.length === 0) {
    
    html += '<p>No courses have been added yet.</p>';
    
  } else {
    
    for (var i = 0; i < courses.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:10px;border-radius:10px;">';
      
      html += '<b>' + (i + 1) + '.</b> ' + courses[i];
      
      html += '</div>';
      
    }
    
  }
  
  html += '<br>';
  
  html += '<button onclick="courseBank()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}
function saveCourse() {
  
  var course = document.getElementById("courseName").value.trim();
  
  if (course === "") {
    alert("Please enter a course name.");
    return;
  }
  
  var courses = JSON.parse(localStorage.getItem("courseBank")) || [];
  
  // Prevent duplicate courses
  if (courses.includes(course)) {
    alert("This cpurse already exists.");
    return;
  }
  
  courses.push(course);
  
  localStorage.setItem("courseBank", JSON.stringify(courses));
  
  alert("✅ Course added successfully!");
  
  courseBank();
  
}
