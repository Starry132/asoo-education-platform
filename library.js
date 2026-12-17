// ===============================
// DIGITAL LIBRARY MODULE - PART 1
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

function isLibraryLockedForCurrentStudent() {
  if (typeof isPremiumGateEnabled === "function" && !isPremiumGateEnabled()) {
    return false;
  }
  var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return false;
  if (typeof isStudentPremium === "function" && isStudentPremium(student)) {
    return false;
  }
  return true;
}

function buildLibraryBookCard(item, locked) {
  var badge = locked ?
    ' <span style="background:#fff3cd;color:#856404;border:1px solid #ffc107;padding:2px 8px;border-radius:12px;font-size:12px;font-weight:bold;vertical-align:middle;">🔒 Premium</span>' :
    ' <span style="background:#d4edda;color:#155724;border:1px solid #28a745;padding:2px 8px;border-radius:12px;font-size:12px;font-weight:bold;vertical-align:middle;">⭐ Unlocked</span>';
  
  var btnLabel = locked ? "🔒 Unlock Premium" : "📖 Open";
  var btnStyle = locked ? ' style="background:#ff9800;color:white;"' : "";
  
  var card = '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
  card += '<h3>' + item.title + badge + '</h3>';
  card += '<p><b>Course:</b> ' + item.course + '</p>';
  card += '<p><b>Type:</b> ' + item.type + '</p>';
  card += '<button onclick="openStudentMaterial(' + item.id + ')"' + btnStyle + '>' + btnLabel + '</button>';
  card += '</div>';
  return card;
}
// ===============================
// DIGITAL LIBRARY MODULE - PART 2
// ===============================

function digitalLibraryHome() {
  var html = '<div class="library-container">';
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
  html += '</div></div>';
  document.getElementById("app").innerHTML = html;
}

function studentLibrary() {
  var library = getSchoolLibraryBooks();
  var courses = getSchoolLibraryCourses();
  var filter = localStorage.getItem("libraryCourse") || "All";
  var locked = isLibraryLockedForCurrentStudent();
  
  var html = '<div class="card">';
  html += '<h2>📚 Study Library</h2><br>';
  
  if (locked) {
    html += '<p style="background:#fff3cd;color:#856404;padding:10px;border-radius:8px;">Free Plan: You can browse titles below. Activate <b>Premium VIP Access</b> to open any book or note.</p><br>';
  }
  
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
      html += buildLibraryBookCard(library[j], locked);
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
  if (typeof checkStudentCanAccessFeature === "function" && !checkStudentCanAccessFeature("Study Library Material")) {
    return;
  }
  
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
  
  var html = '<div class="card">';
  html += '<h2>' + material.title + '</h2>';
  html += '<p><b>Course:</b> ' + material.course + '</p>';
  html += '<p><b>Type:</b> ' + material.type + '</p><hr>';
  
  if (material.type === "Lesson") {
    html += '<div style="text-align:left;line-height:1.8;">' + material.content + '</div>';
  } else {
    html += '<p>📎 This file will be available for viewing and downloading in the next update.</p>';
  }
  
  html += '<br><br><button onclick="studentLibrary()">⬅ Back to Library</button></div>';
  document.getElementById("app").innerHTML = html;
}

function searchLibrary() {
  var keyword = document.getElementById("librarySearch").value.trim().toLowerCase();
  if (keyword === "") {
    studentLibrary();
    return;
  }
  
  var library = getSchoolLibraryBooks();
  var locked = isLibraryLockedForCurrentStudent();
  var html = '<div class="card"><h2>🔍 Search Results</h2>';
  
  var found = false;
  for (var i = 0; i < library.length; i++) {
    if ((library[i].title || "").toLowerCase().indexOf(keyword) !== -1) {
      found = true;
      html += buildLibraryBookCard(library[i], locked);
    }
  }
  
  if (!found) {
    html += '<p>No matching materials found for your school.</p>';
  }
  
  html += '<br><button onclick="studentLibrary()">⬅ Back to Library</button></div>';
  document.getElementById("app").innerHTML = html;
}