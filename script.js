/* =========================================
   ASOO EDUCATION PLATFORM
   SCRIPT.JS - PART 1
========================================= */

let currentStudent = null;
let currentQuestion = 0;
let currentCourse = "";
let questions = [];
let userAnswers = [];

let timer = null;
let timeLeft = 2700;

const STUDENT_KEY = "studentAccounts";
const LOGIN_KEY = "loggedInStudent";
const RESULT_KEY = "cbtResults";
const QUESTION_KEY = "questionBank";

function getStudents() {
  return JSON.parse(localStorage.getItem(STUDENT_KEY)) || [];
}

function saveStudents(data) {
  localStorage.setItem(STUDENT_KEY, JSON.stringify(data));
}

function getLoggedInStudent() {
  return JSON.parse(localStorage.getItem(LOGIN_KEY));
}

function saveLoggedInStudent(student) {
  localStorage.setItem(LOGIN_KEY, JSON.stringify(student));
}

function logoutStudent() {
  localStorage.removeItem(LOGIN_KEY);
  window.location.href = "login.html";
}

function sameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function registerStudent() {
  const fullName = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const phone = document.getElementById("regPhone").value.trim();
  const institution = document.getElementById("regInstitution").value;
  const department = document.getElementById("regDepartment").value;
  const level = document.getElementById("regLevel").value;
  const parentName = document.getElementById("regParentName").value.trim();
  const parentPhone = document.getElementById("regParentPhone").value.trim();
  const parentEmail = document.getElementById("regParentEmail").value.trim().toLowerCase();
  const password = document.getElementById("regPassword").value.trim();
  const confirmPassword = document.getElementById("regConfirmPassword").value.trim();

  if (
    !fullName || !email || !phone || !institution || !department ||
    !level || !parentName || !parentPhone || !parentEmail || !password || !confirmPassword
  ) {
    alert("Please complete all fields.");
    return;
  }

  if (password !== confirmPassword) {
    alert("Passwords do not match.");
    return;
  }

  let students = getStudents();

  if (students.find(function(s) { return (s.email || "").trim().toLowerCase() === email; })) {
    alert("Email already exists.");
    return;
  }

  students.push({
    id: Date.now(),
    fullName: fullName,
    email: email,
    phone: phone,
    institution: institution,
    school: institution,
    department: department,
    level: level,
    parentName: parentName,
    parentPhone: parentPhone,
    parentEmail: parentEmail,
    password: password
  });

  saveStudents(students);
  alert("Registration Successful! Please log in.");
  window.location.href = "student-login.html";
}

function loginStudent() {
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value.trim();

  let students = getStudents();

  const student = students.find(function(s) {
    return (s.email || "").trim().toLowerCase() === email && (s.password || "").trim() === password;
  });

  if (!student) {
    alert("Invalid Email or Password");
    return;
  }

  saveLoggedInStudent(student);
  alert("Login Successful");

  if (student.mustChangePassword === true) {
    window.location.href = "change-password.html";
  } else {
    window.location.href = "index.html";
  }
}
/* =========================================
   SCRIPT.JS - PART 2 (CBT ENGINE)
========================================= */

function startTest() {
  currentStudent = getLoggedInStudent();

  if (!currentStudent) {
    alert("Please login first.");
    window.location.href = "login.html";
    return;
  }

  currentCourse = document.getElementById("course").value;
  if (!currentCourse) {
    alert("Please select a course first.");
    return;
  }

  let studentSchool = currentStudent.institution || currentStudent.school || "";
  let allQuestions = JSON.parse(localStorage.getItem(QUESTION_KEY)) || [];

  questions = allQuestions.filter(function(q) {
    let qSchool = q.institution || q.school || "";
    let schoolMatches =
      (qSchool && studentSchool && sameSchool(qSchool, studentSchool)) ||
      (q.institutionId && currentStudent.institutionId && q.institutionId === currentStudent.institutionId);

    let courseMatches = sameSchool(q.course || q.courseCode || "", currentCourse);

    let deptMatches =
      !q.department ||
      !currentStudent.department ||
      sameSchool(q.department, currentStudent.department) ||
      (q.departmentId && currentStudent.departmentId && q.departmentId === currentStudent.departmentId);

    return schoolMatches && courseMatches && deptMatches;
  });

  if (questions.length === 0) {
    alert(
      "No questions found for your school and course yet.\n\n" +
      "Institution: " + studentSchool +
      "\nDepartment: " + (currentStudent.department || "") +
      "\nCourse: " + currentCourse
    );
    return;
  }

  questions.sort(function() { return Math.random() - 0.5; });
  currentQuestion = 0;
  userAnswers = [];
  timeLeft = 2700;

  startTimer();
  showQuestion();
}

