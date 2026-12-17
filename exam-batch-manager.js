/* =========================================
   ASOO EDUCATION PLATFORM
   SCHEDULED BATCH EXAMS & EASY CBT - PART 1
========================================= */

const EXAM_BATCH_KEY = "scheduledExamBank";
const EASY_CBT_KEY = "easyCbtBank";

function getScheduledExams() {
  return JSON.parse(localStorage.getItem(EXAM_BATCH_KEY)) || [];
}

function saveScheduledExams(list) {
  localStorage.setItem(EXAM_BATCH_KEY, JSON.stringify(list));
}

function getEasyCbtSets() {
  return JSON.parse(localStorage.getItem(EASY_CBT_KEY)) || [];
}

function saveEasyCbtSets(list) {
  localStorage.setItem(EASY_CBT_KEY, JSON.stringify(list));
}

function ebSame(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function makeBatchPin() {
  var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var out = "";
  for (var i = 0; i < 6; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

/* Parse lines:
   MCQ:  Question | A | B | C | D | CorrectLetter
   Easy: Question | ExpectedAnswer (or comma-separated accepted answers)
*/
function parseEasyLines(rawText) {
  var lines = (rawText || "").split("\n");
  var items = [];
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (!line) continue;
    var parts = line.split("|").map(function(p) { return p.trim(); });
    if (parts.length >= 6) {
      items.push({
        mode: "mcq",
        question: parts[0],
        optionA: parts[1],
        optionB: parts[2],
        optionC: parts[3],
        optionD: parts[4],
        answer: parts[5].toUpperCase().charAt(0)
      });
    } else if (parts.length >= 2) {
      items.push({
        mode: "short",
        question: parts[0],
        answer: parts[1]
      });
    }
  }
  return items;
}

function gradeEasyItem(item, response) {
  var given = (response || "").trim();
  if (!given) return false;
  if (item.mode === "mcq") {
    return given.toUpperCase() === (item.answer || "").trim().toUpperCase();
  }
  var accepted = (item.answer || "").split(",").map(function(a) {
    return a.trim().toLowerCase();
  }).filter(Boolean);
  var low = given.toLowerCase();
  return accepted.some(function(ans) {
    return low === ans || (ans.length >= 4 && low.indexOf(ans) !== -1);
  });
}

function calcEasyGrade(pct) {
  if (pct >= 70) return "A";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 45) return "D";
  if (pct >= 40) return "E";
  return "F";
}

/* =========================================
   SCHOOL ADMIN: SCHEDULE BATCHED EXAMS
========================================= */

function scheduledExamManager() {
  if (typeof isSuperAdmin === "function" && isSuperAdmin()) {
    document.getElementById("app").innerHTML =
      '<div class="card"><h2>🔒 Private School Exam Vault</h2>' +
      '<p>Scheduled exam papers and batch PINs stay private to each school.</p>' +
      '<button onclick="location.reload()">⬅ Dashboard</button></div>';
    return;
  }
  
  var all = getScheduledExams();
  var list = typeof filterByActiveSchool === "function" ?
    filterByActiveSchool(all, EXAM_BATCH_KEY) :
    all;
  
  var html = '<div class="card">';
  html += '<h2>🕒 Scheduled Batch Exams & Easy CBT</h2>';
  html += '<p style="color:#666;">Lock real exam papers until each batch\'s exact time and seat limit, or build instant-scoring Easy CBT sets.</p><hr>';
  
  html += '<h3>1. Create Locked Real Exam (Multi-Batch)</h3><br>';
  html += '<label><b>Course / Subject</b></label><br>';
  html += '<input id="seCourse" placeholder="e.g. MTH 101 - General Mathematics"><br><br>';
  html += '<label><b>Exam Title</b></label><br>';
  html += '<input id="seTitle" placeholder="e.g. First Semester Final CBT"><br><br>';
  html += '<label><b>Duration per Student (Minutes)</b></label><br>';
  html += '<input type="number" id="seDuration" value="30" min="5" max="180"><br><br>';
  html += '<label><b>Questions (One per line)</b></label><br>';
  html += '<small style="color:#555;">MCQ: <code>Question | OptA | OptB | OptC | OptD | A</code><br>Short Answer: <code>Capital of Nigeria? | Abuja</code></small><br><br>';
  html += '<textarea id="seQuestions" rows="6" placeholder="2 + 2 = ? | 3 | 4 | 5 | 6 | B&#10;Capital of Nigeria? | Abuja"></textarea><br><br>';
  html += '<button onclick="createLockedExam()">🔒 Save Locked Exam</button> ';
  html += '<button onclick="easyCbtBuilder()">⚡ Easy Practice CBT Builder</button> ';
  html += '<button onclick="location.reload()">⬅ Dashboard</button><hr><br>';
  
  html += '<h3>2. Scheduled Exams & Computer Batches</h3>';
  if (list.length === 0) {
    html += '<p>No scheduled exams created for your school yet.</p>';
  } else {
    for (var i = list.length - 1; i >= 0; i--) {
      var ex = list[i];
      var realIdx = all.indexOf(ex);
      html += '<div style="border:1px solid #ddd;padding:14px;border-radius:10px;margin-bottom:14px;">';
      html += '<h4>🔒 ' + ex.course + ' — ' + ex.title + '</h4>';
      html += '<p><b>Questions:</b> ' + ex.questions.length + ' • <b>Duration:</b> ' + ex.durationMins + ' mins • <b>Submitted:</b> ' + (ex.submittedBy || []).length + '</p>';
      (ex.batches || []).forEach(function(b) {
        html += '<p style="background:#f8f9fa;padding:8px;border-radius:6px;margin:6px 0;">';
        html += '<b>' + b.name + '</b> • PIN: <b>' + b.pin + '</b> • Seats: ' + (b.entered || []).length + '/' + b.maxSeats + '<br>';
        html += '<small>' + b.start.replace("T", " ") + ' to ' + b.end.replace("T", " ") + '</small></p>';
      });
      html += '<button onclick="addBatchForm(' + realIdx + ')" style="background:#0066cc;color:white;">➕ Add Computer Batch</button> ';
      html += '<button onclick="deleteScheduledExam(' + realIdx + ')" style="background:#dc3545;color:white;">🗑 Delete</button>';
      html += '</div>';
    }
  }
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}
/* =========================================
   SCHEDULED BATCH EXAMS & EASY CBT - PART 2A
========================================= */

function createLockedExam() {
  var school = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  var course = document.getElementById("seCourse").value.trim();
  var title = document.getElementById("seTitle").value.trim();
  var duration = Number(document.getElementById("seDuration").value) || 30;
  var parsed = parseEasyLines(document.getElementById("seQuestions").value);
  
  if (!course || !title || parsed.length === 0) {
    alert("⚠ Enter course, exam title, and at least 1 valid question line.");
    return;
  }
  
  var all = getScheduledExams();
  all.push({
    id: "EXM-" + Date.now(),
    school: school || "ASOO Education Platform",
    institution: school || "ASOO Education Platform",
    course: course,
    title: title,
    durationMins: duration,
    questions: parsed,
    batches: [],
    submittedBy: []
  });
  saveScheduledExams(all);
  alert("✅ Locked exam saved! Now add Batch 1, Batch 2, etc. for your computers.");
  scheduledExamManager();
}

function addBatchForm(examIndex) {
  var all = getScheduledExams();
  var ex = all[examIndex];
  if (!ex) return;
  var nextNum = (ex.batches || []).length + 1;
  
  var html = '<div class="card">';
  html += '<h2>➕ Add Batch for ' + ex.course + '</h2>';
  html += '<label><b>Batch Name</b></label><br>';
  html += '<input id="batchName" value="Batch ' + nextNum + '"><br><br>';
  html += '<label><b>Available Computers (Max Students in Batch)</b></label><br>';
  html += '<input type="number" id="batchSeats" value="25" min="1"><br><br>';
  html += '<label><b>Start Date & Time</b></label><br>';
  html += '<input type="datetime-local" id="batchStart"><br><br>';
  html += '<label><b>End Date & Time</b></label><br>';
  html += '<input type="datetime-local" id="batchEnd"><br><br>';
  html += '<button onclick="saveExamBatch(' + examIndex + ')" style="background:#28a745;color:white;">💾 Save Batch & Generate PIN</button> ';
  html += '<button onclick="scheduledExamManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function saveExamBatch(examIndex) {
  var name = document.getElementById("batchName").value.trim();
  var seats = Number(document.getElementById("batchSeats").value) || 25;
  var start = document.getElementById("batchStart").value;
  var end = document.getElementById("batchEnd").value;
  
  if (!name || !start || !end || new Date(end) <= new Date(start)) {
    alert("⚠ Enter batch name and ensure End Time is after Start Time.");
    return;
  }
  
  var all = getScheduledExams();
  var pin = makeBatchPin();
  all[examIndex].batches.push({
    name: name,
    maxSeats: seats,
    start: start,
    end: end,
    pin: pin,
    entered: []
  });
  saveScheduledExams(all);
  alert("✅ " + name + " created!\nHall Entry PIN: " + pin + "\nShare this PIN only when " + name + " sits down.");
  scheduledExamManager();
}

function deleteScheduledExam(examIndex) {
  if (!confirm("Delete this scheduled exam and all its batches?")) return;
  var all = getScheduledExams();
  all.splice(examIndex, 1);
  saveScheduledExams(all);
  scheduledExamManager();
}

function easyCbtBuilder() {
  var html = '<div class="card">';
  html += '<h2>⚡ Easy Practice CBT Builder</h2>';
  html += '<p style="color:#666;">Create fast practice tests with instant automatic marking and scoring.</p><br>';
  html += '<label><b>Subject / Topic</b></label><br>';
  html += '<input id="ezCourse" placeholder="e.g. English Language"><br><br>';
  html += '<label><b>Practice Title</b></label><br>';
  html += '<input id="ezTitle" placeholder="e.g. Quick Revision Test 1"><br><br>';
  html += '<label><b>Questions (One per line with | )</b></label><br>';
  html += '<textarea id="ezQuestions" rows="6" placeholder="Opposite of hot? | cold&#10;Plural of child? | A | childs | children | childes | B"></textarea><br><br>';
  html += '<button onclick="saveEasyCbtSet()" style="background:#28a745;color:white;">💾 Publish Easy CBT</button> ';
  html += '<button onclick="scheduledExamManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function saveEasyCbtSet() {
  var school = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  var course = document.getElementById("ezCourse").value.trim();
  var title = document.getElementById("ezTitle").value.trim();
  var parsed = parseEasyLines(document.getElementById("ezQuestions").value);
  
  if (!course || !title || parsed.length === 0) {
    alert("⚠ Fill subject, title, and at least 1 valid question line.");
    return;
  }
  
  var sets = getEasyCbtSets();
  sets.push({
    id: "EZ-" + Date.now(),
    school: school || "ASOO Education Platform",
    institution: school || "ASOO Education Platform",
    course: course,
    title: title,
    questions: parsed
  });
  saveEasyCbtSets(sets);
  alert("✅ Easy Practice CBT published!");
  scheduledExamManager();
}
/* =========================================
   SCHEDULED BATCH EXAMS & EASY CBT - PART 2B
========================================= */

var activeEasySession = null;
var activeEasyTimer = null;

function studentExamHallPortal() {
  var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) {
    alert("Please login first.");
    window.location.href = "student-login.html";
    return;
  }
  var school = student.institution || student.school || "";
  var now = Date.now();
  
  var exams = getScheduledExams().filter(function(ex) {
    return ebSame(ex.school || ex.institution, school);
  });
  var easySets = getEasyCbtSets().filter(function(s) {
    return ebSame(s.school || s.institution, school);
  });
  
  var html = '<div class="card">';
  html += '<h2>🕒 Scheduled Exams & Easy CBT</h2>';
  html += '<p><b>Institution:</b> ' + school + '</p><hr>';
  
  html += '<h3>🔒 Real School Exams (Batch PIN Required)</h3>';
  if (exams.length === 0) {
    html += '<p style="color:#666;">No scheduled exams posted by your school yet.</p>';
  } else {
    exams.forEach(function(ex) {
      html += '<div style="border:1px solid #ddd;padding:12px;border-radius:10px;margin-bottom:10px;">';
      html += '<b>' + ex.course + ' — ' + ex.title + '</b> (' + ex.durationMins + ' mins)<br>';
      (ex.batches || []).forEach(function(b, bIdx) {
        var openNow = now >= new Date(b.start).getTime() && now <= new Date(b.end).getTime();
        var state = now < new Date(b.start).getTime() ?
          "🔒 Opens " + b.start.replace("T", " ") :
          (openNow ? "🟢 Open Now" : "⛔ Closed");
        html += '<div style="margin-top:8px;"><b>' + b.name + '</b> • ' + state + ' ';
        if (openNow) {
          html += '<button onclick="enterScheduledBatch(\'' + ex.id + '\',' + bIdx + ')" style="background:#28a745;color:white;">Enter with Batch PIN</button>';
        }
        html += '</div>';
      });
      html += '</div>';
    });
  }
  
  html += '<hr><h3>⚡ Easy Practice CBT (Instant Scoring)</h3>';
  if (easySets.length === 0) {
    html += '<p style="color:#666;">No Easy Practice CBT sets added yet.</p>';
  } else {
    easySets.forEach(function(s) {
      html += '<div style="border:1px solid #ddd;padding:12px;border-radius:10px;margin-bottom:10px;">';
      html += '<b>' + s.course + ' — ' + s.title + '</b> (' + s.questions.length + ' questions) ';
      html += '<button onclick="launchEasyPractice(\'' + s.id + '\')" style="background:#0066cc;color:white;">Start Easy CBT</button>';
      html += '</div>';
    });
  }
  
  html += '<br><button onclick="location.reload()">🏠 Dashboard</button></div>';
  document.getElementById("app").innerHTML = html;
}

