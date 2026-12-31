/* =========================================
   LIBRARY-BANK.JS — PART 1 (SCHOOL-ISOLATED, COURSE-GROUPED & LOGO)
========================================= */

const LIB_BANK_KEY = "libraryBank";

function lbSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function getAllLibraryBankItems() {
  return JSON.parse(localStorage.getItem(LIB_BANK_KEY)) || [];
}

function saveLibraryBankItems(list, callback) {
  let jsonStr = JSON.stringify(list);
  localStorage.setItem(LIB_BANK_KEY, jsonStr);
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(LIB_BANK_KEY).set({
        data: jsonStr,
        updatedAt: new Date().toISOString()
      }).then(function() { if (callback) callback(); })
      .catch(function() { if (callback) callback(); });
  } else {
    if (callback) callback();
  }
}

function getScopedLibraryItems() {
  let isSuper = typeof isSuperAdmin === "function" && isSuperAdmin();
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  let all = getAllLibraryBankItems();
  if (isSuper) return all;
  if (!mySchool) return [];
  return all.filter(function(m) {
    return m && lbSameSchool(m.institution || m.school, mySchool);
  });
}

function buildLibraryCourseSelectHtml(schoolName) {
  let courses = (JSON.parse(localStorage.getItem("courseBank")) || []).filter(function(c) {
    return c && typeof c === "object" && schoolName && lbSameSchool(c.institution || c.school, schoolName);
  });
  let opts = '<option value="">-- Select Course Code / Subject --</option>';
  courses.forEach(function(c) {
    let title = (c.name || c.courseName || "").trim();
    if (title) opts += '<option value="' + title + '">' + title + '</option>';
  });
  opts += '<option value="General Studies">General Studies</option>';
  return opts;
}

function renderLibraryBankHome() {
  let appEl = document.getElementById("app");
  if (!appEl) return;
  
  let isSuper = typeof isSuperAdmin === "function" && isSuperAdmin();
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  let scoped = getScopedLibraryItems();
  
  let banner = (mySchool && typeof buildSchoolBrandBanner === "function") ?
    buildSchoolBrandBanner(mySchool, "Official School Digital Library & Course Materials") :
    "";
  
  let html = '<div class="card">' + banner;
  html += '<h2>📚 ' + (mySchool || "Platform") + ' Library Bank</h2>';
  html += '<p style="color:#666;">Manage and publish learning materials (Lessons, PDF, Video, Past Questions) strictly for <b>' + (mySchool || "each institution") + '</b>.</p>';
  
  html += '<div style="background:#f8f9fa;border:1px solid #ddd;border-radius:12px;padding:18px;text-align:center;margin:16px 0;">';
  html += '<h1 style="margin:0;color:#0d6efd;font-size:38px;">' + scoped.length + '</h1>';
  html += '<p style="margin:4px 0 0 0;color:#555;">Total Materials (' + (mySchool || "All Schools") + ')</p>';
  html += '</div>';
  
  if (!isSuper && mySchool) {
    html += '<button onclick="showAddLibraryMaterialForm()" style="background:#0d6efd;color:white;">➕ Add Material</button> ';
  }
  html += '<button onclick="showViewLibraryMaterials()" style="background:#003366;color:white;">📖 View Materials by Course</button> ';
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div>';
  
  appEl.innerHTML = html;
}
/* =========================================
   LIBRARY-BANK.JS — PART 2 (ADD, VIEW BY COURSE & CLOUD SYNC)
========================================= */

function showAddLibraryMaterialForm() {
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (!mySchool) {
    alert("⚠ Please sign in as a School Administrator or Staff.");
    return;
  }
  
  let banner = typeof buildSchoolBrandBanner === "function" ?
    buildSchoolBrandBanner(mySchool, "Upload New Course Material") :
    "";
  
  let html = '<div class="card">' + banner;
  html += '<h2>➕ Add Study Material</h2><br>';
  
  html += '<label><b>Course Code / Subject</b></label><br>';
  html += '<select id="lbCourse">' + buildLibraryCourseSelectHtml(mySchool) + '</select><br><br>';
  
  html += '<label><b>Material Title / Topic</b></label><br>';
  html += '<input type="text" id="lbTitle" placeholder="e.g. Lecture 1 - Introduction & Core Concepts"><br><br>';
  
  html += '<label><b>Material Format</b></label><br>';
  html += '<select id="lbType">';
  html += '<option value="Lesson / Lecture Note">Lesson / Lecture Note</option>';
  html += '<option value="PDF / Textbook Link">PDF / Textbook Link</option>';
  html += '<option value="DOCX / PPT Slides">DOCX / PPT Slides</option>';
  html += '<option value="Video / Audio Lesson">Video / Audio Lesson</option>';
  html += '<option value="Past Questions / Worksheet">Past Questions / Worksheet</option>';
  html += '</select><br><br>';
  
  html += '<label><b>Resource URL (Google Drive, PDF, YouTube, Audio link — Optional)</b></label><br>';
  html += '<input type="text" id="lbUrl" placeholder="https://..."><br><br>';
  
  html += '<label><b>Or Type / Paste Full Study Notes</b></label><br>';
  html += '<textarea id="lbContent" rows="6" placeholder="Write or paste lecture notes here..."></textarea><br><br>';
  
  html += '<button onclick="saveNewLibraryBankMaterial()" style="background:#28a745;color:white;">💾 Publish Material</button> ';
  html += '<button onclick="renderLibraryBankHome()">⬅ Back</button>';
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
}