function startTimer() {
  clearInterval(timer);
  timer = setInterval(function() {
    timeLeft--;
    updateTimer();
    if (timeLeft <= 0) {
      clearInterval(timer);
      showResult();
    }
  }, 1000);
}

function updateTimer() {
  let minutes = Math.floor(timeLeft / 60);
  let seconds = timeLeft % 60;
  if (seconds < 10) seconds = "0" + seconds;

  let timerBox = document.getElementById("timer");
  if (timerBox) {
    timerBox.innerHTML = "⏰ Time Remaining: " + minutes + ":" + seconds;
  }
}

function showQuestion() {
  let q = questions[currentQuestion];
  let html = "";

  html += '<div class="card">';
  html += '<div id="examHeader"></div><hr>';
  html += '<div id="timer"></div>';
  html += '<h2>Question ' + (currentQuestion + 1) + ' of ' + questions.length + '</h2>';
  html += '<p>' + q.question + '</p>';
  html += '<label><input type="radio" name="answer" value="A"> A. ' + q.optionA + '</label><br><br>';
  html += '<label><input type="radio" name="answer" value="B"> B. ' + q.optionB + '</label><br><br>';
  html += '<label><input type="radio" name="answer" value="C"> C. ' + q.optionC + '</label><br><br>';
  html += '<label><input type="radio" name="answer" value="D"> D. ' + q.optionD + '</label><br><br>';
  html += '<button onclick="previousQuestion()">⬅ Previous</button> ';
  html += '<button onclick="nextQuestion()">Next ➡</button> ';
  html += '<button onclick="reviewAnswers()">📋 Review</button> ';
  html += '<button onclick="showResult()">✅ Submit</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;

  loadExamHeader();
  updateTimer();

  if (userAnswers[currentQuestion]) {
    let radio = document.querySelector('input[name="answer"][value="' + userAnswers[currentQuestion] + '"]');
    if (radio) radio.checked = true;
  }
}

function loadExamHeader() {
  let student = getLoggedInStudent();
  if (!student) return;

  let studentSchool = student.institution || student.school || "";
  let profiles = JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  let profile = profiles.find(function(item) {
    return sameSchool(item.institution || item.school, studentSchool);
  });

  let html = "";
  if (profile && profile.badge) {
    html += '<div style="text-align:center;">';
    html += '<img src="' + profile.badge + '" style="width:70px;height:70px;border-radius:50%;">';
    html += '</div>';
  }

  html += '<h3 style="text-align:center;">' + studentSchool + '</h3>';
  html += '<p><b>👤 Student:</b> ' + student.fullName + '</p>';
  html += '<p><b>🏢 Department:</b> ' + student.department + '</p>';
  html += '<p><b>🎓 Level:</b> ' + student.level + '</p>';
  html += '<p><b>📚 Course:</b> ' + currentCourse + '</p>';

  document.getElementById("examHeader").innerHTML = html;
}

function saveCurrentAnswer() {
  let selected = document.querySelector('input[name="answer"]:checked');
  if (selected) {
    userAnswers[currentQuestion] = selected.value;
  }
}

function nextQuestion() {
  saveCurrentAnswer();
  if (currentQuestion < questions.length - 1) {
    currentQuestion++;
    showQuestion();
  } else {
    alert("You are on the last question.");
  }
}

function previousQuestion() {
  saveCurrentAnswer();
  if (currentQuestion > 0) {
    currentQuestion--;
    showQuestion();
  } else {
    alert("You are on the first question.");
  }
}

