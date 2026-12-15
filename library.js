// ===============================
// DIGITAL LIBRARY MODULE
// ===============================

function getSchoolLibraryBooks() {
  var allBooks = JSON.parse(localStorage.getItem("libraryBank")) || [];
  var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return allBooks;

  var mySchool = (student.institution || student.school || "").trim().toLowerCase();
  if (!mySchool) return allBooks;

  return allBooks.filter(function(item) {
    var itemSchool = (item.institution || item.school || "").trim().toLowerCase();
    return itemSchool === mySchool;
  });
}

function getSchoolLibraryCourses() {
  var allCourses = JSON.parse(localStorage.getItem("courseBank")) || [];
  var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return allCourses;

  var mySchool = (student.institution || student.school || "").trim().toLowerCase();
  if (!mySchool) return allCourses;

  return allCourses.filter(function(c) {
    var cSchool = (c.institution || c.school || "").trim().toLowerCase();
    return cSchool === mySchool;
  });
}

function digitalLibraryHome() {
  var html = "";
  html += '<div class="library-container">';
  html += '<div class="library-title">📚 Digital Library</div>';
  html += '<div class="library-search">';
  html += '<input type="text" placeholder="🔍 Search books, notes or materials...">';
  html += '</div>';
  html += '<div class="library-courses">';
  html += '<div class="course-card">📘 Mathematics</div>';
  html += '<div class="course-card">🧪 Chemistry</div>';
  html += '<div class="course-card">⚛ Physics</div>';
  html += '<div class="course-card">🧬 Biology</div>';
  html += '<div class="course-card">💻 Computer Science</div>';
  html += '<div class="course-card">📖 English</div>';
  html += '</div>';
  html += '<div class="library-coming">';
  html += '<h3>🚀 Digital Library is being upgraded...</h3>';
  html += '<p>A modern online library is under construction.</p>';
  html += '<p>✔ PDF Books</p>';
  html += '<p>✔ Lecture Notes</p>';
  html += '<p>✔ Past Questions</p>';
  html += '<p>✔ Interactive Reading</p>';
  html += '<p>✔ Premium Library</p>';
  html += '</div>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}

function studentLibrary() {
  var library = getSchoolLibraryBooks();
  var courses = getSchoolLibraryCourses();
  var filter = localStorage.getItem("libraryCourse") || "All";

  var html = "";
  html += '<div class="card">';
  html += '<h2>📚 Study Library</h2><br>';
  html += '<select id="libraryCourse" onchange="changeLibraryCourse()">';
  html += '<option value="All"' + (filter === "All" ? " selected" : "") + '>📚 All Courses</option>';

  for (var i = 0; i < courses.length; i++) {
    var courseName = courses[i].name || courses[i].courseName || courses[i];
    html += '<option value="' + courseName + '"' +
      (filter === courseName ? " selected" : "") +
      '>' + courseName + '</option>';
  }

  html += '</select><br><br>';
  html += '<input type="text" id="librarySearch" placeholder="🔍 Search by title..." style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;"><br><br>';
  html += '<button onclick="searchLibrary()">🔍 Search</button><br><br><br>';

  if (library.length === 0) {
    html += '<p>No learning materials are available for your school yet.</p>';
  } else {
    var found = false;
    for (var j = 0; j < library.length; j++) {
      if (filter !== "All" && library[j].course !== filter) {
        continue;
      }
      found = true;
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<h3>' + library[j].title + '</h3>';
      html += '<p><b>Course:</b> ' + library[j].course + '</p>';
      html += '<p><b>Type:</b> ' + library[j].type + '</p>';
      html += '<button onclick="openStudentMaterial(' + library[j].id + ')">📖 Open</button>';
      html += '</div>';
    }
    if (!found) {
      html += '<p>No materials found for this course.</p>';
    }
  }

  html += '<br><button onclick="window.location.href=\'index.html\'">🏠 Dashboard</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}

function changeLibraryCourse() {
  var course = document.getElementById("libraryCourse").value;
  localStorage.setItem("libraryCourse", course);
  studentLibrary();
}

function openStudentMaterial(id) {
  var library = getSchoolLibraryBooks();
  var material = null;

  for (var i = 0; i < library.length; i++) {
    if (library[i].id === id) {
      material = library[i];
      break;
    }
  }

  if (!material) {
    alert("Material not found.");
    return;
  }

  var html = "";
  html += '<div class="card">';
  html += '<h2>' + material.title + '</h2>';
  html += '<p><b>Course:</b> ' + material.course + '</p>';
  html += '<p><b>Type:</b> ' + material.type + '</p>';
  html += '<hr>';

  if (material.type === "Lesson") {
    html += '<div style="text-align:left;line-height:1.8;">';
    html += material.content;
    html += '</div>';
  } else {
    html += '<p>📎 This file will be available for viewing and downloading in the next update.</p>';
  }

  html += '<br><br>';
  html += '<button onclick="studentLibrary()">⬅ Back to Library</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}

function searchLibrary() {
  var keyword = document.getElementById("librarySearch").value.trim().toLowerCase();
  if (keyword === "") {
    studentLibrary();
    return;
  }

  var library = getSchoolLibraryBooks();
  var html = "";
  html += '<div class="card">';
  html += '<h2>🔍 Search Results</h2>';

  var found = false;
  for (var i = 0; i < library.length; i++) {
    if ((library[i].title || "").toLowerCase().indexOf(keyword) !== -1) {
      found = true;
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<h3>' + library[i].title + '</h3>';
      html += '<p><b>Course:</b> ' + library[i].course + '</p>';
      html += '<p><b>Type:</b> ' + library[i].type + '</p>';
      html += '<button onclick="openStudentMaterial(' + library[i].id + ')">📖 Open</button>';
      html += '</div>';
    }
  }

  if (!found) {
    html += '<p>No matching materials found for your school.</p>';
  }

  html += '<br><button onclick="studentLibrary()">⬅ Back to Library</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}
