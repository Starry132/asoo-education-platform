/* =========================================
   STUDY LIBRARY & PRACTICE SCORES - PART 1
========================================= */

const LIBRARY_KEY = "libraryBank";

function libSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function getLibraryMaterials() {
  return JSON.parse(localStorage.getItem(LIBRARY_KEY)) || [];
}

function saveLibraryMaterials(list, callback) {
  let jsonStr = JSON.stringify(list);
  localStorage.setItem(LIBRARY_KEY, jsonStr);
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(LIBRARY_KEY).set({
        data: jsonStr,
        updatedAt: new Date().toISOString()
      }).then(function() { if (callback) callback(); })
      .catch(function() { if (callback) callback(); });
  } else {
    if (callback) callback();
  }
}

// Automatically move any non-(Scheduled Exam) practice tests out of official cbtResults into practiceResults
function migratePracticeResultsFromOfficial() {
  let official = JSON.parse(localStorage.getItem("cbtResults")) || [];
  let practice = JSON.parse(localStorage.getItem("practiceResults")) || [];
  let keptOfficial = [];
  let moved = false;
  
  official.forEach(function(r) {
    if (!r) return;
    let cName = (r.course || "").trim();
    if (/\(Scheduled Exam\)/i.test(cName)) {
      keptOfficial.push(r);
    } else {
      practice.push(r);
      moved = true;
    }
  });
  
  if (moved) {
    localStorage.setItem("cbtResults", JSON.stringify(keptOfficial));
    localStorage.setItem("practiceResults", JSON.stringify(practice));
    if (typeof asooDb !== "undefined" && asooDb) {
      asooDb.collection("asoo_platform_data").doc("cbtResults").set({
        data: JSON.stringify(keptOfficial),
        updatedAt: new Date().toISOString()
      }).catch(function() {});
    }
  }
}

function getSchoolCourseOptionsHtml(schoolName) {
  let courses = (JSON.parse(localStorage.getItem("courseBank")) || []).filter(function(c) {
    return c && typeof c === "object" && schoolName && libSameSchool(c.institution || c.school, schoolName);
  });
  let html = '<option value="">-- Select Course Code / Subject --</option>';
  courses.forEach(function(c) {
    let title = (c.name || c.courseName || "").trim();
    if (title) html += '<option value="' + title + '">' + title + '</option>';
  });
  html += '<option value="General Studies">General Studies</option>';
  return html;
}

window.libraryManager = function() {
  let isSuper = typeof isSuperAdmin === "function" && isSuperAdmin();
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  let all = getLibraryMaterials();
  let scoped = isSuper ?
    all :
    all.filter(function(m) { return m && mySchool && libSameSchool(m.institution || m.school, mySchool); });
  
  let banner = (mySchool && typeof buildSchoolBrandBanner === "function") ?
    buildSchoolBrandBanner(mySchool, "Official School E-Library & Course Materials") :
    "";
  
  let html = '<div class="card">' + banner;
  html += '<h2>📚 Study Library Manager (' + scoped.length + ')</h2>';
  html += '<p style="color:#666;">Materials here belong privately to <b>' + (mySchool || "each school") + '</b> and are organized by Course Code.</p><hr>';
  
  if (!isSuper && mySchool) {
    html += '<h3>➕ Upload Course Material</h3>';
    html += '<label><b>Select Course Code / Subject</b></label><br>';
    html += '<select id="libCourse">' + getSchoolCourseOptionsHtml(mySchool) + '</select><br><br>';
    html += '<label><b>Material Title / Topic</b></label><br>';
    html += '<input type="text" id="libTitle" placeholder="e.g. Week 1 - Introduction & Fundamentals"><br><br>';
    html += '<label><b>Material Format</b></label><br>';
    html += '<select id="libType">';
    html += '<option value="Lecture Note">Lecture Note</option>';
    html += '<option value="Past Questions">Past Questions</option>';
    html += '<option value="PDF / Textbook Link">PDF / Textbook Link</option>';
    html += '<option value="Video Lecture">Video Lecture</option>';
    html += '</select><br><br>';
    html += '<label><b>External Link (Optional PDF / Drive / YouTube URL)</b></label><br>';
    html += '<input type="text" id="libUrl" placeholder="https://..."><br><br>';
    html += '<label><b>Or Type / Paste Lecture Notes</b></label><br>';
    html += '<textarea id="libContent" rows="5" placeholder="Write or paste lecture notes here..."></textarea><br><br>';
    html += '<button onclick="saveLibraryMaterial()" style="background:#28a745;color:white;">💾 Publish to ' + mySchool + ' Library</button><hr><br>';
  }
  
  html += '<h3>📖 Uploaded Materials by Course (' + scoped.length + ')</h3>';
  if (scoped.length === 0) {
    html += '<p style="color:#666;">No study materials uploaded for <b>' + (mySchool || "this school") + '</b> yet.</p>';
  } else {
    for (let i = scoped.length - 1; i >= 0; i--) {
      let m = scoped[i];
      let realIdx = all.indexOf(m);
      html += '<div style="border:1px solid #ddd;border-left:5px solid #003366;padding:14px;border-radius:10px;margin-bottom:12px;">';
      html += '<span style="background:#eef4fb;color:#003366;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:bold;">📚 ' + (m.course || "General") + '</span>';
      html += '<h4 style="margin:8px 0 4px 0;">' + m.title + '</h4>';
      html += '<p style="margin:0 0 6px 0;font-size:13px;color:#555;"><b>Format:</b> ' + (m.type || "Note") + ' • <b>Date:</b> ' + (m.date || "") + '</p>';
      html += '<button onclick="deleteLibraryMaterial(' + realIdx + ')" style="background:#dc3545;color:white;">🗑 Delete</button>';
      html += '</div>';
    }
  }
  
  html += '<br><button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
};

