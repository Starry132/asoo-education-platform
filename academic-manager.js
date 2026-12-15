/* =========================================
   ACADEMIC SESSION MANAGER
========================================= */

const ACADEMIC_SESSION_KEY = "academicSessions";

/* =========================================
   SEMESTER MANAGER
========================================= */

const SEMESTER_KEY = "academicSemesters";

const EXAMINATION_KEY = "academicExaminations";

function getSemesters() {
  
  return JSON.parse(localStorage.getItem(SEMESTER_KEY)) || [];
  
}

function saveSemesters(data) {
  
  localStorage.setItem(
    SEMESTER_KEY,
    JSON.stringify(data)
  );
  
}

function getExaminations() {
  
  return JSON.parse(localStorage.getItem(EXAMINATION_KEY)) || [];
  
}



function saveExaminations(data) {
  
  localStorage.setItem(
    EXAMINATION_KEY,
    JSON.stringify(data)
  );
  
}

function getAcademicSessions() {
  
  return JSON.parse(localStorage.getItem(ACADEMIC_SESSION_KEY)) || [];
  
}

function saveAcademicSessions(data) {
  
  localStorage.setItem(
    ACADEMIC_SESSION_KEY,
    JSON.stringify(data)
  );
  
}

function academicSessionManager() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📅 Academic Manager</h2>';
  
  html += '<p>Select the Academic Module you want to manage.</p><br>';
  
  html += '<button onclick="academicSessionModule()">📅 Academic Session Manager</button><br><br>';
  
  html += '<button onclick="semesterManager()">📚 Semester Manager</button><br><br>';
  
  html += '<button onclick="examinationManager()">📝 Examination Manager</button><br><br>';
  
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   ADD ACADEMIC SESSION
========================================= */

function academicSessionModule() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📅 Academic Session Manager</h2>';
  
  html += '<button onclick="addAcademicSession()">➕ Add Academic Session</button><br><br>';
  
  html += '<button onclick="viewAcademicSessions()">👁 View Academic Sessions</button><br><br>';
  
  html += '<button onclick="academicSessionManager()">⬅ Academic Manager</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function addAcademicSession() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Add Academic Session</h2>';
  
  html += '<label><b>Academic Session</b></label><br><br>';
  
  html += '<input type="text" id="academicSession" placeholder="Example: 2026/2027"><br><br>';
  
  html += '<button onclick="saveAcademicSession()">💾 Save Session</button> ';
  
  html += '<button onclick="academicSessionManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   SAVE ACADEMIC SESSION
========================================= */

function saveAcademicSession() {
  
  let session =
    document.getElementById("academicSession").value.trim();
  
  if (session === "") {
    
    alert("Please enter Academic Session.");
    
    return;
    
  }
  
  let sessions = getAcademicSessions();
  
  let exists = sessions.find(function(item) {
    
    return item.session.toLowerCase() === session.toLowerCase();
    
  });
  
  if (exists) {
    
    alert("Academic Session already exists.");
    
    return;
    
  }
  
  sessions.push({
    
    id: Date.now(),
    
    session: session
    
  });
  
  saveAcademicSessions(sessions);
  
  alert("✅ Academic Session Added Successfully.");
  
  academicSessionManager();
  
}

/* =========================================
   VIEW ACADEMIC SESSIONS
========================================= */