function saveNewLibraryBankMaterial() {
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (!mySchool) return;
  
  let course = document.getElementById("lbCourse").value.trim();
  let title = document.getElementById("lbTitle").value.trim();
  let type = document.getElementById("lbType").value;
  let url = document.getElementById("lbUrl").value.trim();
  let content = document.getElementById("lbContent").value.trim();
  
  if (!course || !title || (!url && !content)) {
    alert("⚠ Please select a Course Code, enter a Title, and provide either a Resource URL or Study Notes.");
    return;
  }
  
  let all = getAllLibraryBankItems();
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
  
  saveLibraryBankItems(all, function() {
    alert("✅ Material published under " + course + " for " + mySchool + "!");
    showViewLibraryMaterials();
  });
}

function showViewLibraryMaterials() {
  let isSuper = typeof isSuperAdmin === "function" && isSuperAdmin();
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  let all = getAllLibraryBankItems();
  let scoped = getScopedLibraryItems();
  
  let banner = (mySchool && typeof buildSchoolBrandBanner === "function") ?
    buildSchoolBrandBanner(mySchool, "Course-Grouped Study Materials") :
    "";
  
  let grouped = {};
  scoped.forEach(function(m) {
    let key = (m.course || "General Studies").trim();
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(m);
  });
  
  let html = '<div class="card">' + banner;
  html += '<h2>📖 Materials by Course (' + scoped.length + ')</h2><hr>';
  
  let courseKeys = Object.keys(grouped);
  if (courseKeys.length === 0) {
    html += '<p style="color:#666;">No learning materials uploaded for <b>' + (mySchool || "this school") + '</b> yet.</p>';
  } else {
    courseKeys.forEach(function(cName) {
      let list = grouped[cName];
      html += '<div style="border:1px solid #ddd;border-left:5px solid #003366;padding:14px;border-radius:10px;margin-bottom:14px;background:#f8fafc;">';
      html += '<h3 style="margin:0 0 8px 0;color:#003366;">📘 ' + cName + ' (' + list.length + ')</h3>';
      list.forEach(function(m) {
        let realIdx = all.indexOf(m);
        html += '<div style="background:white;border:1px solid #e2e8f0;padding:10px;border-radius:8px;margin-bottom:8px;">';
        html += '<b>' + m.title + '</b><br>';
        html += '<small style="color:#555;">' + (m.type || "Note") + ' • ' + (m.date || "") + '</small>';
        if (isSuper) {
          html += '<br><small style="color:#0d6efd;"><b>Institution:</b> ' + (m.institution || m.school || "Unassigned") + '</small>';
        }
        if (m.url) {
          html += '<br><a href="' + m.url + '" target="_blank" style="display:inline-block;margin-top:6px;color:#0d6efd;font-weight:bold;">🔗 Open Link</a>';
        }
        html += '<br><button onclick="deleteLibraryBankMaterial(' + realIdx + ')" style="background:#dc3545;color:white;padding:6px 12px;margin-top:8px;">🗑 Delete</button>';
        html += '</div>';
      });
      html += '</div>';
    });
  }
  
  if (!isSuper && mySchool) {
    html += '<button onclick="showAddLibraryMaterialForm()" style="background:#0d6efd;color:white;">➕ Add Material</button> ';
  }
  html += '<button onclick="renderLibraryBankHome()">⬅ Back</button>';
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
}

function deleteLibraryBankMaterial(index) {
  if (!confirm("Delete this material permanently?")) return;
  let all = getAllLibraryBankItems();
  all.splice(index, 1);
  saveLibraryBankItems(all, function() {
    showViewLibraryMaterials();
  });
}

(function initLibraryBankPage() {
  function boot() {
    renderLibraryBankHome();
    if (typeof asooDb !== "undefined" && asooDb) {
      Promise.all([
        asooDb.collection("asoo_platform_data").doc(LIB_BANK_KEY).get(),
        asooDb.collection("asoo_platform_data").doc("courseBank").get(),
        asooDb.collection("asoo_platform_data").doc("institutionProfiles").get()
      ]).then(function(docs) {
        let keys = [LIB_BANK_KEY, "courseBank", "institutionProfiles"];
        docs.forEach(function(d, idx) {
          if (d.exists && d.data().data) localStorage.setItem(keys[idx], d.data().data);
        });
        renderLibraryBankHome();
      }).catch(function() {});
    }
  }
  
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

/* =========================================
   STUDENT SELF-STUDY PRACTICE SCORES IN STUDY LIBRARY
========================================= */

window.viewLibraryPracticeScores = function() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return;
  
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
  html += '<p style="color:#666;">Self-study practice tests do not affect your official GPA/CGPA or School Admin records.</p><hr>';
  
  if (mine.length === 0) {
    html += '<p style="color:#666;">No practice tests taken yet. Use <b>Start Test</b> or <b>Easy CBT</b> on your dashboard to test your readiness.</p>';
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

// Automatically add "📈 My Practice Test Scores" button inside Study Library
(function injectPracticeScoresBtnInLibrary() {
  var obs = new MutationObserver(function() {
    var appEl = document.getElementById("app");
    if (!appEl) return;
    if ((appEl.innerText || "").indexOf("Study Library") === -1) return;
    if (document.getElementById("libPracticeHistoryBtn")) return;
    
    var card = appEl.querySelector(".card");
    var hr = card ? card.querySelector("hr") : null;
    if (card && hr) {
      var btn = document.createElement("button");
      btn.id = "libPracticeHistoryBtn";
      btn.type = "button";
      btn.textContent = "📈 My Practice Test Scores";
      btn.style.cssText = "background:#6f42c1;color:white;margin-bottom:12px;width:100%;";
      btn.onclick = window.viewLibraryPracticeScores;
      card.insertBefore(btn, hr);
    }
  });
  if (document.body) obs.observe(document.body, { childList: true, subtree: true });
})();