window.saveLibraryMaterial = function() {
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (!mySchool) return;
  
  let course = document.getElementById("libCourse").value.trim();
  let title = document.getElementById("libTitle").value.trim();
  let type = document.getElementById("libType").value;
  let url = document.getElementById("libUrl").value.trim();
  let content = document.getElementById("libContent").value.trim();
  
  if (!course || !title || (!url && !content)) {
    alert("⚠ Please select a Course Code, enter a Title, and provide either a Link or Lecture Notes.");
    return;
  }
  
  let all = getLibraryMaterials();
  all.push({
    id: Date.now(),
    institution: mySchool,
    school: mySchool,
    course: course,
    title: title,
    type: type,
    url: url,
    content: content,
    date: new Date().toLocaleDateString()
  });
  
  saveLibraryMaterials(all, function() {
    alert("✅ Published under " + course + " for " + mySchool + "!");
    libraryManager();
  });
};

window.deleteLibraryMaterial = function(index) {
  if (!confirm("Delete this study material?")) return;
  let all = getLibraryMaterials();
  all.splice(index, 1);
  saveLibraryMaterials(all, function() { libraryManager(); });
};

/* =========================================
   STUDY LIBRARY & PRACTICE SCORES - PART 2
========================================= */

window.studentLibrary = function() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) { alert("Please login first."); return; }
  
  migratePracticeResultsFromOfficial();
  
  function renderByCourse() {
    let mySchool = (student.institution || student.school || "").trim();
    let all = getLibraryMaterials();
    let mine = all.filter(function(m) {
      return m && mySchool && libSameSchool(m.institution || m.school, mySchool);
    });
    
    let banner = typeof buildSchoolBrandBanner === "function" ?
      buildSchoolBrandBanner(mySchool, "Official School Study Library & Self-Study") :
      "";
    
    let grouped = {};
    mine.forEach(function(m) {
      let cKey = (m.course || "General Studies").trim();
      if (!grouped[cKey]) grouped[cKey] = [];
      grouped[cKey].push(m);
    });
    
    let html = '<div class="card">' + banner;
    html += '<h2>📚 ' + (mySchool || "School") + ' Study Library</h2>';
    html += '<button onclick="viewLibraryPracticeScores()" style="width:100%;padding:14px;font-size:16px;background:#6f42c1;color:white;border:none;border-radius:8px;cursor:pointer;margin-bottom:12px;">📈 View My Self-Study Practice Test Scores</button>';
    html += '<p style="color:#666;">Select a <b>Course Code</b> below to open lecture notes, past questions, and study guides.</p><hr>';
    
    let courseKeys = Object.keys(grouped);
    if (courseKeys.length === 0) {
      html += '<p style="color:#666;">No study materials uploaded by <b>' + (mySchool || "your school") + '</b> yet.</p>';
    } else {
      courseKeys.forEach(function(cName) {
        let items = grouped[cName];
        html += '<div style="border:1px solid #ddd;border-left:5px solid #6f42c1;padding:14px;border-radius:10px;margin-bottom:14px;background:#faf8ff;">';
        html += '<h3 style="margin:0 0 6px 0;color:#4a1d96;">📘 ' + cName + ' (' + items.length + ' Material' + (items.length > 1 ? 's' : '') + ')</h3>';
        items.forEach(function(m) {
          html += '<div style="background:white;border:1px solid #e5e7eb;padding:10px;border-radius:8px;margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;">';
          html += '<div><b>' + m.title + '</b><br><small style="color:#555;">' + (m.type || "Note") + ' • ' + (m.date || "") + '</small></div>';
          html += '<button onclick="openStudentMaterial(' + m.id + ')" style="background:#6f42c1;color:white;padding:8px 14px;flex-shrink:0;">📖 Open</button>';
          html += '</div>';
        });
        html += '</div>';
      });
    }
    
    html += '<br><button onclick="location.reload()">🏠 Dashboard</button>';
    html += '</div>';
    document.getElementById("app").innerHTML = html;
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(LIBRARY_KEY).get().then(function(doc) {
      if (doc.exists && doc.data().data) localStorage.setItem(LIBRARY_KEY, doc.data().data);
      renderByCourse();
    }).catch(function() { renderByCourse(); });
  } else {
    renderByCourse();
  }
};

