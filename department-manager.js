function departmentManager() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🏢 Department Manager</h2>';
  
  html += '<p>Manage all departments.</p><br>';
  
  html += '<button onclick="addDepartment()">➕ Add Department</button> ';
  
  html += '<button onclick="viewDepartments()">📖 View Departments</button> ';
  
  html += '<button onclick="editDepartments()">✏ Edit Departments</button> ';
  
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function addDepartment() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Add Department</h2>';
  
  html += '<label><b>🏛 Institution</b></label><br><br>';
  
  html += '<select id="deptInstitution"></select><br><br>';
  
  html += '<label><b>🏢 Department Name</b></label><br><br>';
  
  html += '<input id="deptName" placeholder="Enter Department Name"><br><br>';
  
  html += '<button onclick="saveDepartment()">💾 Save Department</button> ';
  
  html += '<button onclick="departmentManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
  loadDepartmentInstitutionDropdown();
  
}

function loadDepartmentInstitutionDropdown() {
  
  var select = document.getElementById("deptInstitution");
  
  if (!select) {
    return;
  }
  
  var institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  select.innerHTML = '<option value="">Select Institution</option>';
  
  for (var i = 0; i < institutions.length; i++) {
    
    select.innerHTML +=
      '<option value="' + institutions[i].name + '">' +
      institutions[i].name +
      '</option>';
    
  }
  
}

function saveDepartment() {
  
  var institution =
    document.getElementById("deptInstitution").value;
  
  var department =
    document.getElementById("deptName").value.trim();
  
  if (institution === "" || department === "") {
    
    alert("Please complete all fields.");
    
    return;
    
  }
  
  var departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  // Prevent duplicate department in the same institution
  for (var i = 0; i < departments.length; i++) {
    
    if (
      departments[i].institution === institution &&
      departments[i].name.toLowerCase() === department.toLowerCase()
    ) {
      
      alert("This department already exists in the selected institution.");
      
      return;
      
    }
    
  }
  
  departments.push({
    
    id: Date.now(),
    
    institution: institution,
    
    name: department,
    
    status: "Active"
    
  });
  
  localStorage.setItem(
    "departmentBank",
    JSON.stringify(departments)
  );
  
  alert("✅ Department added successfully!");
  
  departmentManager();
  
}

function viewDepartments() {
  
  var departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🏢 All Departments</h2>';
  
  if (departments.length === 0) {
    
    html += '<p>No departments have been added yet.</p>';
    
  } else {
    
    for (var i = 0; i < departments.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      
      html += '<h3>' + departments[i].name + '</h3>';
      
      html += '<p><b>Institution:</b> ' + departments[i].institution + '</p>';
      
      html += '<p><b>Status:</b> ' + departments[i].status + '</p>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<br>';
  
  html += '<button onclick="departmentManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editDepartments() {
  
  var departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Departments</h2>';
  
  if (departments.length === 0) {
    
    html += '<p>No departments available.</p>';
    
  } else {
    
    for (var i = 0; i < departments.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      
      html += '<h3>' + departments[i].name + '</h3>';
      
      html += '<p><b>Institution:</b> ' + departments[i].institution + '</p>';
      
      html += '<button onclick="editDepartmentForm(' + i + ')">✏ Edit</button> ';

html += '<button onclick="deleteDepartment(' + i + ')">🗑 Delete</button> ';

html += '<button onclick="programmeBank(' + i + ')">📚 Programme Bank</button>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<br>';
  
  html += '<button onclick="departmentManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editDepartmentForm(index) {
  
  var departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  var institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Department</h2>';
  
  html += '<label><b>🏛 Institution</b></label><br><br>';
  
  html += '<select id="editDeptInstitution">';
  
  for (var i = 0; i < institutions.length; i++) {
    
    html += '<option value="' + institutions[i].name + '"';
    
    if (institutions[i].name === departments[index].institution) {
      
      html += ' selected';
      
    }
    
    html += '>';
    
    html += institutions[i].name;
    
    html += '</option>';
    
  }
  
  html += '</select><br><br>';
  
  html += '<label><b>🏢 Department Name</b></label><br><br>';
  
  html += '<input id="editDeptName" value="' + departments[index].name + '"><br><br>';
  
  html += '<button onclick="updateDepartment(' + index + ')">💾 Save Changes</button> ';
  
  html += '<button onclick="editDepartments()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function updateDepartment(index) {
  
  var departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  var institution =
    document.getElementById("editDeptInstitution").value;
  
  var department =
    document.getElementById("editDeptName").value.trim();
  
  if (institution === "" || department === "") {
    
    alert("Please complete all fields.");
    
    return;
    
  }
  
  // Prevent duplicate department in the same institution
  for (var i = 0; i < departments.length; i++) {
    
    if (
      i !== index &&
      departments[i].institution === institution &&
      departments[i].name.toLowerCase() === department.toLowerCase()
    ) {
      
      alert("This department already exists in the selected institution.");
      
      return;
      
    }
    
  }
  
  departments[index].institution = institution;
  departments[index].name = department;
  
  localStorage.setItem(
    "departmentBank",
    JSON.stringify(departments)
  );
  
  alert("✅ Department updated successfully!");
  
  editDepartments();
  
}

function deleteDepartment(index) {
  
  var departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  if (!confirm("⚠ Are you sure you want to delete this department?")) {
    return;
  }
  
  departments.splice(index, 1);
  
  localStorage.setItem(
    "departmentBank",
    JSON.stringify(departments)
  );
  
  alert("✅ Department deleted successfully!");
  
  editDepartments();
  
}

/* =========================================
   PROGRAMME BANK
========================================= */

function programmeBank(index) {
  
  let departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  let department = departments[index];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📚 Programme Bank</h2>';
  
  html += '<h3>' + department.name + '</h3>';
  
  html += '<p><b>Institution:</b> ' +
    department.institution +
    '</p><br>';
  
  html += '<input id="programmeName" placeholder="Enter Programme Name"><br><br>';
  
  html += '<button onclick="saveProgramme(' + index + ')">💾 Save Programme</button> ';
  
  html += '<button onclick="editDepartments()">⬅ Back</button>';
  
  html += '<hr><br>';
  
  if (!department.programmes) {
    
    department.programmes = [];
    
  }
  
  for (let i = 0; i < department.programmes.length; i++) {
    
    html += '<p>📖 ' + department.programmes[i] + '</p>';
    
  }
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   SAVE PROGRAMME
========================================= */

function saveProgramme(index) {
  
  let departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  let programme =
    document.getElementById("programmeName").value.trim();
  
  if (programme === "") {
    
    alert("Please enter Programme Name.");
    
    return;
    
  }
  
  if (!departments[index].programmes) {
    
    departments[index].programmes = [];
    
  }
  
  // Prevent duplicate programme
  for (let i = 0; i < departments[index].programmes.length; i++) {
    
    if (departments[index].programmes[i].toLowerCase() === programme.toLowerCase()) {
      
      alert("This programme already exists.");
      
      return;
      
    }
    
  }
  
  departments[index].programmes.push(programme);
  
  localStorage.setItem(
    "departmentBank",
    JSON.stringify(departments)
  );
  
  alert("✅ Programme Added Successfully.");
  
  programmeBank(index);
  
}