/* =========================================
   ASOO EDUCATION PLATFORM
   WAEC/NECO SEPARATE SECTIONS - PART 1A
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

const STOP_WORDS = {
  a: 1, an: 1, the: 1, is: 1, are: 1, was: 1, were: 1, be: 1, been: 1,
  of: 1, to: 1, in: 1, on: 1, at: 1, for: 1, by: 1, with: 1, from: 1,
  as: 1, it: 1, its: 1, that: 1, this: 1, these: 1, those: 1, and: 1, or: 1,
  which: 1, where: 1, when: 1, into: 1, through: 1, using: 1, used: 1
};

const SYNONYM_GROUPS = [
  ["big", "large", "huge", "enormous", "giant", "vast"],
  ["small", "tiny", "little", "minor", "minute"],
  ["buy", "purchase", "acquire", "obtain"],
  ["sell", "trade", "vend", "market"],
  ["start", "begin", "commence", "initiate"],
  ["end", "finish", "stop", "conclude", "complete"],
  ["fast", "quick", "rapid", "swift", "speedy"],
  ["slow", "gradual", "sluggish"],
  ["help", "assist", "aid", "support"],
  ["make", "create", "produce", "form", "generate", "build", "manufacture"],
  ["increase", "rise", "grow", "expand", "boost"],
  ["decrease", "reduce", "drop", "lower", "decline", "fall"],
  ["sun", "sunlight", "light", "solar"],
  ["food", "sugar", "glucose", "nutrient", "energy"],
  ["plant", "green", "leaf", "leaves", "chlorophyll"],
  ["money", "cash", "fund", "capital", "currency"],
  ["rule", "law", "regulation", "policy"],
  ["change", "convert", "transform", "turn", "alter"]
];

function stemWord(w) {
  var s = (w || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (s.length > 5 && s.slice(-3) === "ing") return s.slice(0, -3);
  if (s.length > 4 && s.slice(-2) === "ed") return s.slice(0, -2);
  if (s.length > 4 && s.slice(-2) === "es") return s.slice(0, -2);
  if (s.length > 3 && s.slice(-1) === "s") return s.slice(0, -1);
  return s;
}

function keyTokens(text) {
  var raw = (text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/);
  var out = [];
  for (var i = 0; i < raw.length; i++) {
    var w = raw[i];
    if (!w || STOP_WORDS[w] || w.length < 2) continue;
    var st = stemWord(w);
    if (out.indexOf(st) === -1) out.push(st);
  }
  return out;
}

function wordsMatchMeaning(target, given) {
  if (target === given) return true;
  if (target.length >= 4 && given.length >= 4 && Math.abs(target.length - given.length) <= 1) {
    var diff = 0, a = 0, b = 0;
    while (a < target.length && b < given.length) {
      if (target[a] === given[b]) { a++; b++; }
      else {
        diff++;
        if (diff > 1) break;
        if (target.length > given.length) a++;
        else if (given.length > target.length) b++;
        else { a++; b++; }
      }
    }
    if (diff <= 1) return true;
  }
  for (var i = 0; i < SYNONYM_GROUPS.length; i++) {
    var grp = SYNONYM_GROUPS[i].map(stemWord);
    if (grp.indexOf(target) !== -1 && grp.indexOf(given) !== -1) return true;
  }
  return false;
}
/* =========================================
   WAEC/NECO SEPARATE SECTIONS - PART 1B
========================================= */

function parseEasyLines(rawText) {
  var lines = (rawText || "").split("\n");
  var obj = [];
  var gap = [];
  var essay = [];
  
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (!line) continue;
    var parts = line.split("|").map(function(p) { return p.trim(); });
    if (/^essay\s*:/i.test(parts[0]) && parts.length >= 2) {
      essay.push({
        mode: "essay",
        question: parts[0].replace(/^essay\s*:\s*/i, ""),
        answer: parts[1],
        keywords: parts[2] || ""
      });
    } else if (/^gap\s*:/i.test(parts[0]) && parts.length >= 2) {
      gap.push({
        mode: "gap",
        question: parts[0].replace(/^gap\s*:\s*/i, ""),
        answer: parts[1]
      });
    } else if (parts.length >= 6) {
      obj.push({
        mode: "mcq",
        question: parts[0],
        optionA: parts[1],
        optionB: parts[2],
        optionC: parts[3],
        optionD: parts[4],
        answer: parts[5].toUpperCase().charAt(0)
      });
    } else if (parts.length >= 2) {
      gap.push({
        mode: "gap",
        question: parts[0],
        answer: parts[1]
      });
    }
  }
  // Always keep Objective first, Fill-in-the-Gap second, Essay third (never mixed)
  return obj.concat(gap, essay);
}

