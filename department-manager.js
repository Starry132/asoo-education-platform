/* =========================================
   DEPARTMENT MANAGER (SCHOOL-ISOLATED)
========================================= */

function deptSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function getScopedDepartments() {
  var all = JSON.parse(localStorage.getItem("departmentBank")) || [];
  if (typeof filterByActiveSchool === "function") {
    return filterByActiveSchool(all, "departmentBank");
  }
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (!mySchool) return all;
  return all.filter(function(d) {
    return deptSameSchool(d.institution || d.school, mySchool);
  });
}

function fillScopedDeptInstitutionSelect(selectId, selectedVal) {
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
    html += '<option value="' + n + '"' + (deptSameSchool(n, selectedVal) ? ' selected' : '') + '>' + n + '</option>';
  });
  sel.innerHTML = html;
}

function departmentManager() {
  var html = '<div class="card">';
  html += '<h2>🏢 Department Manager</h2>';
  html += '<p style="color:#666;">Manage academic departments for your school.</p><br>';
  html += '<button onclick="addDepartmentForm()">➕ Add Department</button> ';
  html += '<button onclick="viewDepartments()">👁 View Departments</button> ';
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function addDepartmentForm() {
  var html = '<div class="card">';
  html += '<h2>➕ Add Department</h2><br>';
  html += '<label><b>Institution / School</b></label><br>';
  html += '<select id="deptInstitution"></select><br><br>';
  html += '<label><b>Department Name</b></label><br>';
  html += '<input type="text" id="deptName" placeholder="e.g. Computer Science"><br><br>';
  html += '<button onclick="saveDepartment()">💾 Save Department</button> ';
  html += '<button onclick="departmentManager()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
  fillScopedDeptInstitutionSelect("deptInstitution", "");
}

function saveDepartment() {
  var institution = document.getElementById("deptInstitution").value.trim();
  var name = document.getElementById("deptName").value.trim();
  if (!institution || !name) {
    alert("⚠ Please select an Institution and enter Department Name.");
    return;
  }
  
  var all = JSON.parse(localStorage.getItem("departmentBank")) || [];
  var dup = all.find(function(d) {
    return deptSameSchool(d.institution || d.school, institution) &&
      deptSameSchool(d.name || d.departmentName, name);
  });
  if (dup) {
    alert("⚠ This department already exists for " + institution + ".");
    return;
  }
  
  all.push({
    id: Date.now(),
    institution: institution,
    school: institution,
    name: name,
    status: "Active"
  });
  localStorage.setItem("departmentBank", JSON.stringify(all));
  alert("✅ Department saved for " + institution + "!");
  departmentManager();
}

function viewDepartments() {
  var all = JSON.parse(localStorage.getItem("departmentBank")) || [];
  var scoped = getScopedDepartments();
  var html = '<div class="card"><h2>🏢 School Departments</h2><br>';
  
  if (scoped.length === 0) {
    html += '<p>No departments added for your school yet.</p>';
  } else {
    for (var i = 0; i < scoped.length; i++) {
      var d = scoped[i];
      var realIndex = all.indexOf(d);
      html += '<div style="border:1px solid #ddd;padding:12px;margin-bottom:12px;border-radius:8px;">';
      html += '<h3>' + (d.name || d.departmentName) + '</h3>';
      html += '<p><b>Institution:</b> ' + (d.institution || d.school) + '</p>';
      html += '<button onclick="deleteDepartment(' + realIndex + ')" style="background:red;color:white;">🗑 Delete</button>';
      html += '</div>';
    }
  }
  
  html += '<button onclick="departmentManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function deleteDepartment(index) {
  if (!confirm("Delete this department?")) return;
  var all = JSON.parse(localStorage.getItem("departmentBank")) || [];
  all.splice(index, 1);
  localStorage.setItem("departmentBank", JSON.stringify(all));
  viewDepartments();
}