function enterScheduledBatch(examId, batchIdx) {
  var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return;
  var studentKey = (student.studentId || student.email || student.fullName).trim().toLowerCase();
  
  var all = getScheduledExams();
  var ex = all.find(function(item) { return item.id === examId; });
  if (!ex || !ex.batches[batchIdx]) return;
  var b = ex.batches[batchIdx];
  
  if ((ex.submittedBy || []).indexOf(studentKey) !== -1) {
    alert("⛔ You have already completed this exam.");
    return;
  }
  
  var now = Date.now();
  if (now < new Date(b.start).getTime() || now > new Date(b.end).getTime()) {
    alert("🔒 This batch is outside its scheduled exam time.");
    return;
  }
  
  var enteredPin = (prompt("Enter the 6-character Hall PIN for " + b.name + ":") || "").trim().toUpperCase();
  if (enteredPin !== b.pin) {
    alert("❌ Incorrect Batch PIN.");
    return;
  }
  
  b.entered = b.entered || [];
  if (b.entered.indexOf(studentKey) === -1) {
    if (b.entered.length >= b.maxSeats) {
      alert("⛔ All " + b.maxSeats + " computer seats for " + b.name + " are full. Wait for the next batch.");
      return;
    }
    b.entered.push(studentKey);
    saveScheduledExams(all);
  }
  
  var batchEndMs = new Date(b.end).getTime();
  var personalEndMs = Date.now() + ex.durationMins * 60 * 1000;
  startEasyRunner({
    isRealExam: true,
    examId: ex.id,
    studentKey: studentKey,
    title: ex.title,
    course: ex.course,
    questions: ex.questions.slice(),
    endTime: Math.min(batchEndMs, personalEndMs)
  });
}