function reviewAnswers() {
  saveCurrentAnswer();
  let answered = userAnswers.filter(Boolean).length;
  let remaining = questions.length - answered;

  let html = '<div class="card">';
  html += '<h2>📋 Review Your Answers</h2>';
  html += '<p><b>Student:</b> ' + currentStudent.fullName + '</p>';
  html += '<p><b>Course:</b> ' + currentCourse + '</p>';
  html += '<hr>';
  html += '<p>✅ Answered: <b>' + answered + '</b></p>';
  html += '<p>❌ Remaining: <b>' + remaining + '</b></p>';
  html += '<hr>';

  for (let i = 0; i < questions.length; i++) {
    let status = userAnswers[i] ? "✅ Answered" : "❌ Not Answered";
    let color = userAnswers[i] ? "#28a745" : "#dc3545";

    html += '<div style="padding:12px;margin-bottom:10px;border:1px solid #ddd;border-radius:10px;">';
    html += '<button onclick="goToQuestion(' + i + ')">Question ' + (i + 1) + '</button> ';
    html += '<span style="color:' + color + ';font-weight:bold;">' + status + '</span>';
    html += '</div>';
  }

  html += '<br>';
  html += '<button onclick="showQuestion()">⬅ Back to Test</button> ';
  html += '<button onclick="showResult()">✅ Submit Test</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}

function goToQuestion(index) {
  saveCurrentAnswer();
  currentQuestion = index;
  showQuestion();
}
/* =========================================
   SCRIPT.JS - PART 3A (RESULTS & ANALYTICS)
========================================= */

function showResult() {
  saveCurrentAnswer();
  clearInterval(timer);

  let student = JSON.parse(localStorage.getItem("loggedInStudent")) || currentStudent || {};
  let activeCourse =
    currentCourse ||
    localStorage.getItem("selectedCourse") ||
    (questions[0] && (questions[0].course || questions[0].courseCode)) ||
    "General Course";

  let score = 0;
  for (let i = 0; i < questions.length; i++) {
    if (userAnswers[i] === questions[i].answer) score++;
  }

  let percentage = (score / questions.length) * 100;
  let grade = "F";
  if (percentage >= 80) grade = "A";
  else if (percentage >= 70) grade = "B";
  else if (percentage >= 60) grade = "C";
  else if (percentage >= 50) grade = "D";

  let studentSchool = student.institution || student.school || "";
  let results = JSON.parse(localStorage.getItem("cbtResults")) || [];

  results.push({
    student: student.fullName || "Student",
    studentEmail: student.email || "",
    institution: studentSchool,
    school: studentSchool,
    department: student.department || "General",
    level: student.level || "100 Level",
    course: activeCourse,
    score: score,
    total: questions.length,
    percentage: percentage.toFixed(2),
    grade: grade,
    date: new Date().toLocaleString()
  });

  localStorage.setItem("cbtResults", JSON.stringify(results));

  let html = '<div class="card" id="resultSlip">';
  let profiles = JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  let profile = profiles.find(function(item) {
    return sameSchool(item.institution || item.school, studentSchool);
  });

  if (profile && profile.badge) {
    html += '<center><img src="' + profile.badge + '" style="width:90px;height:90px;border-radius:50%;margin-bottom:10px;"></center>';
  }

  html += '<h2>🎉 Examination Completed</h2><hr>';

  if (student.photo) {
    html += '<center><img src="' + student.photo + '" style="width:120px;height:120px;border-radius:50%;border:3px solid #003366;object-fit:cover;"></center><br>';
  }

  html += '<h3 style="text-align:center;">' + (student.fullName || "Student") + '</h3>';
  html += '<p><b>Institution:</b> ' + studentSchool + '</p>';
  html += '<p><b>Department:</b> ' + (student.department || "General") + '</p>';
  html += '<p><b>Level:</b> ' + (student.level || "100 Level") + '</p>';
  html += '<p><b>Course:</b> ' + activeCourse + '</p>';
  html += '<hr><h3>Result</h3>';
  html += '<p><b>Score:</b> ' + score + '/' + questions.length + '</p>';
  html += '<p><b>Percentage:</b> ' + percentage.toFixed(2) + '%</p>';
  html += '<p><b>Grade:</b> ' + grade + '</p><br>';
  html += '<button onclick="printResultSlip()">🖨 Print Result</button> ';
  html += '<button onclick="viewResults()">📊 My Results</button> ';
  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}

function viewResults() {
  var loggedInStudent = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (!loggedInStudent) {
    alert("Please login first.");
    window.location.href = "login.html";
    return;
  }

  var studentSchool = loggedInStudent.institution || loggedInStudent.school || "";
  var results = JSON.parse(localStorage.getItem("cbtResults")) || [];

  var html = '<div class="card"><h2>📊 My Results</h2>';
  var found = false;

  for (var i = 0; i < results.length; i++) {
    var rSchool = results[i].institution || results[i].school || "";
    var matchesStudent =
      (loggedInStudent.email && results[i].studentEmail && sameSchool(results[i].studentEmail, loggedInStudent.email)) ||
      sameSchool(results[i].student, loggedInStudent.fullName);
    var matchesSchool = !rSchool || sameSchool(rSchool, studentSchool);

    if (matchesStudent && matchesSchool) {
      found = true;
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<p><b>Course:</b> ' + results[i].course + '</p>';
      html += '<p><b>Score:</b> ' + results[i].score + '/' + results[i].total + '</p>';
      html += '<p><b>Percentage:</b> ' + results[i].percentage + '%</p>';
      html += '<p><b>Grade:</b> ' + results[i].grade + '</p>';
      html += '<p><b>Date:</b> ' + results[i].date + '</p>';
      html += '</div>';
    }
  }

  if (!found) {
    html += "<p>No previous results found.</p>";
  }

  html += '<button onclick="location.reload()">🏠 Dashboard</button></div>';
  document.getElementById("app").innerHTML = html;
}

function loadDashboardStats() {
  if (!document.getElementById("liveStats")) return;

  var allStudents = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  var allResults = JSON.parse(localStorage.getItem("cbtResults")) || [];

  var students = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allStudents) : allStudents;
  var results = typeof filterByActiveSchool === "function" ? filterByActiveSchool(allResults) : allResults;

  var totalStudents = students.length;
  var totalTests = results.length;
  var highest = 0, average = 0, pass = 0, fail = 0;

  if (totalTests > 0) {
    var total = 0;
    for (var i = 0; i < results.length; i++) {
      var percent = Number(results[i].percentage);
      total += percent;
      if (percent > highest) highest = percent;
      if (percent >= 50) pass++;
      else fail++;
    }
    average = total / totalTests;
  }

  var passRate = totalTests > 0 ? ((pass / totalTests) * 100).toFixed(1) : 0;
  var failRate = totalTests > 0 ? ((fail / totalTests) * 100).toFixed(1) : 0;

  document.getElementById("liveStats").innerHTML =
    '<h3>📈 Dashboard Analytics</h3>' +
    '<div class="stats-grid">' +
    '<div class="stat-card"><h2>' + totalStudents + '</h2><p>👥 Students</p></div>' +
    '<div class="stat-card"><h2>' + totalTests + '</h2><p>📝 Tests</p></div>' +
    '<div class="stat-card"><h2>' + highest.toFixed(1) + '%</h2><p>🏆 Highest</p></div>' +
    '<div class="stat-card"><h2>' + average.toFixed(1) + '%</h2><p>⭐ Average</p></div>' +
    '<div class="stat-card"><h2>' + passRate + '%</h2><p>✅ Pass Rate</p></div>' +
    '<div class="stat-card"><h2>' + failRate + '%</h2><p>❌ Fail Rate</p></div>' +
    '</div>';
}
/* =========================================
   SCRIPT.JS - PART 3B (DROPDOWNS & INIT)
========================================= */