function gradeEasyItem(item, response) {
  var given = (response || "").trim();
  if (!given) return { earned: 0, label: "Wrong (0)" };
  
  if (item.mode === "mcq") {
    var okMcq = given.toUpperCase() === (item.answer || "").trim().toUpperCase();
    return { earned: okMcq ? 1 : 0, label: okMcq ? "Correct (1)" : "Wrong (0)" };
  }
  
  if (item.mode === "gap") {
    var cleanGiven = given.toLowerCase().replace(/\s+/g, " ");
    var exactList = (item.answer || "").split(",").map(function(a) {
      return a.trim().toLowerCase().replace(/\s+/g, " ");
    }).filter(Boolean);
    var okGap = exactList.indexOf(cleanGiven) !== -1;
    return { earned: okGap ? 1 : 0, label: okGap ? "Exact Match (1)" : "Wrong Exact Wording (0)" };
  }
  
  var targetConcepts = item.keywords ?
    item.keywords.split(",").map(function(k) { return keyTokens(k)[0]; }).filter(Boolean) :
    keyTokens(item.answer);
  var studentTokens = keyTokens(given);
  if (targetConcepts.length === 0) {
    var exact = ebSame(given, item.answer);
    return { earned: exact ? 1 : 0, label: exact ? "Correct (1)" : "Wrong (0)" };
  }
  var matched = 0;
  for (var i = 0; i < targetConcepts.length; i++) {
    var hit = studentTokens.some(function(st) { return wordsMatchMeaning(targetConcepts[i], st); });
    if (hit) matched++;
  }
  var ratio = matched / targetConcepts.length;
  if (ratio >= 0.75) return { earned: 1, label: "Meaning Matched (1)" };
  if (ratio >= 0.35) return { earned: 0.5, label: "Close Meaning (-0.5 deducted -> 0.5)" };
  return { earned: 0, label: "Wrong Meaning (0)" };
}

function calcEasyGrade(pct) {
  if (pct >= 70) return "A";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 45) return "D";
  if (pct >= 40) return "E";
  return "F";
}

function parseSectionBulk(objText, gapText, essayText) {
  var out = [];
  
  (objText || "").split("\n").forEach(function(line) {
    var clean = line.trim();
    if (!clean) return;
    var p = clean.split("|").map(function(x) { return x.trim(); });
    if (p.length >= 6) {
      out.push({
        mode: "mcq",
        question: p[0],
        optionA: p[1],
        optionB: p[2],
        optionC: p[3],
        optionD: p[4],
        answer: p[5].toUpperCase().charAt(0)
      });
    }
  });
  
  (gapText || "").split("\n").forEach(function(line) {
    var clean = line.trim();
    if (!clean) return;
    var p = clean.split("|").map(function(x) { return x.trim(); });
    if (p.length >= 2) {
      out.push({
        mode: "gap",
        question: p[0],
        answer: p[1]
      });
    }
  });
  
  (essayText || "").split("\n").forEach(function(line) {
    var clean = line.trim();
    if (!clean) return;
    var p = clean.split("|").map(function(x) { return x.trim(); });
    if (p.length >= 2) {
      out.push({
        mode: "essay",
        question: p[0],
        answer: p[1],
        keywords: p[2] || ""
      });
    }
  });
  
  return out;
}

function inspectBulkText(rawText, minParts, sectionLabel) {
  var lines = (rawText || "").split("\n");
  var valid = 0;
  var badLines = [];
  
  for (var i = 0; i < lines.length; i++) {
    var clean = lines[i].trim();
    if (!clean) continue;
    var parts = clean.split("|").map(function(x) { return x.trim(); }).filter(Boolean);
    if (parts.length >= minParts) {
      valid++;
    } else {
      badLines.push(sectionLabel + " line " + (i + 1));
    }
  }
  return { valid: valid, badLines: badLines };
}