function launchEasyPractice(setId) {
  var set = getEasyCbtSets().find(function(s) { return s.id === setId; });
  if (!set) return;
  startEasyRunner({
    isRealExam: false,
    examId: set.id,
    title: set.title,
    course: set.course,
    questions: set.questions.slice(),
    endTime: Date.now() + Math.max(10, set.questions.length * 2) * 60 * 1000
  });
}
/* =========================================
   SCHEDULED BATCH EXAMS & EASY CBT - PART 2C
========================================= */

function startEasyRunner(cfg) {
  activeEasySession = cfg;
  clearInterval(activeEasyTimer);
  
  var html = '<div class="card">';
  html += '<h2>' + (cfg.isRealExam ? "🔒 " : "⚡ ") + cfg.course + ' — ' + cfg.title + '</h2>';
  html += '<div id="easyCbtClock" style="font-weight:bold;color:#dc3545;margin-bottom:14px;">Timer starting...</div>';
  
  cfg.questions.forEach(function(q, i) {
    html += '<div style="border:1px solid #ddd;padding:12px;border-radius:8px;margin-bottom:12px;">';
    html += '<p><b>' + (i + 1) + '. ' + q.question + '</b></p>';
    if (q.mode === "mcq") {
      ["A", "B", "C", "D"].forEach(function(letter) {
        html += '<label style="display:block;margin:6px 0;">';
        html += '<input type="radio" name="ezAns_' + i + '" value="' + letter + '"> ';
        html += letter + '. ' + q["option" + letter];
        html += '</label>';
      });
    } else {
      html += '<input type="text" id="ezText_' + i + '" placeholder="Type your short answer..." style="width:100%;padding:10px;">';
    }
    html += '</div>';
  });
  
  html += '<button onclick="submitEasyRunner()" style="background:#28a745;color:white;padding:14px 20px;font-size:16px;">✅ Submit & Score Immediately</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
  
  activeEasyTimer = setInterval(function() {
    var left = Math.max(0, Math.floor((cfg.endTime - Date.now()) / 1000));
    var clock = document.getElementById("easyCbtClock");
    if (clock) {
      clock.textContent = "Time Left: " + Math.floor(left / 60) + "m " + (left % 60) + "s";
    }
    if (left <= 0) {
      clearInterval(activeEasyTimer);
      submitEasyRunner();
    }
  }, 1000);
}