window.viewLibraryPracticeScores = function() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return;
  
  migratePracticeResultsFromOfficial();
  
  let mySchool = (student.institution || student.school || "").trim();
  let emailLow = (student.email || "").trim().toLowerCase();
  let nameLow = (student.fullName || "").trim().toLowerCase();
  
  let allPractice = JSON.parse(localStorage.getItem("practiceResults")) || [];
  let mine = allPractice.filter(function(r) {
    if (!r) return false;
    if (mySchool && (r.institution || r.school) && !libSameSchool(r.institution || r.school, mySchool)) return false;
    return (emailLow && (r.studentEmail || "").trim().toLowerCase() === emailLow) ||
      (nameLow && (r.student || "").trim().toLowerCase() === nameLow);
  });
  
  let banner = typeof buildSchoolBrandBanner === "function" ?
    buildSchoolBrandBanner(mySchool, "Self-Study Practice Test History") :
    "";
  
  let html = '<div class="card">' + banner;
  html += '<h2>📈 My Practice Test Scores (' + mine.length + ')</h2>';
  html += '<p style="color:#666;">Self-study practice tests help you prepare and do <b>not</b> affect your official GPA/CGPA or School Admin records.</p><hr>';
  
  if (mine.length === 0) {
    html += '<p style="color:#666;">No practice tests taken yet. Use <b>Start Test</b> or <b>Easy CBT</b> to test your readiness.</p>';
  } else {
    for (let i = mine.length - 1; i >= 0; i--) {
      let r = mine[i];
      html += '<div style="border:1px solid #e5e7eb;border-left:5px solid #6f42c1;padding:12px;border-radius:8px;margin-bottom:10px;background:#faf8ff;">';
      html += '<b>📘 ' + (r.course || "Practice Test") + '</b><br>';
      html += 'Score: <b>' + r.score + ' / ' + r.total + ' (' + r.percentage + '% • Grade ' + r.grade + ')</b><br>';
      html += '<small style="color:#555;">Date: ' + (r.date || "N/A") + '</small>';
      html += '</div>';
    }
  }
  
  html += '<br><button onclick="studentLibrary()" style="background:#6f42c1;color:white;">📚 Back to Study Library</button> ';
  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
};

window.openStudentMaterial = function(id) {
  let student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  let mySchool = student ? (student.institution || student.school || "").trim() : "";
  let all = getLibraryMaterials();
  let mat = all.find(function(m) { return String(m.id) === String(id); });
  
  if (!mat || (mySchool && !libSameSchool(mat.institution || mat.school, mySchool))) {
    alert("❌ Material not found for your school.");
    return;
  }
  
  let banner = typeof buildSchoolBrandBanner === "function" ?
    buildSchoolBrandBanner(mySchool, mat.course || "Study Material") :
    "";
  
  let html = '<div class="card">' + banner;
  html += '<span style="background:#eef4fb;color:#003366;padding:4px 12px;border-radius:12px;font-size:12px;font-weight:bold;">📚 ' + (mat.course || "General") + '</span>';
  html += '<h2>' + mat.title + '</h2>';
  html += '<p><b>Format:</b> ' + (mat.type || "Note") + ' • <b>Published:</b> ' + (mat.date || "") + '</p><hr>';
  if (mat.url) {
    html += '<p><a href="' + mat.url + '" target="_blank" style="display:inline-block;background:#003366;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">🔗 Open External Resource / PDF</a></p>';
  }
  if (mat.content) {
    html += '<div style="background:#f8f9fa;padding:16px;border-radius:10px;white-space:pre-line;line-height:1.6;">' + mat.content + '</div>';
  }
  html += '<br><button onclick="studentLibrary()">⬅ Back to Courses</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
};

