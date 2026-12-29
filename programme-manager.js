/* =========================================
   PROGRAMME MANAGER (SCHOOL-ISOLATED)
========================================= */

const PROGRAMME_KEY = "programmeBank";

function progSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function getAllProgrammes() {
  return JSON.parse(localStorage.getItem(PROGRAMME_KEY)) || [];
}

function getScopedProgrammes(targetSchool) {
  var mySchool = (targetSchool || (typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "")).trim();
  if (!mySchool) return [];
  return getAllProgrammes().filter(function(p) {
    return p && progSameSchool(p.institution || p.school, mySchool);
  });
}

function saveProgrammesToCloud(list, callback) {
  var jsonStr = JSON.stringify(list);
  localStorage.setItem(PROGRAMME_KEY, jsonStr);
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc(PROGRAMME_KEY).set({
      data: jsonStr,
      updatedAt: new Date().toISOString()
    }).then(function() {
      if (callback) callback();
    }).catch(function(err) {
      alert("⚠ Cloud sync warning: " + err.message);
      if (callback) callback();
    });
  } else {
    if (callback) callback();
  }
}

function programmeManager() {
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  var html = '<div class="card">';
  html += '<h2>📖 Programme Manager</h2>';
  html += '<p style="color:#666;">Create and manage academic programmes (e.g. B.Sc., HND, ND, NCE, Science, Arts) for <b>' + (mySchool || "your school") + '</b>.</p><br>';
  html += '<button onclick="addProgrammeForm()">➕ Add Programme</button> ';
  html += '<button onclick="viewProgrammes()">👁 View Programmes</button> ';
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function addProgrammeForm() {
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  var depts = (JSON.parse(localStorage.getItem("departmentBank")) || []).filter(function(d) {
    return mySchool && progSameSchool(d.institution || d.school, mySchool);
  });
  
  var deptOpts = '<option value="All Departments">All Departments</option>';
  depts.forEach(function(d) {
    var dName = d.name || d.departmentName || "";
    if (dName) deptOpts += '<option value="' + dName + '">' + dName + '</option>';
  });
  
  var html = '<div class="card">';
  html += '<h2>➕ Create Programme</h2><br>';
  html += '<label><b>Institution / School</b></label><br>';
  html += '<select id="progInstitution"><option value="' + mySchool + '" selected>' + (mySchool || "Select School") + '</option></select><br><br>';
  html += '<label><b>Department (Optional)</b></label><br>';
  html += '<select id="progDepartment">' + deptOpts + '</select><br><br>';
  html += '<label><b>Programme Name</b></label><br>';
  html += '<input type="text" id="progName" placeholder="e.g. B.Sc. Computer Science, HND, ND, Senior Secondary"><br><br>';
  html += '<button onclick="saveProgramme()" style="background:#28a745;color:white;">💾 Save Programme</button> ';
  html += '<button onclick="programmeManager()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function saveProgramme() {
  var school = document.getElementById("progInstitution").value.trim();
  var dept = document.getElementById("progDepartment").value.trim();
  var name = document.getElementById("progName").value.trim();
  
  if (!school || !name) {
    alert("⚠ Please enter a Programme Name.");
    return;
  }
  
  var all = getAllProgrammes();
  var dup = all.find(function(p) {
    return progSameSchool(p.institution || p.school, school) &&
      progSameSchool(p.name, name);
  });
  if (dup) {
    alert("⚠ This programme already exists for " + school + ".");
    return;
  }
  
  all.push({
    id: Date.now(),
    institution: school,
    school: school,
    department: dept || "All Departments",
    name: name,
    status: "Active"
  });
  
  saveProgrammesToCloud(all, function() {
    alert("✅ Programme '" + name + "' created for " + school + "!");
    programmeManager();
  });
}

function viewProgrammes() {
  var all = getAllProgrammes();
  var scoped = getScopedProgrammes();
  var html = '<div class="card"><h2>📖 School Programmes (' + scoped.length + ')</h2><br>';
  
  if (scoped.length === 0) {
    html += '<p>No programmes created for your school yet.</p>';
  } else {
    for (var i = 0; i < scoped.length; i++) {
      var p = scoped[i];
      var realIndex = all.indexOf(p);
      html += '<div style="border:1px solid #ddd;padding:12px;margin-bottom:12px;border-radius:8px;">';
      html += '<h3>' + p.name + '</h3>';
      html += '<p><b>Institution:</b> ' + (p.institution || p.school) + '</p>';
      html += '<p><b>Department:</b> ' + (p.department || "All Departments") + '</p>';
      html += '<button onclick="deleteProgramme(' + realIndex + ')" style="background:red;color:white;">🗑 Delete</button>';
      html += '</div>';
    }
  }
  
  html += '<button onclick="programmeManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function deleteProgramme(index) {
  if (!confirm("Delete this programme?")) return;
  var all = getAllProgrammes();
  all.splice(index, 1);
  saveProgrammesToCloud(all, function() {
    viewProgrammes();
  });
}

// Automatically inject "Create / Manage Programmes" inside Academic Manager if opened
window.addEventListener("load", function() {
  var appRoot = document.getElementById("app");
  if (!appRoot) return;
  var obs = new MutationObserver(function() {
    var text = appRoot.innerText || "";
    if (text.indexOf("Academic Manager") !== -1 && !document.getElementById("acadProgBtn")) {
      var card = appRoot.querySelector(".card");
      if (card) {
        var btn = document.createElement("button");
        btn.id = "acadProgBtn";
        btn.textContent = "📖 Create / Manage Programmes";
        btn.style.cssText = "background:#003366;color:white;margin:6px 4px;";
        btn.onclick = programmeManager;
        card.appendChild(btn);
      }
    }
  });
  obs.observe(appRoot, { childList: true, subtree: true });
});
// Auto-insert Programme Manager button only if one does not already exist in .navigation-row
window.addEventListener("load", function() {
  if (typeof isSuperAdmin === "function" && isSuperAdmin()) return;
  var nav = document.querySelector(".navigation-row");
  if (!nav || document.getElementById("navProgrammeBtn")) return;
  
  var existing = Array.from(nav.querySelectorAll("button")).some(function(b) {
    return (b.getAttribute("onclick") || "").indexOf("programmeManager") !== -1 ||
      (b.textContent || "").indexOf("Programme Manager") !== -1;
  });
  if (existing) return;
  
  var btn = document.createElement("button");
  btn.id = "navProgrammeBtn";
  btn.className = "school-private-btn";
  btn.textContent = "📖 Programme Manager";
  btn.onclick = programmeManager;
  nav.appendChild(btn);
});