function loadStudentCourses() {
  var courseSelect = document.getElementById("course");
  if (!courseSelect) return;

  var student = getLoggedInStudent();
  var studentSchool = student ? (student.institution || student.school || "") : "";
  var studentDept = student ? (student.department || "") : "";

  var courses = JSON.parse(localStorage.getItem("courseBank")) || [];
  courseSelect.innerHTML = '<option value="">Select Course</option>';

  for (var i = 0; i < courses.length; i++) {
    var cSchool = courses[i].institution || courses[i].school || "";
    var cDept = courses[i].department || "";
    var schoolOk = !studentSchool || (cSchool && sameSchool(cSchool, studentSchool));
    var deptOk = !studentDept || !cDept || sameSchool(cDept, studentDept);

    if (schoolOk && deptOk) {
      var courseName = courses[i].name || courses[i].courseName || courses[i];
      courseSelect.innerHTML += '<option value="' + courseName + '">' + courseName + '</option>';
    }
  }
}

function loadInstitutionDropdown() {
  var institutionSelect = document.getElementById("regInstitution");
  if (!institutionSelect) return;

  var institutions = JSON.parse(localStorage.getItem("institutionBank")) || [];
  var schools = JSON.parse(localStorage.getItem("schools")) || [];
  var names = [];

  institutions.forEach(function(item) { if (item.name) names.push(item.name); });
  schools.forEach(function(item) { if (item.name && !names.includes(item.name)) names.push(item.name); });

  institutionSelect.innerHTML = '<option value="">Select Institution</option>';
  for (var i = 0; i < names.length; i++) {
    institutionSelect.innerHTML += '<option value="' + names[i] + '">' + names[i] + '</option>';
  }
}

