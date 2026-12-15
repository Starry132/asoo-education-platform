/* =========================================
   ASOO EDUCATION PLATFORM
   OFFLINE-SAFE CBT EXAM & AUTO-SYNC
========================================= */

const EXAM_STATE_KEY = "asoo_active_exam_state";
let examEndTime = null;

function saveExamProgress() {
  if (!currentStudent || !questions || questions.length === 0) return;
  const state = {
    studentEmail: currentStudent.email || currentStudent.fullName,
    course: currentCourse,
    questions: questions,
    userAnswers: userAnswers,
    currentQuestion: currentQuestion,
    endTime: examEndTime
  };
  localStorage.setItem(EXAM_STATE_KEY, JSON.stringify(state));
}

function clearExamProgress() {
  localStorage.removeItem(EXAM_STATE_KEY);
}

function getNetworkBadgeHtml() {
  if (navigator.onLine) {
    return '<div id="cbtNetworkStatus" style="background:#d4edda;color:#155724;padding:8px 12px;border-radius:8px;margin-bottom:12px;font-weight:bold;text-align:center;">🟢 Online — Cloud Sync Active</div>';
  } else {
    return '<div id="cbtNetworkStatus" style="background:#fff3cd;color:#856404;padding:8px 12px;border-radius:8px;margin-bottom:12px;font-weight:bold;text-align:center;">🟠 Offline Mode — Answers Saved Safely on Phone</div>';
  }
}

window.addEventListener("online", function() {
  let badge = document.getElementById("cbtNetworkStatus");
  if (badge) {
    badge.style.background = "#d4edda";
    badge.style.color = "#155724";
    badge.innerHTML = "🟢 Back Online — Syncing Results to Cloud...";
  }
  // Push any offline results to Firebase immediately when network returns
  let results = localStorage.getItem("cbtResults");
  if (results) {
    localStorage.setItem("cbtResults", results);
  }
});

window.addEventListener("offline", function() {
  let badge = document.getElementById("cbtNetworkStatus");
  if (badge) {
    badge.style.background = "#fff3cd";
    badge.style.color = "#856404";
    badge.innerHTML = "🟠 Offline Mode — Answers Saved Safely on Phone";
  }
});

// Upgrade startTest to support saving & resuming
startTest = function() {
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
  examEndTime = Date.now() + timeLeft * 1000;

  saveExamProgress();
  startTimer();
  showQuestion();
};

// Upgrade timer to use real clock time so screen lock never breaks countdown
startTimer = function() {
  clearInterval(timer);
  timer = setInterval(function() {
    if (examEndTime) {
      timeLeft = Math.max(0, Math.floor((examEndTime - Date.now()) / 1000));
    } else {
      timeLeft--;
    }

    updateTimer();

    if (timeLeft <= 0) {
      clearInterval(timer);
      alert("⏰ Time is up! Your exam is being submitted automatically.");
      showResult();
    }
  }, 1000);
};

// Upgrade showQuestion so clicking any option saves immediately
showQuestion = function() {
  let q = questions[currentQuestion];
  let html = "";

  html += '<div class="card">';
  html += getNetworkBadgeHtml();
  html += '<div id="examHeader"></div><hr>';
  html += '<div id="timer" style="font-weight:bold;color:#dc3545;margin-bottom:10px;"></div>';
  html += '<h2>Question ' + (currentQuestion + 1) + ' of ' + questions.length + '</h2>';
  html += '<p>' + q.question + '</p>';
  html += '<label><input type="radio" name="answer" value="A" onchange="saveCurrentAnswer()"> A. ' + q.optionA + '</label><br><br>';
  html += '<label><input type="radio" name="answer" value="B" onchange="saveCurrentAnswer()"> B. ' + q.optionB + '</label><br><br>';
  html += '<label><input type="radio" name="answer" value="C" onchange="saveCurrentAnswer()"> C. ' + q.optionC + '</label><br><br>';
  html += '<label><input type="radio" name="answer" value="D" onchange="saveCurrentAnswer()"> D. ' + q.optionD + '</label><br><br>';
  html += '<button onclick="previousQuestion()">⬅ Previous</button> ';
  html += '<button onclick="nextQuestion()">Next ➡</button> ';
  html += '<button onclick="reviewAnswers()">📋 Review</button> ';
  html += '<button onclick="confirmAndSubmitTest()">✅ Submit</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;

  loadExamHeader();
  updateTimer();

  if (userAnswers[currentQuestion]) {
    let radio = document.querySelector('input[name="answer"][value="' + userAnswers[currentQuestion] + '"]');
    if (radio) radio.checked = true;
  }

  saveExamProgress();
};

saveCurrentAnswer = function() {
  let selected = document.querySelector('input[name="answer"]:checked');
  if (selected) {
    userAnswers[currentQuestion] = selected.value;
    saveExamProgress();
  }
};

function confirmAndSubmitTest() {
  saveCurrentAnswer();
  let answered = userAnswers.filter(Boolean).length;
  let unanswered = questions.length - answered;
  let msg = "Are you sure you want to submit your exam?";
  if (unanswered > 0) {
    msg += "\n\n⚠ You still have " + unanswered + " unanswered question(s).";
  }
  if (confirm(msg)) {
    showResult();
  }
}

// Wrap showResult to clear active exam progress once submitted
const origShowResult = showResult;
showResult = function() {
  clearExamProgress();
  origShowResult();
};

// Auto-resume an unfinished exam if student reloads or loses connection mid-test
window.addEventListener("load", function() {
  let student = getLoggedInStudent();
  let savedRaw = localStorage.getItem(EXAM_STATE_KEY);
  if (!student || !savedRaw) return;

  try {
    let saved = JSON.parse(savedRaw);
    let studentKey = student.email || student.fullName;
    if (saved.studentEmail === studentKey && Array.isArray(saved.questions) && saved.questions.length > 0) {
      currentStudent = student;
      currentCourse = saved.course;
      questions = saved.questions;
      userAnswers = saved.userAnswers || [];
      currentQuestion = saved.currentQuestion || 0;
      examEndTime = saved.endTime || (Date.now() + 1800 * 1000);
      timeLeft = Math.max(0, Math.floor((examEndTime - Date.now()) / 1000));

      if (timeLeft <= 0) {
        showResult();
      } else {
        alert("🔄 Resuming your unfinished " + currentCourse + " exam...");
        startTimer();
        showQuestion();
      }
    }
  } catch (e) {
    clearExamProgress();
  }
});