window.addEventListener("load", migratePracticeResultsFromOfficial);

/* =========================================
   SELF-STUDY MULTI-SECTION PRACTICE CBT INSIDE STUDY LIBRARY
========================================= */

(function mountPracticeBoxInStudyLibrary() {
  var origStudentLibrary = window.studentLibrary;
  window.studentLibrary = function() {
    if (typeof origStudentLibrary === "function") {
      origStudentLibrary();
    }
    
    function renderPracticeSection() {
      var appEl = document.getElementById("app");
      if (!appEl) return;
      var card = appEl.querySelector(".card");
      var scoreBtn = card ? card.querySelector("button[onclick*='viewLibraryPracticeScores']") : null;
      if (!card || !scoreBtn || document.getElementById("libSelfStudyTestBox")) return;
      
      var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null") || {};
      var mySchool = (student.institution || student.school || "").trim();
      var easySets = (JSON.parse(localStorage.getItem("easyCbtBank")) || []).filter(function(s) {
        return s && (!mySchool || libSameSchool(s.institution || s.school, mySchool));
      });
      
      var setsHtml = "";
      if (easySets.length > 0) {
        setsHtml += '<div style="margin-bottom:12px;">';
        easySets.forEach(function(s) {
          setsHtml += '<div style="background:white;border:1px solid #bbf7d0;padding:10px;border-radius:8px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;">';
          setsHtml += '<div><b>⚡ ' + s.course + ' — ' + s.title + '</b><br><small style="color:#555;">' + (s.questions ? s.questions.length : 0) + ' Questions • Objective, Gap & Essay • No Timer</small></div>';
          setsHtml += '<button onclick="launchLibraryEasyPractice(\'' + s.id + '\')" style="background:#15803d;color:white;padding:8px 14px;flex-shrink:0;">▶️ Practice</button>';
          setsHtml += '</div>';
        });
        setsHtml += '</div>';
      } else {
        setsHtml += '<p style="font-size:13px;color:#666;margin:0 0 10px 0;">No multi-section practice sets posted yet. You can still practice by course below:</p>';
      }
      
      var box = document.createElement("div");
      box.id = "libSelfStudyTestBox";
      box.style.cssText = "background:#f0fdf4;border:2px solid #28a745;padding:14px;border-radius:10px;margin-bottom:14px;";
      box.innerHTML =
        '<h3 style="margin:0 0 6px 0;color:#15803d;">⚡ Self-Study Practice CBT (Untimed • No PIN)</h3>' +
        '<p style="margin:0 0 10px 0;font-size:13px;color:#555;">Practice <b>Objective</b>, <b>Fill-in-the-Gap</b>, and <b>Essay</b> questions at your own pace before your real school exam.</p>' +
        setsHtml +
        '<label style="font-size:13px;"><b>Or Quick Course Practice (MCQ):</b></label>' +
        '<select id="course" style="margin:6px 0 10px 0;"></select>' +
        '<button id="startTestBtn" onclick="startTest()" style="width:100%;padding:12px;font-size:15px;background:#28a745;color:white;border:none;border-radius:8px;cursor:pointer;">📝 Start Quick Course Practice</button>';
      
      card.insertBefore(box, scoreBtn);
      
      if (typeof isolateStudentCoursesAndProfile === "function") {
        isolateStudentCoursesAndProfile();
      }
      if (typeof updateStudentPremiumBadges === "function") {
        updateStudentPremiumBadges();
      }
    }
    
    if (typeof asooDb !== "undefined" && asooDb) {
      asooDb.collection("asoo_platform_data").doc("easyCbtBank").get().then(function(doc) {
        if (doc.exists && doc.data().data) localStorage.setItem("easyCbtBank", doc.data().data);
        setTimeout(renderPracticeSection, 120);
      }).catch(function() { setTimeout(renderPracticeSection, 120); });
    } else {
      setTimeout(renderPracticeSection, 120);
    }
  };
})();
