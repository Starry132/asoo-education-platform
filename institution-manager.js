function institutionManager() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🏛 Institution Manager</h2>';
  
  html += '<p>Manage all institutions using the ASOO Education Platform.</p>';
  
  html += '<br>';
  
  html += '<div class="library-bank-buttons">';
  
  html += '<button onclick="addInstitution()">➕ Add Institution</button>';
  
  html += '<button onclick="viewInstitutions()">📖 View Institutions</button>';
  
  html += '<button onclick="editInstitutions()">✏ Edit Institution</button>';
  
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  
  html += '</div>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function addInstitution() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Add Institution</h2>';
  
  html += '<input id="instName" placeholder="Institution Name"><br><br>';
  
  html += '<input id="instCode" placeholder="Institution Code (e.g. BSU)"><br><br>';
  
  html += '<input id="instAddress" placeholder="Institution Address"><br><br>';
  
  html += '<input id="instPhone" placeholder="Institution Phone"><br><br>';
  
  html += '<input id="instEmail" placeholder="Institution Email"><br><br>';
  
  html += '<button onclick="saveInstitution()">💾 Save Institution</button> ';
  
  html += '<button onclick="institutionManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function saveInstitution() {
  
  var name = document.getElementById("instName").value.trim();
  var code = document.getElementById("instCode").value.trim().toUpperCase();
  var address = document.getElementById("instAddress").value.trim();
  var phone = document.getElementById("instPhone").value.trim();
  var email = document.getElementById("instEmail").value.trim();
  
  if (
    name === "" ||
    code === "" ||
    address === "" ||
    phone === "" ||
    email === ""
  ) {
    
    alert("Please complete all fields.");
    
    return;
    
  }
  
  var institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  // Prevent duplicate Institution Code
  for (var i = 0; i < institutions.length; i++) {
    
    if (institutions[i].code === code) {
      
      alert("Institution Code already exists.");
      
      return;
      
    }
    
  }
  
  let schoolId =
  "SCH" + String(institutions.length + 1).padStart(6, "0");

institutions.push({
  
  schoolId: schoolId,
  
  id: Date.now(),
  
  schoolName: name,
  
  code: code,
  
  address: address,
  
  phone: phone,
  
  email: email,
  
  status: "Active"
  
});
  
  localStorage.setItem(
    "institutionBank",
    JSON.stringify(institutions)
  );
  
  alert("✅ Institution added successfully!");
  
  institutionManager();
  
}

function viewInstitutions() {
  
  var institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🏛 All Institutions</h2>';
  
  if (institutions.length === 0) {
    
    html += '<p>No institutions have been added yet.</p>';
    
  } else {
    
    for (var i = 0; i < institutions.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      
      html += '<h3>' + institutions[i].schoolName + '</h3>';

html += '<p><b>School ID:</b> ' +
  institutions[i].schoolId +
  '</p>';
      
      html += '<p><b>Code:</b> ' + institutions[i].code + '</p>';
      
      html += '<p><b>Address:</b> ' + institutions[i].address + '</p>';
      
      html += '<p><b>Phone:</b> ' + institutions[i].phone + '</p>';
      
      html += '<p><b>Email:</b> ' + institutions[i].email + '</p>';
      
      html += '<p><b>Status:</b> ' + institutions[i].status + '</p>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<br>';
  
  html += '<button onclick="institutionManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editInstitutions() {
  
  var institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Institutions</h2>';
  
  if (institutions.length === 0) {
    
    html += '<p>No institutions available.</p>';
    
  } else {
    
    for (var i = 0; i < institutions.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      
      html += '<h3>' + institutions[i].schoolName + '</h3>';

html += '<p><b>School ID:</b> ' +
  institutions[i].schoolId +
  '</p>';
      
      html += '<p><b>Code:</b> ' + institutions[i].code + '</p>';
      
      html += '<br>';
      
      html += '<button onclick="editInstitutionForm(' + i + ')">✏ Edit</button>';
      
      html += ' ';
      
      html += '<button onclick="deleteInstitution(' + i + ')">🗑 Delete</button>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<br>';
  
  html += '<button onclick="institutionManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editInstitutionForm(index) {
  
  var institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Institution</h2>';
  
  html += '<input id="editInstName" value="' + institutions[index].schoolname + '" placeholder="Institution Name"><br><br>';
  
  html += '<input id="editInstCode" value="' + institutions[index].code + '" placeholder="Institution Code"><br><br>';
  
  html += '<input id="editInstAddress" value="' + institutions[index].address + '" placeholder="Institution Address"><br><br>';
  
  html += '<input id="editInstPhone" value="' + institutions[index].phone + '" placeholder="Institution Phone"><br><br>';
  
  html += '<input id="editInstEmail" value="' + institutions[index].email + '" placeholder="Institution Email"><br><br>';
  
  html += '<button onclick="updateInstitution(' + index + ')">💾 Save Changes</button> ';
  
  html += '<button onclick="editInstitutions()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function updateInstitution(index) {
  
  var institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  var name = document.getElementById("editInstName").value.trim();
  var code = document.getElementById("editInstCode").value.trim().toUpperCase();
  var address = document.getElementById("editInstAddress").value.trim();
  var phone = document.getElementById("editInstPhone").value.trim();
  var email = document.getElementById("editInstEmail").value.trim();
  
  if (
    name === "" ||
    code === "" ||
    address === "" ||
    phone === "" ||
    email === ""
  ) {
    
    alert("Please complete all fields.");
    
    return;
    
  }
  
  // Prevent duplicate Institution Code
  for (var i = 0; i < institutions.length; i++) {
    
    if (
      i !== index &&
      institutions[i].code === code
    ) {
      
      alert("Institution Code already exists.");
      
      return;
      
    }
    
  }
  
  institutions[index].schoolname = name;
  institutions[index].code = code;
  institutions[index].address = address;
  institutions[index].phone = phone;
  institutions[index].email = email;
  
  localStorage.setItem(
    "institutionBank",
    JSON.stringify(institutions)
  );
  
  alert("✅ Institution updated successfully!");
  
  editInstitutions();
  
}

function deleteInstitution(index) {
  
  var answer = confirm("⚠ Are you sure you want to delete this institution?");
  
  if (answer === false) {
    return;
  }
  
  var institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  institutions.splice(index, 1);
  
  localStorage.setItem(
    "institutionBank",
    JSON.stringify(institutions)
  );
  
  alert("✅ Institution deleted successfully!");
  
  editInstitutions();
  
}