function previewSectionCounts(prefix) {
  var obj = inspectBulkText(document.getElementById(prefix + "ObjBulk").value, 6, "Section A");
  var gap = inspectBulkText(document.getElementById(prefix + "GapBulk").value, 2, "Section B");
  var essay = inspectBulkText(document.getElementById(prefix + "EssayBulk").value, 2, "Section C");
  
  var allBad = obj.badLines.concat(gap.badLines, essay.badLines);
  var total = obj.valid + gap.valid + essay.valid;
  var box = document.getElementById(prefix + "PreviewBox");
  if (!box) return;
  
  var color = allBad.length === 0 ? "#155724" : "#856404";
  var bg = allBad.length === 0 ? "#d4edda" : "#fff3cd";
  var border = allBad.length === 0 ? "#28a745" : "#ffc107";
  
  var msg = "<b>Ready:</b> " + obj.valid + " OBJ • " + gap.valid + " Gap • " + essay.valid + " Essay (<b>" + total + " total</b>)";
  if (allBad.length > 0) {
    msg += "<br><b>Fix missing | bars on:</b> " + allBad.join(", ");
  }
  
  box.style.display = "block";
  box.style.background = bg;
  box.style.color = color;
  box.style.border = "1px solid " + border;
  box.style.padding = "10px";
  box.style.borderRadius = "8px";
  box.style.marginBottom = "12px";
  box.innerHTML = msg;
}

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
  html += '<h2>🕒 Scheduled Batch Exams & Bulk Section Builder</h2>';
  html += '<p style="color:#666;">Paste multiple questions at once into each WAEC/NECO section box (leave any unused section blank).</p><hr>';
  
  html += '<h3>1. Create Locked Real Exam (Bulk Paste)</h3><br>';
  html += '<label><b>Course / Subject</b></label><br>';
  html += '<input id="seCourse" placeholder="e.g. BIO 101 - General Biology"><br><br>';
  html += '<label><b>Exam Title</b></label><br>';
  html += '<input id="seTitle" placeholder="e.g. First Semester Final Exam"><br><br>';
  html += '<label><b>Duration per Student (Minutes)</b></label><br>';
  html += '<input type="number" id="seDuration" value="30" min="5" max="180"><br><br>';
  
  html += '<label><b>Section A: Objective — Bulk Paste (one per line)</b></label><br>';
  html += '<small style="color:#555;">Format: <code>Question | OptA | OptB | OptC | OptD | B</code></small><br>';
  html += '<textarea id="seObjBulk" rows="5" placeholder="2 + 2 = ? | 3 | 4 | 5 | 6 | B&#10;3 x 3 = ? | 6 | 8 | 9 | 12 | C"></textarea><br><br>';
  
  html += '<label><b>Section B: Fill-in-the-Gap — Bulk Paste (exact wording, one per line)</b></label><br>';
  html += '<small style="color:#555;">Format: <code>Question with ___ | Exact Answer</code></small><br>';
  html += '<textarea id="seGapBulk" rows="5" placeholder="The capital of Nigeria is ___ | Abuja&#10;Water boils at ___ degrees Celsius | 100"></textarea><br><br>';
  
  html += '<label><b>Section C: Essay / Theory — Bulk Paste (meaning match, one per line)</b></label><br>';
  html += '<small style="color:#555;">Format: <code>Question | Model Answer | key1, key2, key3</code></small><br>';
  html += '<textarea id="seEssayBulk" rows="5" placeholder="Define photosynthesis | Green plants make food using sunlight | plant, food, sunlight"></textarea><br><br>';
  