function loadDepartmentDropdown() {
  var institution = document.getElementById("regInstitution").value;
  var departmentSelect = document.getElementById("regDepartment");
  if (!departmentSelect) return;

  var departments = JSON.parse(localStorage.getItem("departmentBank")) || [];
  departmentSelect.innerHTML = '<option value="">Select Department</option>';

  for (var i = 0; i < departments.length; i++) {
    var deptSchool = departments[i].institution || departments[i].school || "";
    if (sameSchool(deptSchool, institution)) {
      var deptName = departments[i].name || departments[i].departmentName || departments[i];
      departmentSelect.innerHTML += '<option value="' + deptName + '">' + deptName + '</option>';
    }
  }
}

function goToStudentDashboard() {
  location.reload();
}

window.onload = function() {
  var loggedInStudent = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (loggedInStudent) {
    if (document.getElementById("profileName")) document.getElementById("profileName").innerHTML = loggedInStudent.fullName;
    if (document.getElementById("profileInstitution")) document.getElementById("profileInstitution").innerHTML = loggedInStudent.institution;
    if (document.getElementById("profileDepartment")) document.getElementById("profileDepartment").innerHTML = loggedInStudent.department;
    if (document.getElementById("profileLevel")) document.getElementById("profileLevel").innerHTML = loggedInStudent.level;
    loadInstitutionProfile();
  }

  loadInstitutionDropdown();
  loadStudentCourses();
  loadDashboardStats();
};

function initializeStudentDashboard() {
  var loggedInStudent = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (!loggedInStudent) {
    window.location.href = "login.html";
    return;
  }

  document.getElementById("profileName").textContent = loggedInStudent.fullName || "";
  document.getElementById("profileInstitution").textContent = loggedInStudent.institution || "";
  document.getElementById("profileDepartment").textContent = loggedInStudent.department || "";
  document.getElementById("profileLevel").textContent = loggedInStudent.level || "";
  document.getElementById("profileParentName").textContent = loggedInStudent.parentName || "";
  document.getElementById("profileParentPhone").textContent = loggedInStudent.parentPhone || "";
  document.getElementById("profileParentEmail").textContent = loggedInStudent.parentEmail || "";

  if (typeof loadStudentCourses === "function") loadStudentCourses();
  loadPlatformInformation();
}

if (document.getElementById("profileName")) {
  initializeStudentDashboard();
}