function submitEasyRunner() {
  if (!activeEasySession) return;
  clearInterval(activeEasyTimer);
  var cfg = activeEasySession;
  activeEasySession = null;
  
  var score = 0;
  var breakdown = "";
  cfg.questions.forEach(function(q, i) {
    var given = "";
    if (q.mode === "mcq") {
      var picked = document.querySelector('input[name="ezAns_' + i + '"]:checked');
      given = picked ? picked.value : "";
    } else {
      var box = document.getElementById("ezText_" + i);
      given = box ? box.value : "";
    }
    var ok = gradeEasyItem(q, given);
    if (ok) score++;
    breakdown += '<div style="padding:8px;border-bottom:1px solid #eee;">';
    breakdown += (ok ? "✅" : "❌") + ' <b>Q' + (i + 1) + ':</b> Your answer: ' + (given || "Blank") + ' • Correct: ' + q.answer;
    breakdown += '</div>';
  });
  
  var total = cfg.questions.length;
  var pct = Math.round((score / total) * 100);
  var grade = calcEasyGrade(pct);
  
  var student = JSON.parse(localStorage.getItem("loggedInStudent") || "{}");
  var results = JSON.parse(localStorage.getItem("cbtResults")) || [];
  results.push({
    student: student.fullName || "Student",
    studentEmail: student.email || "",
    institution: student.institution || student.school || "",
    school: student.institution || student.school || "",
    department: student.department || "",
    level: student.level || "",
    course: cfg.course + (cfg.isRealExam ? " (Scheduled Exam)" : " (Easy CBT)"),
    score: score,
    total: total,
    percentage: pct,
    grade: grade,
    date: new Date().toLocaleDateString()
  });
  localStorage.setItem("cbtResults", JSON.stringify(results));
  
  if (cfg.isRealExam && cfg.studentKey) {
    var all = getScheduledExams();
    var found = all.find(function(x) { return x.id === cfg.examId; });
    if (found) {
      found.submittedBy = found.submittedBy || [];
      if (found.submittedBy.indexOf(cfg.studentKey) === -1) {
        found.submittedBy.push(cfg.studentKey);
      }
      saveScheduledExams(all);
    }
  }
  
  document.getElementById("app").innerHTML =
    '<div class="card">' +
    '<h2>📊 Instant CBT Result</h2>' +
    '<p><b>Course:</b> ' + cfg.course + ' — ' + cfg.title + '</p>' +
    '<h3>Score: ' + score + ' / ' + total + ' (' + pct + '% • Grade ' + grade + ')</h3><hr>' +
    breakdown +
    '<br><button onclick="studentExamHallPortal()">⬅ Back to Exam Hall</button> ' +
    '<button onclick="location.reload()">🏠 Dashboard</button>' +
    '</div>';
}