function viewAcademicSessions() {
  
  let sessions = getAcademicSessions();
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📅 Academic Sessions</h2><br>';
  
  if (sessions.length === 0) {
    
    html += "<p>No Academic Session has been added.</p>";
    
  } else {
    
    sessions.forEach(function(item, index) {
      
      html +=
  '<div style="padding:12px;border:1px solid #ddd;border-radius:8px;margin-bottom:10px;">';

html +=
  '<b>' + (index + 1) + '.</b> ' + item.session;

html += '<br><br>';

html +=
  '<button onclick="editAcademicSession(' +
  item.id +
  ')">✏ Edit</button> ';

html +=
  '<button onclick="deleteAcademicSession(' +
  item.id +
  ')" style="background:#dc3545;color:white;">🗑 Delete</button>';

html +=
  '</div>';
      
    });
    
  }
  
  html += '<br>';
  
  html +=
    '<button onclick="academicSessionManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   EDIT ACADEMIC SESSION
========================================= */

function editAcademicSession(id) {
  
  let sessions = getAcademicSessions();
  
  let session = sessions.find(function(item) {
    
    return item.id === id;
    
  });
  
  if (!session) {
    
    alert("Academic Session not found.");
    
    return;
    
  }
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Academic Session</h2><br>';
  
  html += '<label><b>Academic Session</b></label><br><br>';
  
  html += '<input type="text" id="editAcademicSession" value="' +
    session.session +
    '"><br><br>';
  
  html += '<button onclick="updateAcademicSession(' +
    id +
    ')">💾 Update</button><br><br>';
  
  html += '<button onclick="viewAcademicSessions()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   UPDATE ACADEMIC SESSION
========================================= */

function updateAcademicSession(id) {
  
  let sessions = getAcademicSessions();
  
  let newSession =
    document.getElementById("editAcademicSession").value.trim();
  
  if (newSession === "") {
    
    alert("Academic Session cannot be empty.");
    
    return;
    
  }
  
  let duplicate = sessions.find(function(item) {
    
    return item.id !== id &&
      item.session.toLowerCase() === newSession.toLowerCase();
    
  });
  
  if (duplicate) {
    
    alert("Academic Session already exists.");
    
    return;
    
  }
  
  sessions.forEach(function(item) {
    
    if (item.id === id) {
      
      item.session = newSession;
      
    }
    
  });
  
  saveAcademicSessions(sessions);
  
  alert("✅ Academic Session Updated Successfully.");
  
  viewAcademicSessions();
  
}

/* =========================================
   DELETE ACADEMIC SESSION
========================================= */

function deleteAcademicSession(id) {
  
  if (!confirm("Are you sure you want to delete this Academic Session?")) {
    
    return;
    
  }
  
  let sessions = getAcademicSessions();
  
  sessions = sessions.filter(function(item) {
    
    return item.id !== id;
    
  });
  
  saveAcademicSessions(sessions);
  
  alert("🗑 Academic Session Deleted Successfully.");
  
  viewAcademicSessions();
  
}

function semesterManager() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📚 Semester Manager</h2>';
  
  html += '<button onclick="addSemester()">➕ Add Semester</button><br><br>';
  
  html += '<button onclick="viewSemesters()">👁 View Semesters</button><br><br>';
  
  html += '<button onclick="academicSessionManager()">⬅ Academic Manager</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function addSemester() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Add Semester</h2>';
  
  html += '<label><b>Semester Name</b></label><br><br>';
  
  html += '<input type="text" id="semesterName" placeholder="Example: First Semester"><br><br>';
  
  html += '<button onclick="saveSemester()">💾 Save Semester</button> ';
  
  html += '<button onclick="semesterManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function saveSemester() {
  
  let semester =
    document.getElementById("semesterName").value.trim();
  
  if (semester === "") {
    
    alert("Please enter Semester.");
    
    return;
    
  }
  
  let semesters = getSemesters();
  
  let exists = semesters.find(function(item) {
    
    return item.name.toLowerCase() === semester.toLowerCase();
    
  });
  
  if (exists) {
    
    alert("Semester already exists.");
    
    return;
    
  }
  
  semesters.push({
    
    id: Date.now(),
    
    name: semester
    
  });
  
  saveSemesters(semesters);
  
  alert("✅ Semester Added Successfully.");
  
  semesterManager();
  
}

function viewSemesters() {
  
  let semesters = getSemesters();
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📚 Semesters</h2><br>';
  
  if (semesters.length === 0) {
    
    html += "<p>No Semester has been added.</p>";
    
  } else {
    
    semesters.forEach(function(item, index) {
      
      html += '<div style="padding:12px;border:1px solid #ddd;border-radius:8px;margin-bottom:10px;">';
      
      html += '<b>' + (index + 1) + '.</b> ' + item.name;
      
      html += '<br><br>';
      
      html += '<button onclick="editSemester(' + item.id + ')">✏ Edit</button> ';

html += '<button onclick="deleteSemester(' + item.id + ')" style="background:#dc3545;color:white;">🗑 Delete</button>';
      
      html += '</div>';
      
    });
    
  }
  
  html += '<br>';
  
  html += '<button onclick="semesterManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editSemester(id) {
  
  let semesters = getSemesters();
  
  let semester = semesters.find(function(item) {
    
    return item.id === id;
    
  });
  
  if (!semester) {
    
    alert("Semester not found.");
    
    return;
    
  }
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Semester</h2>';
  
  html += '<input id="editSemesterName" value="' + semester.name + '"><br><br>';
  
  html += '<button onclick="updateSemester(' + id + ')">💾 Update</button><br><br>';
  
  html += '<button onclick="viewSemesters()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function updateSemester(id) {
  
  let semesters = getSemesters();
  
  let newName =
    document.getElementById("editSemesterName").value.trim();
  
  if (newName === "") {
    
    alert("Semester cannot be empty.");
    
    return;
    
  }
  
  let duplicate = semesters.find(function(item) {
    
    return item.id !== id &&
      item.name.toLowerCase() === newName.toLowerCase();
    
  });
  
  if (duplicate) {
    
    alert("Semester already exists.");
    
    return;
    
  }
  
  semesters.forEach(function(item) {
    
    if (item.id === id) {
      
      item.name = newName;
      
    }
    
  });
  
  saveSemesters(semesters);
  
  alert("✅ Semester Updated Successfully.");
  
  viewSemesters();
  
}
function deleteSemester(id) {
  
  if (!confirm("Delete this Semester?")) {
    
    return;
    
  }
  
  let semesters = getSemesters();
  
  semesters = semesters.filter(function(item) {
    
    return item.id !== id;
    
  });
  
  saveSemesters(semesters);
  
  alert("🗑 Semester Deleted Successfully.");
  
  viewSemesters();
  
}

function examinationManager() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📝 Examination Manager</h2>';
  
  html += '<button onclick="addExamination()">➕ Add Examination</button><br><br>';
  
  html += '<button onclick="viewExaminations()">👁 View Examinations</button><br><br>';
  
  html += '<button onclick="academicSessionManager()">⬅ Academic Manager</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function addExamination() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Add Examination</h2>';
  
  html += '<label><b>📅 Academic Session</b></label><br><br>';
  
  html += '<select id="examinationSession" onchange="loadExaminationSemesters()"></select><br><br>';
  
  html += '<label><b>📚 Semester</b></label><br><br>';
  
  html += '<select id="examinationSemester"></select><br><br>';
  
  html += '<label><b>📝 Examination Name</b></label><br><br>';
  
  html += '<input type="text" id="examinationName" placeholder="Example: First Semester Examination"><br><br>';
  
  html += '<button onclick="saveExamination()">💾 Save Examination</button>';
  
  html += '<button onclick="examinationManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
  loadExaminationSessions();
  
}