function loadPlatformInformation() {
  var container = document.getElementById("availableCourses");
  if (!container) return;

  var student = getLoggedInStudent();
  var studentSchool = student ? (student.institution || student.school || "") : "";
  var allCourses = JSON.parse(localStorage.getItem("courseBank")) || [];
  var courses = allCourses.filter(function(c) {
    var cSchool = c.institution || c.school || "";
    return !studentSchool || (cSchool && sameSchool(cSchool, studentSchool));
  });

  var html = "<p>📚 Courses Available: <b>" + courses.length + "</b></p>";
  if (courses.length > 0) {
    html += "<ul>";
    for (var i = 0; i < courses.length; i++) {
      html += "<li>📘 " + (courses[i].name || courses[i]) + "</li>";
    }
    html += "</ul>";
  } else {
    html += "<p>No courses have been added for your school yet.</p>";
  }
  html += "<p style='color:green;'>✔ System Ready</p>";
  container.innerHTML = html;
}

function loadInstitutionProfile() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent"));
  if (!student) return;

  let studentSchool = student.institution || student.school || "";
  let profiles = JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  let profile = profiles.find(function(item) {
    return sameSchool(item.institution || item.school, studentSchool);
  });

  if (!profile) return;

  if (document.getElementById("institutionProfileCard")) document.getElementById("institutionProfileCard").style.display = "block";
  if (document.getElementById("schoolNameDisplay")) document.getElementById("schoolNameDisplay").innerHTML = profile.schoolName || "";
  if (document.getElementById("schoolMottoDisplay")) document.getElementById("schoolMottoDisplay").innerHTML = profile.motto || "";
  if (document.getElementById("schoolAddressDisplay")) document.getElementById("schoolAddressDisplay").innerHTML = profile.address || "";
  if (document.getElementById("schoolPhoneDisplay")) document.getElementById("schoolPhoneDisplay").innerHTML = profile.phone || "";
  if (document.getElementById("schoolEmailDisplay")) document.getElementById("schoolEmailDisplay").innerHTML = profile.email || "";
  if (document.getElementById("schoolWebsiteDisplay")) document.getElementById("schoolWebsiteDisplay").innerHTML = profile.website || "";

  if (profile.logo && document.getElementById("schoolLogoDisplay")) {
    document.getElementById("schoolLogoDisplay").src = profile.logo;
    document.getElementById("schoolLogoDisplay").style.display = "block";
  }
  if (profile.badge && document.getElementById("schoolBadgeDisplay")) {
    document.getElementById("schoolBadgeDisplay").src = profile.badge;
    document.getElementById("schoolBadgeDisplay").style.display = "block";
  }
  if (profile.themeColor && document.getElementById("institutionProfileCard")) {
    document.getElementById("institutionProfileCard").style.borderColor = profile.themeColor;
  }
}

function printResultSlip() {
  let slip = document.getElementById("resultSlip").innerHTML;
  let printWindow = window.open("", "", "width=900,height=700");
  printWindow.document.write(
    '<html><head><title>CBT Result Slip</title>' +
    '<style>body{font-family:Arial,sans-serif;padding:30px;color:#222;}.card{border:2px solid #003366;border-radius:12px;padding:25px;}img{max-width:120px;}button{display:none;}h2,h3{text-align:center;}</style>' +
    '</head><body><div class="card">' + slip + '</div></body></html>'
  );
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  printWindow.close();
}

function studentMyCourses() {
  let student = getLoggedInStudent();
  if (!student) {
    alert("Please login first.");
    window.location.href = "login.html";
    return;
  }

  let studentSchool = student.institution || student.school || "";
  let allCourses = JSON.parse(localStorage.getItem("courseBank")) || [];
  let myCourses = allCourses.filter(function(c) {
    return sameSchool(c.institution || c.school, studentSchool) &&
      (!c.department || sameSchool(c.department, student.department));
  });

  let html = '<div class="card">';
  html += '<h2>📚 My Registered Courses</h2><br>';
  html += '<p>Institution: <b>' + studentSchool + '</b></p>';
  html += '<p>Department: <b>' + (student.department || "") + '</b></p>';
  html += '<p>Level: <b>' + (student.level || "") + '</b></p>';
  html += '<hr><br>';

  if (myCourses.length === 0) {
    html += '<p>No courses assigned for your school yet.</p>';
  } else {
    myCourses.forEach(function(c) {
      html += '<p>📘 <b>' + (c.name || c) + '</b></p>';
    });
  }

  html += '<br><button onclick="location.reload()">🏠 Dashboard</button></div>';
  document.getElementById("app").innerHTML = html;
}