html += '<div id="sePreviewBox" style="display:none;"></div>';
html += '<button type="button" onclick="previewSectionCounts(\'se\')" style="background:#17a2b8;color:white;">👁 Check Line Counts</button> ';
  
  html += '<button onclick="createLockedExam()">🔒 Save Locked Exam (Bulk)</button> ';
  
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
  var parsed = parseSectionBulk(
    document.getElementById("seObjBulk").value,
    document.getElementById("seGapBulk").value,
    document.getElementById("seEssayBulk").value
  );
  
  if (!course || !title || parsed.length === 0) {
    alert("⚠ Enter course, exam title, and paste at least 1 valid line into Section A, B, or C.");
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
  alert("✅ Imported " + parsed.length + " question(s) into locked exam! Now add Batch 1, Batch 2, etc.");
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
  html += '<h2>⚡ Easy Practice CBT Builder (Bulk Sections)</h2>';
  html += '<p style="color:#666;">Paste multiple questions at once into any section below for instant marking and scoring.</p><br>';
  html += '<label><b>Subject / Topic</b></label><br>';
  html += '<input id="ezCourse" placeholder="e.g. English Language"><br><br>';
  html += '<label><b>Practice Title</b></label><br>';
  html += '<input id="ezTitle" placeholder="e.g. Quick Revision Test 1"><br><br>';
  
  html += '<label><b>Section A: Objective — Bulk Paste (one per line)</b></label><br>';
  html += '<small style="color:#555;">Format: <code>Question | OptA | OptB | OptC | OptD | B</code></small><br>';
  html += '<textarea id="ezObjBulk" rows="5"></textarea><br><br>';
  
  html += '<label><b>Section B: Fill-in-the-Gap — Bulk Paste (exact wording, one per line)</b></label><br>';
  html += '<small style="color:#555;">Format: <code>Question with ___ | Exact Answer</code></small><br>';
  html += '<textarea id="ezGapBulk" rows="5"></textarea><br><br>';
  
  html += '<label><b>Section C: Essay / Theory — Bulk Paste (meaning match, one per line)</b></label><br>';
  html += '<small style="color:#555;">Format: <code>Question | Model Answer | key1, key2, key3</code></small><br>';
  html += '<textarea id="ezEssayBulk" rows="5"></textarea><br><br>';
  
  html += '<div id="ezPreviewBox" style="display:none;"></div>';
html += '<button type="button" onclick="previewSectionCounts(\'ez\')" style="background:#17a2b8;color:white;">👁 Check Line Counts</button> ';
  
  html += '<button onclick="saveEasyCbtSet()" style="background:#28a745;color:white;">💾 Publish Bulk Easy CBT</button> ';
  html += '<button onclick="scheduledExamManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function saveEasyCbtSet() {
  var school = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  var course = document.getElementById("ezCourse").value.trim();
  var title = document.getElementById("ezTitle").value.trim();
  var parsed = parseSectionBulk(
    document.getElementById("ezObjBulk").value,
    document.getElementById("ezGapBulk").value,
    document.getElementById("ezEssayBulk").value
  );
  
  if (!course || !title || parsed.length === 0) {
    alert("⚠ Fill subject, title, and paste at least 1 valid line into Section A, B, or C.");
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
  alert("✅ Published " + parsed.length + " question(s) to Easy Practice CBT!");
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
  if (typeof buildSchoolBrandBanner === "function") {
  var st = JSON.parse(localStorage.getItem("loggedInStudent") || "{}");
  html += buildSchoolBrandBanner(st.institution || st.school || "", "Official Examination Hall");
}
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
  
  // Step 1: Verify 6-character Batch Hall PIN
  var enteredHallPin = (prompt("Step 1 of 2 — Enter the 6-character Hall PIN for " + b.name + ":") || "").trim().toUpperCase();
  if (!enteredHallPin) return;
  if (enteredHallPin !== b.pin) {
    alert("❌ Incorrect Batch Hall PIN.");
    return;
  }
  
  // Step 2: Verify single-use EXM-XXXXXX Examination Scratch-Card PIN
  var enteredScratchPin = (prompt("Step 2 of 2 — Enter your Examination Scratch-Card PIN (e.g. EXM-123456):") || "").trim().toUpperCase();
  if (!enteredScratchPin) return;
  
  function verifyScratchCardAndLaunch() {
    var premData = JSON.parse(localStorage.getItem("premiumBank") || "{}");
    var pins = Array.isArray(premData.accessPins) ? premData.accessPins : [];
    var pinObj = pins.find(function(p) {
      return (p.pin || "").trim().toUpperCase() === enteredScratchPin;
    });
    
    if (!pinObj || (pinObj.pinType !== "Examination Scratch Card" && enteredScratchPin.indexOf("EXM-") !== 0)) {
      alert("❌ Invalid Examination Scratch-Card PIN. Please enter a valid EXM-XXXXXX card PIN.");
      return;
    }
    if (pinObj.used) {
      alert("❌ This Examination Scratch-Card PIN (" + enteredScratchPin + ") has already been used.");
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
    
    // Mark EXM-XXXXXX Scratch-Card PIN as used
    var officialNo = student.matricNumber || student.officialAdmissionNumber || student.studentId || student.email || "";
    pinObj.used = true;
    pinObj.usedBy = (student.fullName || "Student") + " (" + officialNo + ") — " + ex.course;
    pinObj.usedAt = new Date().toLocaleDateString();
    
    var premJson = JSON.stringify(premData);
    localStorage.setItem("premiumBank", premJson);
    
    if (typeof asooDb !== "undefined" && asooDb) {
      asooDb.collection("asoo_platform_data").doc("premiumBank").set({
        data: premJson,
        updatedAt: new Date().toISOString()
      }).catch(function() {});
      asooDb.collection("asoo_platform_data").doc(EXAM_BATCH_KEY).set({
        data: JSON.stringify(all),
        updatedAt: new Date().toISOString()
      }).catch(function() {});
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
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("premiumBank").get().then(function(doc) {
      if (doc.exists && doc.data().data) {
        localStorage.setItem("premiumBank", doc.data().data);
      }
      verifyScratchCardAndLaunch();
    }).catch(function() {
      verifyScratchCardAndLaunch();
    });
  } else {
    verifyScratchCardAndLaunch();
  }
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
   WAEC/NECO SEPARATE SECTIONS - PART 2C
========================================= */

function startEasyRunner(cfg) {
  var ordered = [];
  cfg.questions.forEach(function(q) { if (q.mode === "mcq") ordered.push(q); });
  cfg.questions.forEach(function(q) { if (q.mode === "gap") ordered.push(q); });
  cfg.questions.forEach(function(q) { if (q.mode === "essay") ordered.push(q); });
  cfg.questions = ordered;
  
  activeEasySession = cfg;
  clearInterval(activeEasyTimer);
  
  var sections = [
    { mode: "mcq", heading: "SECTION A: OBJECTIVE (MULTIPLE CHOICE)", note: "Choose one option (A–D) for each question." },
    { mode: "gap", heading: "SECTION B: FILL-IN-THE-GAP", note: "Write the exact word or phrase required." },
    { mode: "essay", heading: "SECTION C: ESSAY / THEORY", note: "Explain in your own words; graded by meaning." }
  ];
  
  var html = '<div class="card">';
  if (typeof buildSchoolBrandBanner === "function") {
  var st = JSON.parse(localStorage.getItem("loggedInStudent") || "{}");
  html += buildSchoolBrandBanner(st.institution || st.school || "", "Official Examination Hall");
}
  html += '<h2>' + (cfg.isRealExam ? "🔒 " : "⚡ ") + cfg.course + ' — ' + cfg.title + '</h2>';
  html += '<div id="easyCbtClock" style="font-weight:bold;color:#dc3545;margin-bottom:14px;">Timer starting...</div>';
  
  sections.forEach(function(sec) {
    var secItems = [];
    cfg.questions.forEach(function(q, idx) {
      if (q.mode === sec.mode) secItems.push({ q: q, idx: idx });
    });
    if (secItems.length === 0) return;
    
    html += '<div style="background:#eef4fb;border-left:4px solid #003366;padding:10px 12px;margin:18px 0 12px 0;border-radius:6px;">';
    html += '<h3 style="margin:0;color:#003366;">' + sec.heading + '</h3>';
    html += '<small style="color:#444;">' + sec.note + '</small></div>';
    
    secItems.forEach(function(entry, num) {
      var q = entry.q;
      var i = entry.idx;
      html += '<div style="border:1px solid #ddd;padding:12px;border-radius:8px;margin-bottom:12px;">';
      html += '<p><b>' + (num + 1) + '. ' + q.question + '</b></p>';
      if (sec.mode === "mcq") {
        ["A", "B", "C", "D"].forEach(function(letter) {
          html += '<label style="display:block;margin:6px 0;">';
          html += '<input type="radio" name="ezAns_' + i + '" value="' + letter + '"> ';
          html += letter + '. ' + q["option" + letter];
          html += '</label>';
        });
      } else if (sec.mode === "essay") {
        html += '<textarea id="ezText_' + i + '" rows="3" placeholder="Write your answer in your own English..." style="width:100%;padding:10px;"></textarea>';
      } else {
        html += '<input type="text" id="ezText_' + i + '" placeholder="Type exact wording..." style="width:100%;padding:10px;">';
      }
      html += '</div>';
    });
  });
  
  html += '<button onclick="submitEasyRunner()" style="background:#28a745;color:white;padding:14px 20px;font-size:16px;">✅ Submit All Sections & Score</button>';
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
  
  var meta = [
    { mode: "mcq", title: "Section A: Objective", earned: 0, total: 0, html: "" },
    { mode: "gap", title: "Section B: Fill-in-the-Gap", earned: 0, total: 0, html: "" },
    { mode: "essay", title: "Section C: Essay / Theory", earned: 0, total: 0, html: "" }
  ];
  
  cfg.questions.forEach(function(q, i) {
    var given = "";
    if (q.mode === "mcq") {
      var picked = document.querySelector('input[name="ezAns_' + i + '"]:checked');
      given = picked ? picked.value : "";
    } else {
      var box = document.getElementById("ezText_" + i);
      given = box ? box.value : "";
    }
    var res = gradeEasyItem(q, given);
    var bucket = meta.find(function(m) { return m.mode === q.mode; }) || meta[1];
    bucket.total += 1;
    bucket.earned += res.earned;
    var icon = res.earned === 1 ? "✅" : (res.earned > 0 ? "🟡" : "❌");
    bucket.html += '<div style="padding:8px;border-bottom:1px solid #eee;">';
    bucket.html += icon + ' <b>Q' + bucket.total + ' (' + res.label + '):</b> Your answer: ' + (given || "Blank") + ' • Model: ' + q.answer;
    bucket.html += '</div>';
  });
  
  var score = 0;
  var total = 0;
  var breakdown = "";
  meta.forEach(function(m) {
    if (m.total === 0) return;
    score += m.earned;
    total += m.total;
    breakdown += '<h4 style="color:#003366;margin:14px 0 6px 0;">' + m.title + ' — ' + m.earned + ' / ' + m.total + '</h4>' + m.html;
  });
  
  var pct = total > 0 ? Math.round((score / total) * 100) : 0;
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
    '<h2>📊 Exam Paper Result (By Section)</h2>' +
    '<p><b>Course:</b> ' + cfg.course + ' — ' + cfg.title + '</p>' +
    '<h3>Total Score: ' + score + ' / ' + total + ' (' + pct + '% • Grade ' + grade + ')</h3><hr>' +
    breakdown +
    '<br><button onclick="studentExamHallPortal()">⬅ Back to Exam Hall</button> ' +
    '<button onclick="location.reload()">🏠 Dashboard</button>' +
    '</div>';
}
/* =========================================
   EXAMINATION SCRATCH-CARD PIN GATE (EXM-XXXXXX)
========================================= */

(function hookExamPinVerification() {
  function wrapStartFn(fnName) {
    if (typeof window[fnName] !== "function") return;
    var orig = window[fnName];
    window[fnName] = function() {
      var args = arguments;
      var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
      if (!student) return orig.apply(this, args);
      
      var entered = prompt("🔑 Enter Your Examination Scratch-Card PIN (e.g. EXM-123456) to start this official exam:");
      if (!entered) return;
      var code = entered.trim().toUpperCase();
      
      function checkAndStart() {
        var data = typeof getPremiumData === "function" ? getPremiumData() : (JSON.parse(localStorage.getItem("premiumBank")) || {});
        var pins = Array.isArray(data.accessPins) ? data.accessPins : [];
        var pinObj = pins.find(function(p) { return (p.pin || "").toUpperCase() === code; });
        
        if (!pinObj || (pinObj.pinType !== "Examination Scratch Card" && code.indexOf("EXM-") !== 0)) {
          alert("❌ Invalid Examination PIN. Please enter a valid EXM-XXXXXX scratch-card PIN.");
          return;
        }
        if (pinObj.used) {
          alert("❌ This Examination PIN has already been used.");
          return;
        }
        
        pinObj.used = true;
        pinObj.usedBy = (student.fullName || "Student") + " (" + (student.matricNumber || student.studentId || student.email) + ")";
        pinObj.usedAt = new Date().toLocaleDateString();
        
        var premJson = JSON.stringify(data);
        localStorage.setItem("premiumBank", premJson);
        if (typeof asooDb !== "undefined" && asooDb) {
          asooDb.collection("asoo_platform_data").doc("premiumBank").set({
            data: premJson,
            updatedAt: new Date().toISOString()
          }).catch(function() {});
        }
        orig.apply(null, args);
      }
      
      if (typeof asooDb !== "undefined" && asooDb) {
        asooDb.collection("asoo_platform_data").doc("premiumBank").get().then(function(doc) {
          if (doc.exists && doc.data().data) localStorage.setItem("premiumBank", doc.data().data);
          checkAndStart();
        }).catch(function() { checkAndStart(); });
      } else {
        checkAndStart();
      }
    };
  }
  
  window.addEventListener("load", function() {
    wrapStartFn("startScheduledBatchExam");
    wrapStartFn("startEasyCbtExam");
    wrapStartFn("launchBatchExam");
  });
})();
window.enterScheduledBatch = function(examId, batchIdx) {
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
  
  var enteredHallPin = (prompt("Step 1 of 2 — Enter the 6-character Hall PIN for " + b.name + ":") || "").trim().toUpperCase();
  if (!enteredHallPin) return;
  if (enteredHallPin !== b.pin) {
    alert("❌ Incorrect Batch Hall PIN.");
    return;
  }
  
  var enteredScratchPin = (prompt("Step 2 of 2 — Enter your Examination Scratch-Card PIN (e.g. EXM-123456):") || "").trim().toUpperCase();
  if (!enteredScratchPin) return;
  
  function verifyScratchCardAndLaunch() {
    var premData = JSON.parse(localStorage.getItem("premiumBank") || "{}");
    var pins = Array.isArray(premData.accessPins) ? premData.accessPins : [];
    var pinObj = pins.find(function(p) {
      return (p.pin || "").trim().toUpperCase() === enteredScratchPin;
    });
    
    if (!pinObj || (pinObj.pinType !== "Examination Scratch Card" && enteredScratchPin.indexOf("EXM-") !== 0)) {
      alert("❌ Invalid Examination Scratch-Card PIN. Please enter a valid EXM-XXXXXX card PIN.");
      return;
    }
    if (pinObj.used) {
      alert("❌ This Examination Scratch-Card PIN (" + enteredScratchPin + ") has already been used.");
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
    
    var officialNo = student.matricNumber || student.officialAdmissionNumber || student.studentId || student.email || "";
    pinObj.used = true;
    pinObj.usedBy = (student.fullName || "Student") + " (" + officialNo + ") — " + ex.course;
    pinObj.usedAt = new Date().toLocaleDateString();
    
    var premJson = JSON.stringify(premData);
    localStorage.setItem("premiumBank", premJson);
    
    if (typeof asooDb !== "undefined" && asooDb) {
      asooDb.collection("asoo_platform_data").doc("premiumBank").set({
        data: premJson,
        updatedAt: new Date().toISOString()
      }).catch(function() {});
      asooDb.collection("asoo_platform_data").doc(EXAM_BATCH_KEY).set({
        data: JSON.stringify(all),
        updatedAt: new Date().toISOString()
      }).catch(function() {});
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
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("premiumBank").get().then(function(doc) {
      if (doc.exists && doc.data().data) {
        localStorage.setItem("premiumBank", doc.data().data);
      }
      verifyScratchCardAndLaunch();
    }).catch(function() {
      verifyScratchCardAndLaunch();
    });
  } else {
    verifyScratchCardAndLaunch();
  }
};

// Stamp student's official Matric / Admission Number onto every saved CBT result & sync to Firestore
(function stampMatricOnSubmittedResults() {
  var origSetItem = localStorage.setItem;
  localStorage.setItem = function(key, val) {
    if (key === "cbtResults" && typeof val === "string") {
      try {
        var list = JSON.parse(val);
        var st = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
        if (Array.isArray(list) && list.length > 0 && st) {
          var last = list[list.length - 1];
          var offNo = st.matricNumber || st.officialAdmissionNumber || st.studentId || "";
          if (last && !last.matricNumber && offNo) {
            last.matricNumber = offNo;
            val = JSON.stringify(list);
          }
          if (typeof asooDb !== "undefined" && asooDb) {
            asooDb.collection("asoo_platform_data").doc("cbtResults").set({
              data: val,
              updatedAt: new Date().toISOString()
            }).catch(function() {});
          }
        }
      } catch (e) {}
    }
    return origSetItem.call(this, key, val);
  };
})();

/* =========================================
   SEPARATE PRACTICE RESULTS FROM OFFICIAL EXAM RESULTS
========================================= */

(function separatePracticeFromOfficialResults() {
  var origSetItem = localStorage.setItem;
  localStorage.setItem = function(key, val) {
    if (key === "cbtResults" && typeof val === "string") {
      try {
        var list = JSON.parse(val);
        if (Array.isArray(list) && list.length > 0) {
          var last = list[list.length - 1];
          var courseTitle = (last && last.course) || "";
          var isOfficialExam = /\(Scheduled Exam\)/i.test(courseTitle);
          
          if (last && !isOfficialExam) {
            // Remove practice attempt from official cbtResults
            list.pop();
            var practiceList = JSON.parse(localStorage.getItem("practiceResults")) || [];
            practiceList.push(last);
            origSetItem.call(this, "practiceResults", JSON.stringify(practiceList));
            return;
          }
        }
      } catch (e) {}
    }
    return origSetItem.call(this, key, val);
  };
})();

/* =========================================
   CLEAN SCHEDULED EXAMS HALL + NO-TIMER LIBRARY PRACTICE RUNNER + ANTI-AUTOFILL
========================================= */

// 1. Keep "Scheduled Exams" strictly for Real School Exams (Easy Practice CBT moves into Study Library)
window.studentExamHallPortal = function() {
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
  
  var html = '<div class="card">';
  if (typeof buildSchoolBrandBanner === "function") {
    html += buildSchoolBrandBanner(school, "Official Examination Hall");
  }
  html += '<h2>🕒 Scheduled School Examinations</h2>';
  html += '<p><b>Institution:</b> ' + school + ' • <i>For self-study practice tests, open 📚 Study Library.</i></p><hr>';
  
  html += '<h3>🔒 Real School Exams (Hall PIN + Exam Card Required)</h3>';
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
          html += '<button onclick="enterScheduledBatch(\'' + ex.id + '\',' + bIdx + ')" style="background:#28a745;color:white;">Enter Exam Hall</button>';
        }
        html += '</div>';
      });
      html += '</div>';
    });
  }
  
  html += '<br><button onclick="location.reload()">🏠 Dashboard</button></div>';
  document.getElementById("app").innerHTML = html;
};