function saveExamination() {
  
  let session =
    document.getElementById("examinationSession").value;
  
  let semester =
    document.getElementById("examinationSemester").value;
  
  let examination =
    document.getElementById("examinationName").value.trim();
  
  if (
    session === "" ||
    semester === "" ||
    examination === ""
  ) {
    
    alert("Please complete all fields.");
    
    return;
    
  }
  
  let examinations = getExaminations();
  
  let exists = examinations.find(function(item) {
    
    return (
      item.session === session &&
      item.semester === semester &&
      item.name.toLowerCase() === examination.toLowerCase()
    );
    
  });
  
  if (exists) {
    
    alert("This examination already exists.");
    
    return;
    
  }
  
  examinations.push({
    
    id: Date.now(),
    
    session: session,
    
    semester: semester,
    
    name: examination
    
  });
  
  saveExaminations(examinations);
  
  alert("✅ Examination Added Successfully.");
  
  examinationManager();
  
}

function viewExaminations() {
  
  let examinations = getExaminations();
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📝 Examinations</h2><br>';
  
  if (examinations.length === 0) {
    
    html += "<p>No Examination has been added.</p>";
    
  } else {
    
    examinations.forEach(function(item, index) {
      
      html += '<div style="padding:12px;border:1px solid #ddd;border-radius:8px;margin-bottom:10px;">';
      
      html += '<b>' + (index + 1) + '.</b> ' + item.name;
      
      html += '<br>Session: ' + item.session;

html += '<br>Semester: ' + item.semester;
      
      html += '<br><br>';
      
      html += '<button onclick="editExamination(' + item.id + ')">✏ Edit</button> ';
      
      html += '<button onclick="deleteExamination(' + item.id + ')" style="background:#dc3545;color:white;">🗑 Delete</button>';
      
      html += '</div>';
      
    });
    
  }
  
  html += '<br>';
  
  html += '<button onclick="examinationManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editExamination(id) {
  
  let examinations = getExaminations();
  
  let examination = examinations.find(function(item) {
    
    return item.id === id;
    
  });
  
  if (!examination) {
    
    alert("Examination not found.");
    
    return;
    
  }
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Examination</h2><br>';
  
  html += '<label><b>Examination Name</b></label><br><br>';
  
  html += '<input type="text" id="editExaminationName" value="' +
    examination.name +
    '"><br><br>';
  
  html += '<button onclick="updateExamination(' +
    id +
    ')">💾 Update</button><br><br>';
  
  html += '<button onclick="viewExaminations()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function updateExamination(id) {
  
  let examinations = getExaminations();
  
  let newName =
    document.getElementById("editExaminationName").value.trim();
  
  if (newName === "") {
    
    alert("Examination Name cannot be empty.");
    
    return;
    
  }
  
  let duplicate = examinations.find(function(item) {
    
    return item.id !== id &&
      item.name.toLowerCase() === newName.toLowerCase();
    
  });
  
  if (duplicate) {
    
    alert("Examination already exists.");
    
    return;
    
  }
  
  examinations.forEach(function(item) {
    
    if (item.id === id) {
      
      item.name = newName;
      
    }
    
  });
  
  saveExaminations(examinations);
  
  alert("✅ Examination Updated Successfully.");
  
  viewExaminations();
  
}

function deleteExamination(id) {
  
  if (!confirm("Are you sure you want to delete this Examination?")) {
    
    return;
    
  }
  
  let examinations = getExaminations();
  
  examinations = examinations.filter(function(item) {
    
    return item.id !== id;
    
  });
  
  saveExaminations(examinations);
  
  alert("🗑 Examination Deleted Successfully.");
  
  viewExaminations();
  
}

function loadExaminationSessions() {
  
  let sessions = getAcademicSessions();
  
  let select =
    document.getElementById("examinationSession");
  
  if (!select) return;
  
  select.innerHTML =
    '<option value="">Select Academic Session</option>';
  
  sessions.forEach(function(item) {
    
    select.innerHTML +=
      '<option value="' + item.session + '">' +
      item.session +
      '</option>';
    
  });
  
}

function loadExaminationSemesters() {
  
  let semesters = getSemesters();
  
  let select =
    document.getElementById("examinationSemester");
  
  if (!select) return;
  
  select.innerHTML =
    '<option value="">Select Semester</option>';
  
  semesters.forEach(function(item) {
    
    select.innerHTML +=
      '<option value="' + item.name + '">' +
      item.name +
      '</option>';
    
  });
  
}
