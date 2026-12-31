/* =========================================
   STUDY LIBRARY MANAGER (STRICTLY SCHOOL-ISOLATED)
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
    }).then(function() {
      if (callback) callback();
    }).catch(function() {
      if (callback) callback();
    });
  } else {
    if (callback) callback();
  }
}

function libraryManager() {
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  let all = getLibraryMaterials();
  let scoped = (typeof isSuperAdmin === "function" && isSuperAdmin()) ?
    all :
    all.filter(function(m) { return m && mySchool && libSameSchool(m.institution || m.school, mySchool); });
  
  let banner = (mySchool && typeof buildSchoolBrandBanner === "function") ?
    buildSchoolBrandBanner(mySchool, "School Study Library & E-Resources") :
    "";
  
  let html = '<div class="card">' + banner;
  html += '<h2>📚 Study Library Manager (' + scoped.length + ')</h2>';
  html += '<p style="color:#666;">Materials uploaded here are private to <b>' + (mySchool || "each institution") + '</b>.</p><hr>';
  
  if (mySchool) {
    html += '<h3>➕ Upload Study Material</h3>';
    html += '<label><b>Course / Subject</b></label><br>';
    html += '<input type="text" id="libCourse" placeholder="e.g. CSC 101 or Mathematics"><br><br>';
    html += '<label><b>Material Title</b></label><br>';
    html += '<input type="text" id="libTitle" placeholder="e.g. Lecture Note 1 - Introduction"><br><br>';
    html += '<label><b>Material Type</b></label><br>';
    html += '<select id="libType">';
    html += '<option value="Lecture Note">Lecture Note</option>';
    html += '<option value="Past Questions">Past Questions</option>';
    html += '<option value="Textbook / PDF Link">Textbook / PDF Link</option>';
    html += '<option value="Video Lesson Link">Video Lesson Link</option>';
    html += '</select><br><br>';
    html += '<label><b>External Link (Optional PDF / Drive / YouTube URL)</b></label><br>';
    html += '<input type="text" id="libUrl" placeholder="https://..."><br><br>';
    html += '<label><b>Or Write Study Notes / Content</b></label><br>';
    html += '<textarea id="libContent" rows="5" placeholder="Paste lecture notes or study guide here..."></textarea><br><br>';
    html += '<button onclick="saveLibraryMaterial()" style="background:#28a745;color:white;">💾 Publish to School Library</button><hr><br>';
  }
  
  html += '<h3>📖 Uploaded Materials (' + scoped.length + ')</h3>';
  if (scoped.length === 0) {
    html += '<p style="color:#666;">No study materials uploaded for ' + (mySchool || "this school") + ' yet.</p>';
  } else {
    for (let i = scoped.length - 1; i >= 0; i--) {
      let m = scoped[i];
      let realIdx = all.indexOf(m);
      html += '<div style="border:1px solid #ddd;padding:14px;border-radius:10px;margin-bottom:12px;">';
      html += '<h4 style="margin:0 0 6px 0;">📘 ' + m.title + '</h4>';
      html += '<p style="margin:0 0 4px 0;"><b>Course:</b> ' + (m.course || "General") + ' • <b>Type:</b> ' + (m.type || "Note") + '</p>';
      if (typeof isSuperAdmin === "function" && isSuperAdmin()) {
        html += '<p style="margin:0 0 4px 0;"><b>Institution:</b> ' + (m.institution || m.school || "Unknown") + '</p>';
      }
      html += '<button onclick="deleteLibraryMaterial(' + realIdx + ')" style="background:#dc3545;color:white;margin-top:6px;">🗑 Delete</button>';
      html += '</div>';
    }
  }
  
  html += '<br><button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function saveLibraryMaterial() {
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (!mySchool) {
    alert("⚠ Sign in as a School Administrator or Staff to upload materials.");
    return;
  }
  
  let course = document.getElementById("libCourse").value.trim();
  let title = document.getElementById("libTitle").value.trim();
  let type = document.getElementById("libType").value;
  let url = document.getElementById("libUrl").value.trim();
  let content = document.getElementById("libContent").value.trim();
  
  if (!title || (!url && !content)) {
    alert("⚠ Please enter a Material Title and either a Link or Study Notes.");
    return;
  }
  
  let all = getLibraryMaterials();
  all.push({
    id: Date.now(),
    institution: mySchool,
    school: mySchool,
    course: course || "General",
    title: title,
    type: type,
    url: url,
    content: content,
    date: new Date().toLocaleDateString()
  });
  
  saveLibraryMaterials(all, function() {
    alert("✅ Study material published to " + mySchool + " Library!");
    libraryManager();
  });
}

function deleteLibraryMaterial(index) {
  if (!confirm("Delete this study material?")) return;
  let all = getLibraryMaterials();
  all.splice(index, 1);
  saveLibraryMaterials(all, function() {
    libraryManager();
  });
}

function studentLibrary() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) {
    alert("Please login first.");
    return;
  }
  
  function renderStudentLib() {
    let mySchool = (student.institution || student.school || "").trim();
    let all = getLibraryMaterials();
    let mine = all.filter(function(m) {
      return m && mySchool && libSameSchool(m.institution || m.school, mySchool);
    });
    
    let banner = typeof buildSchoolBrandBanner === "function" ?
      buildSchoolBrandBanner(mySchool, "Official School Study Library") :
      "";
    
    let html = '<div class="card">' + banner;
    html += '<h2>📚 ' + (mySchool || "School") + ' Study Library (' + mine.length + ')</h2><hr>';
    
    if (mine.length === 0) {
      html += '<p style="color:#666;">No study materials have been uploaded by <b>' + (mySchool || "your school") + '</b> yet.</p>';
    } else {
      for (let i = mine.length - 1; i >= 0; i--) {
        let m = mine[i];
        html += '<div style="border:1px solid #ddd;padding:14px;border-radius:10px;margin-bottom:12px;">';
        html += '<h3 style="margin:0 0 6px 0;">📘 ' + m.title + '</h3>';
        html += '<p style="margin:0 0 8px 0;"><b>Course:</b> ' + (m.course || "General") + ' • <b>Type:</b> ' + (m.type || "Note") + ' • <b>Date:</b> ' + (m.date || "") + '</p>';
        html += '<button onclick="openStudentMaterial(' + m.id + ')" style="background:#6f42c1;color:white;">📖 Open Material</button>';
        html += '</div>';
      }
    }
    
    html += '<br><button onclick="location.reload()">🏠 Dashboard</button>';
    html += '</div>';
    document.getElementById("app").innerHTML = html;
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(LIBRARY_KEY).get().then(function(doc) {
      if (doc.exists && doc.data().data) localStorage.setItem(LIBRARY_KEY, doc.data().data);
      renderStudentLib();
    }).catch(function() { renderStudentLib(); });
  } else {
    renderStudentLib();
  }
}

function openStudentMaterial(id) {
  let student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  let mySchool = student ? (student.institution || student.school || "").trim() : "";
  let all = getLibraryMaterials();
  let mat = all.find(function(m) { return String(m.id) === String(id); });
  
  if (!mat || (mySchool && !libSameSchool(mat.institution || mat.school, mySchool))) {
    alert("❌ Material not found for your school.");
    return;
  }
  
  let html = '<div class="card">';
  html += '<h2>📘 ' + mat.title + '</h2>';
  html += '<p><b>Course:</b> ' + (mat.course || "General") + ' • <b>Type:</b> ' + (mat.type || "Note") + '</p><hr>';
  if (mat.url) {
    html += '<p><a href="' + mat.url + '" target="_blank" style="display:inline-block;background:#003366;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">🔗 Open External Resource / PDF</a></p>';
  }
  if (mat.content) {
    html += '<div style="background:#f8f9fa;padding:16px;border-radius:10px;white-space:pre-line;line-height:1.6;">' + mat.content + '</div>';
  }
  html += '<br><button onclick="studentLibrary()">⬅ Back to Library</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}