// 2. Launch Easy Practice CBT from Study Library with NO PIN, NO Batches, and NO Timer
window.launchLibraryEasyPractice = function(setId) {
  var set = getEasyCbtSets().find(function(s) { return s.id === setId; });
  if (!set) return;
  startEasyRunner({
    isRealExam: false,
    noTimer: true,
    fromLibrary: true,
    examId: set.id,
    title: set.title,
    course: set.course,
    questions: set.questions.slice(),
    endTime: null
  });
};

// 3. Wrap startEasyRunner to disable browser autofill/spellcheck hints & support No-Timer mode
(function enhanceEasyRunnerSecurityAndNoTimer() {
  var origRunner = typeof window.startEasyRunner === "function" ? window.startEasyRunner : null;
  if (!origRunner) return;
  
  window.startEasyRunner = function(cfg) {
    origRunner(cfg);
    
    setTimeout(function() {
      var appEl = document.getElementById("app");
      if (!appEl) return;
      
      // Disable browser autofill, predictive suggestions, and spellcheck so answers are never exposed
      var fields = appEl.querySelectorAll("input, textarea, form");
      fields.forEach(function(el) {
        el.setAttribute("autocomplete", "off");
        el.setAttribute("autocorrect", "off");
        el.setAttribute("autocapitalize", "off");
        el.setAttribute("spellcheck", "false");
        if (el.tagName === "TEXTAREA" || el.type === "text") {
          el.setAttribute("placeholder", "Type your answer here...");
        }
      });
      
      // If launched as a Study Library Practice Test (noTimer: true), stop countdown & show untimed badge
      if (cfg && cfg.noTimer) {
        if (typeof activeEasyTimer !== "undefined" && activeEasyTimer) {
          clearInterval(activeEasyTimer);
        }
        var timerEls = appEl.querySelectorAll("h3, div, span, p");
        timerEls.forEach(function(node) {
          if (node.children.length === 0 && /time\s*left|timer|\d{2}:\d{2}/i.test(node.textContent || "")) {
            node.textContent = "🧘 Untimed Self-Study Practice (Objective • Fill-in-the-Gap • Essay)";
            node.style.color = "#15803d";
          }
        });
      }
    }, 60);
  };
})();
