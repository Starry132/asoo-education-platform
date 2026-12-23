/* =========================================
   LEVEL MANAGER (SCHOOL-ISOLATED)
========================================= */

function lvlSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function getScopedLevels() {
  var all = JSON.parse(localStorage.getItem("levelBank")) || [];
  if (typeof filterByActiveSchool === "function") {
    return filterByActiveSchool(all, "levelBank");
  }
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (!mySchool) return all;
  return all.filter(function(l) {
    return lvlSameSchool(l.institution || l.school, mySchool);
  });
}

function fillScopedLevelInstitutionSelect(selectId, selectedVal) {
  var sel = document.getElementById(selectId);
  if (!sel) return;
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (mySchool) {
    sel.innerHTML = '<option value="' + mySchool + '" selected>' + mySchool + '</option>';
    return;
  }
  var insts = JSON.parse(localStorage.getItem("institutionBank")) || [];
  var schools = JSON.parse(localStorage.getItem("schools")) || [];
  var names = [];
  insts.forEach(function(i) { if (i.name && names.indexOf(i.name) === -1) names.push(i.name); });
  schools.forEach(function(s) { if (s.name && s.status === "Approved" && names.indexOf(s.name) === -1) names.push(s.name); });
  
  var html = '<option value="">-- Select Institution --</option>';
  names.forEach(function(n) {
    html += '<option value="' + n + '"' + (lvlSameSchool(n, selectedVal) ? ' selected' : '') + '>' + n + '</option>';
  });
  sel.innerHTML = html;
}

function levelManager() {
  var html = '<div class="card">';
  html += '<h2>🎓 Level Manager</h2>';
  html += '<p style="color:#666;">Manage academic levels or classes for your school.</p><br>';
  html += '<button onclick="addLevelForm()">➕ Add Level</button> ';
  html += '<button onclick="viewLevels()">👁 View Levels</button> ';
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function addLevelForm() {
  var html = '<div class="card">';
  html += '<h2>➕ Add Level</h2><br>';
  html += '<label><b>Institution / School</b></label><br>';
  html += '<select id="levelInstitution"></select><br><br>';
  html += '<label><b>Level / Class Name</b></label><br>';
  html += '<input type="text" id="levelName" placeholder="e.g. 100 Level, JSS 1, SS 3"><br><br>';
  html += '<button onclick="saveLevel()">💾 Save Level</button> ';
  html += '<button onclick="levelManager()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
  fillScopedLevelInstitutionSelect("levelInstitution", "");
}

function saveLevel() {
  var institution = document.getElementById("levelInstitution").value.trim();
  var name = document.getElementById("levelName").value.trim();
  if (!institution || !name) {
    alert("⚠ Please select an Institution and enter Level Name.");
    return;
  }
  
  var all = JSON.parse(localStorage.getItem("levelBank")) || [];
  var dup = all.find(function(l) {
    return lvlSameSchool(l.institution || l.school, institution) &&
      lvlSameSchool(l.name || l.levelName, name);
  });
  if (dup) {
    alert("⚠ This level already exists for " + institution + ".");
    return;
  }
  
  all.push({
    id: Date.now(),
    institution: institution,
    school: institution,
    name: name,
    status: "Active"
  });
  localStorage.setItem("levelBank", JSON.stringify(all));
  alert("✅ Level saved for " + institution + "!");
  levelManager();
}

function viewLevels() {
  var all = JSON.parse(localStorage.getItem("levelBank")) || [];
  var scoped = getScopedLevels();
  var html = '<div class="card"><h2>🎓 School Levels</h2><br>';
  
  if (scoped.length === 0) {
    html += '<p>No levels added for your school yet.</p>';
  } else {
    for (var i = 0; i < scoped.length; i++) {
      var l = scoped[i];
      var realIndex = all.indexOf(l);
      html += '<div style="border:1px solid #ddd;padding:12px;margin-bottom:12px;border-radius:8px;">';
      html += '<h3>' + (l.name || l.levelName) + '</h3>';
      html += '<p><b>Institution:</b> ' + (l.institution || l.school) + '</p>';
      html += '<button onclick="deleteLevel(' + realIndex + ')" style="background:red;color:white;">🗑 Delete</button>';
      html += '</div>';
    }
  }
  
  html += '<button onclick="levelManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function deleteLevel(index) {
  if (!confirm("Delete this level?")) return;
  var all = JSON.parse(localStorage.getItem("levelBank")) || [];
  all.splice(index, 1);
  localStorage.setItem("levelBank", JSON.stringify(all));
  viewLevels();
}