/* =========================================
   ASOO EDUCATION PLATFORM
   STAFF MANAGER v2.0
========================================= */

/* =========================================
   STAFF DATABASE
========================================= */

function getStaffBank() {
  
  return JSON.parse(
    localStorage.getItem("staffBank")
  ) || [];
  
}

function staffSaveBank(bank) {
  
  localStorage.setItem(
    "staffBank",
    JSON.stringify(bank)
  );
  
}

function imageToBase64(file, callback) {
  
  let reader = new FileReader();
  
  reader.onload = function(e) {
    
    callback(e.target.result);
    
  };
  
  reader.readAsDataURL(file);
  
}

function saveStaffWithImages(staff) {
  
  let staffBank = getStaffBank();
  
  staffBank.push(staff);
  
  staffSaveBank(staffBank);
  
  alert("✅ Staff Registered Successfully!\n\nStaff ID: " + staff.staffId);
  
  staffManager();
  
}

/* =========================================
   STAFF DASHBOARD
========================================= */

function staffManager() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>👨‍💼 Staff Manager</h2>';
  
  html += '<p>Manage staff records, documents and permissions.</p><br>';
  
  html += '<button onclick="registerStaff()">➕ Register Staff</button><br><br>';
  
  html += '<button onclick="viewStaff()">👥 View Staff</button><br><br>';
  
  html += '<button onclick="staffIdCards()">🪪 Staff ID Card</button><br><br>';
  
  html += '<button onclick="staffDocuments()">📂 Staff Documents</button><br><br>';
  
  html += '<button onclick="staffPermissions()">🔐 Staff Permissions</button><br><br>';
  
  html += '<button onclick="staffStatistics()">📊 Staff Statistics</button><br><br>';
  
  html+='<button onclick="exportStaff()">💾 Backup Staff</button> ';
  
  html+='<button onclick="importStaff()">📂 Restore Staff</button> ';
  
  html += '<button onclick="staffLogin()">🔓 Staff Login</button><br><br>';
  
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function registerStaff() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>👨‍💼 Register Staff</h2>';
  
  html += '<label><b>School</b></label><br><br>';
  
  html += '<select id="staffSchool"></select><br><br>';
  
  html += '<label><b>Office</b></label><br><br>';
  
  html += '<select id="staffOffice"></select><br><br>';
  
  html += '<label><b>Full Name</b></label><br><br>';
  
  html += '<input id="staffName"><br><br>';
  
  html += '<label><b>Email</b></label><br><br>';
  
  html += '<input id="staffEmail"><br><br>';
  
  html += '<label><b>Phone Number</b></label><br><br>';
  
  html += '<input id="staffPhone"><br><br>';
  
  html += '<label><b>Gender</b></label><br><br>';
  
  html += '<select id="staffGender">';
  
  html += '<option value="">Select Gender</option>';
  
  html += '<option>Male</option>';
  
  html += '<option>Female</option>';
  
  html += '</select><br><br>';
  
  html += '<label><b>Date Of Birth</b></label><br><br>';
  
  html += '<input type="date" id="staffDOB"><br><br>';
  
  html += '<label><b>Blood Group</b></label><br><br>';
  
  html += '<select id="staffBlood">';
  
  html += '<option value="">Select Blood Group</option>';
  
  html += '<option>A+</option>';
  
  html += '<option>A-</option>';
  
  html += '<option>B+</option>';
  
  html += '<option>B-</option>';
  
  html += '<option>AB+</option>';
  
  html += '<option>AB-</option>';
  
  html += '<option>O+</option>';
  
  html += '<option>O-</option>';
  
  html += '</select><br><br>';
  
  html += '<label><b>Residential Address</b></label><br><br>';
  
  html += '<textarea id="staffAddress"></textarea><br><br>';
  
  html += '<label><b>Date Employed</b></label><br><br>';
  
  html += '<input type="date" id="staffEmploymentDate"><br><br>';
  
  html += '<label><b>National ID (Optional)</b></label><br><br>';
  
  html += '<input id="staffNationalId"><br><br>';
  
  html += '<label><b>Employment Status</b></label><br><br>';
  
  html += '<label><b>📷 Passport Photograph</b></label><br><br>';

html += '<input type="file" id="staffPassport" accept="image/*"><br><br>';
  
  html += '<label><b>✍ Staff Signature</b></label><br><br>';

html += '<input type="file" id="staffSignature" accept="image/*"><br><br>';
  
  html += '<select id="staffStatus">';
  
  html += '<option>Active</option>';
  
  html += '<option>Suspended</option>';
  
  html += '<option>Retired</option>';
  
  html += '</select><br><br>';
  
  html += '<label><b>Username</b></label><br><br>';
  
  html += '<input id="staffUsername"><br><br>';
  
  html += '<label><b>Password</b></label><br><br>';
  
  html += '<input type="password" id="staffPassword"><br><br>';
  
  html += '<button onclick="saveStaffMember()">💾 Register Staff</button> ';
  
  html += '<button onclick="staffManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
  loadStaffInstitutionDropdown();

document.getElementById("staffSchool").addEventListener(
  "change",
  function() {
    
    loadStaffOfficeDropdown();
    
  }
);
  
}

function saveStaffMember() {
  try {
    let staffBank = getStaffBank();

    let school = document.getElementById("staffSchool").value;
    let office = document.getElementById("staffOffice").value;
    let fullName = document.getElementById("staffName").value.trim();
    let email = document.getElementById("staffEmail").value.trim();
    let phone = document.getElementById("staffPhone").value.trim();
    let gender = document.getElementById("staffGender").value;
    let dob = document.getElementById("staffDOB").value;
    let bloodGroup = document.getElementById("staffBlood").value;
    let address = document.getElementById("staffAddress").value.trim();
    let employmentDate = document.getElementById("staffEmploymentDate").value;
    let nationalId = document.getElementById("staffNationalId").value.trim();
    let employmentStatus = document.getElementById("staffStatus").value;
    let username = document.getElementById("staffUsername").value.trim();
    let password = document.getElementById("staffPassword").value;

    if (!school || !office || !fullName || !username || !password) {
      alert("⚠ Missing required field:\nSchool: " + (school || "EMPTY") + "\nOffice: " + (office || "EMPTY") + "\nName: " + (fullName || "EMPTY") + "\nUsername: " + (username || "EMPTY") + "\nPassword: " + (password ? "OK" : "EMPTY"));
      return;
    }

    for (let i = 0; i < staffBank.length; i++) {
      if ((staffBank[i].username || "").toLowerCase() === username.toLowerCase()) {
        alert("❌ Username already exists.");
        return;
      }
      if (email && (staffBank[i].email || "").toLowerCase() === email.toLowerCase()) {
        alert("❌ Email already exists.");
        return;
      }
    }

    let staffId = "STF" + String(staffBank.length + 1).padStart(6, "0");

    let staff = {
      staffId: staffId,
      school: school,
      office: office,
      fullName: fullName,
      email: email,
      phone: phone,
      gender: gender,
      dob: dob,
      bloodGroup: bloodGroup,
      address: address,
      employmentDate: employmentDate,
      nationalId: nationalId,
      employmentStatus: employmentStatus,
      passport: null,
      signature: null,
      username: username,
      password: password,
      createdAt: new Date().toLocaleString()
    };

    staffBank.push(staff);
    staffSaveBank(staffBank);
    alert("✅ Staff Registered Successfully!\n\nStaff ID: " + staff.staffId);
    staffManager();

  } catch (err) {
    alert("❌ Error: " + err.message);
  }
}



function loadStaffInstitutionDropdown() {
  
  let school = document.getElementById("staffSchool");
  
  if (!school) return;
  
  let institutions = getSchools();
  
  school.innerHTML =
    '<option value="">Select School</option>';
  
  for (let i = 0; i < institutions.length; i++) {
    
    let schoolName =
      institutions[i].schoolName || institutions[i].name;
    
    school.innerHTML +=
      '<option value="' + schoolName + '">' +
      schoolName +
      '</option>';
    
  }
  
}

function loadStaffOfficeDropdown() {
  
  let school =
    document.getElementById("staffSchool").value;
  
  let office =
    document.getElementById("staffOffice");
  
  if (!office) return;
  
  office.innerHTML =
    '<option value="">Select Office</option>';
  
  let offices =
    JSON.parse(localStorage.getItem("officeBank")) || [];
  
  for (let i = 0; i < offices.length; i++) {
    
    if (offices[i].schoolName === school) {
      
      office.innerHTML +=
        '<option value="' +
        offices[i].officeName +
        '">' +
        offices[i].officeName +
        '</option>';
      
    }
    
  }
  
}

function viewStaff() {
  
  let staffBank = getStaffBank();
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>👥 Registered Staff</h2><br>';
  
  if (staffBank.length === 0) {
   
   html+='<input type="text" id="staffSearch" placeholder="🔍 Search Staff..." onkeyup="filterStaff()"><br><br>';
    
    html += '<p>No Staff Registered.</p>';
    
  } else {
    
    for (let i = 0; i < staffBank.length; i++) {
      
      html+='<div class="staff-card" style="border:1px solid #ddd;padding:15px;border-radius:12px;margin-bottom:20px;">';
      
      html += '<h3>' + staffBank[i].fullName + '</h3>';
      
      html += '<p><b>Staff ID:</b> ' + staffBank[i].staffId + '</p>';
      
      html += '<p><b>School:</b> ' + staffBank[i].school + '</p>';
      
      html += '<p><b>Office:</b> ' + staffBank[i].office + '</p>';
      
      html += '<p><b>Email:</b> ' + staffBank[i].email + '</p>';
      
      html += '<p><b>Phone:</b> ' + staffBank[i].phone + '</p>';
      
      html += '<p><b>Status:</b> ' + staffBank[i].employmentStatus + '</p>';
      
      html += '<button onclick="editStaff(' + i + ')">✏ Edit</button> ';
      
      html += '<button onclick="deleteStaff(' + i + ')">🗑 Delete</button>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<button onclick="staffManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editStaff(index) {
  
  let staffBank = getStaffBank();
  
  let s = staffBank[index];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Staff</h2>';
  
  html += '<label><b>Full Name</b></label><br><br>';
  
  html += '<input id="editStaffName" value="' + s.fullName + '"><br><br>';
  
  html += '<label><b>Email</b></label><br><br>';
  
  html += '<input id="editStaffEmail" value="' + s.email + '"><br><br>';
  
  html += '<label><b>Phone</b></label><br><br>';
  
  html += '<input id="editStaffPhone" value="' + s.phone + '"><br><br>';
  
  html += '<label><b>Employment Status</b></label><br><br>';
  
  html += '<select id="editStaffStatus">';
  
  html += '<option ' + (s.employmentStatus === "Active" ? "selected" : "") + '>Active</option>';
  
  html += '<option ' + (s.employmentStatus === "Suspended" ? "selected" : "") + '>Suspended</option>';
  
  html += '<option ' + (s.employmentStatus === "Retired" ? "selected" : "") + '>Retired</option>';
  
  html += '</select><br><br>';
  
  html += '<button onclick="updateStaff(' + index + ')">💾 Save Changes</button> ';
  
  html += '<button onclick="viewStaff()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function updateStaff(index) {
  
  let staffBank = getStaffBank();
  
  staffBank[index].fullName =
    document.getElementById("editStaffName").value.trim();
  
  staffBank[index].email =
    document.getElementById("editStaffEmail").value.trim();
  
  staffBank[index].phone =
    document.getElementById("editStaffPhone").value.trim();
  
  staffBank[index].employmentStatus =
    document.getElementById("editStaffStatus").value;
  
  saveStaffBank(staffBank);
  
  alert("✅ Staff Updated Successfully.");
  
  viewStaff();
  
}

function deleteStaff(index) {
  
  if (confirm("Delete this staff member?")) {
    
    let staffBank = getStaffBank();
    
    staffBank.splice(index, 1);
    
    saveStaffBank(staffBank);
    
    alert("Staff Deleted Successfully.");
    
    viewStaff();
    
  }
  
}

function staffIdCards() {
  
  let staffBank = getStaffBank();
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🪪 Staff ID Cards</h2><br>';
  
  if (staffBank.length === 0) {
    
    html += "<p>No Staff Registered.</p>";
    
  } else {
    
    for (let i = 0; i < staffBank.length; i++) {
      
      html += '<div style="border:1px solid #ccc;padding:15px;border-radius:12px;margin-bottom:20px;">';
      
      html += "<h3>" + staffBank[i].fullName + "</h3>";
      
      html += "<p><b>Staff ID:</b> " + staffBank[i].staffId + "</p>";
      
      html += "<p><b>School:</b> " + staffBank[i].school + "</p>";
      
      html += "<p><b>Office:</b> " + staffBank[i].office + "</p>";
      
      html += '<button onclick="generateStaffID(' + i + ')">🪪 Generate ID Card</button>';
      
      html += "</div>";
      
    }
    
  }
  
  html += '<button onclick="staffManager()">⬅ Back</button>';
  
  html += "</div>";
  
  document.getElementById("app").innerHTML = html;
  
}

function generateStaffID(index) {
  
  let staffBank = getStaffBank();
  
  let s = staffBank[index];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<div style="border:3px solid #003366;border-radius:15px;padding:20px;">';
  
  html += '<h2 style="text-align:center;">🏫 ' + s.school + '</h2>';

html += '<h4 style="text-align:center;">STAFF ID CARD</h4>';
  
  html += '<hr>';
  
  html += '<p><b>Staff Name:</b> ' + s.fullName + '</p>';
  
  html += '<p><b>Staff ID:</b> ' + s.staffId + '</p>';
  
  html += '<p><b>School:</b> ' + s.school + '</p>';
  
  html += '<p><b>Office:</b> ' + s.office + '</p>';
  
  html += '<p><b>Email:</b> ' + s.email + '</p>';
  
  html += '<p><b>Phone:</b> ' + s.phone + '</p>';
  
  html += '<br>';
  
  html += '<div style="border:1px dashed #999;padding:10px;text-align:center;">';
  
  html += '<div style="border:1px dashed #999;padding:10px;text-align:center;height:120px;">';

if (s.passport === "") {
  
  html += "📷 Passport Not Uploaded";
  
} else {
  
  html += '<img src="' + s.passport + '" style="width:100px;height:100px;border-radius:8px;">';
  
}

html += '</div>';
  
  html += '</div>';
  
  html += '<br>';
  
  html += '<div style="border:1px dashed #999;padding:10px;text-align:center;">';
  
  html += '<div style="border:1px dashed #999;padding:10px;text-align:center;height:70px;">';

if (s.signature === "") {
  
  html += "✍ Signature Not Uploaded";
  
} else {
  
  html += '<img src="' + s.signature + '" style="height:50px;">';
  
}

html += '</div>';

  html += '</div>';
  
  html += '<br>';
  
  html += '<div style="border:1px dashed #999;padding:10px;text-align:center;">';
  
  html += '🔳 QR / Barcode Placeholder';
  
  html += '</div>';
  
  html += '</div><br>';
  
  html += '<button onclick="window.print()">🖨 Print ID Card</button> ';
  
  html += '<button onclick="staffIdCards()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function staffDocuments() {
  
  let staffBank = getStaffBank();
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📂 Staff Documents</h2><br>';
  
  if (staffBank.length === 0) {
    
    html += "<p>No Staff Registered.</p>";
    
  } else {
    
    for (let i = 0; i < staffBank.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;border-radius:10px;margin-bottom:20px;">';
      
      html += "<h3>" + staffBank[i].fullName + "</h3>";
      
      html += "<p><b>Staff ID:</b> " + staffBank[i].staffId + "</p>";
      
      html += '<button onclick="manageStaffDocuments(' + i + ')">📂 Manage Documents</button>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<button onclick="staffManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function manageStaffDocuments(index) {
  
  let staffBank = getStaffBank();
  
  let s = staffBank[index];
  
  if (!s.documents) {
    
    s.documents = [];
    
  }
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📂 ' + s.fullName + '</h2>';
  
  html += '<label><b>Document Title</b></label><br><br>';
  
  html += '<input id="docTitle"><br><br>';
  
  html += '<label><b>Document Type</b></label><br><br>';
  
  html += '<select id="docType">';
  
  html += '<option>Appointment Letter</option>';
  
  html += '<option>Certificate</option>';
  
  html += '<option>Promotion Letter</option>';
  
  html += '<option>CV</option>';
  
  html += '<option>Professional Licence</option>';
  
  html += '<option>Other</option>';
  
  html += '</select><br><br>';
  
  html += '<button onclick="saveDocument(' + index + ')">💾 Save Document</button><br><br>';
  
  html += "<h3>Saved Documents</h3>";
  
  if (s.documents.length === 0) {
    
    html += "<p>No Documents Yet.</p>";
    
  } else {
    
    for (let i = 0; i < s.documents.length; i++) {
      
      html += "<p>📄 " + s.documents[i].title + " (" + s.documents[i].type + ")</p>";
      
    }
    
  }
  
  html += '<br>';
  
  html += '<button onclick="staffDocuments()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function saveDocument(index){

    let staffBank=getStaffBank();

    if(!staffBank[index].documents){

        staffBank[index].documents=[];

    }

    staffBank[index].documents.push({

        title:
        document.getElementById("docTitle").value,

        type:
        document.getElementById("docType").value,

        uploaded:
        new Date().toLocaleString()

    });

    saveStaffBank(staffBank);

    alert("✅ Document Saved.");

    manageStaffDocuments(index);

}

function staffPermissions() {
  
  let staffBank = getStaffBank();
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🔐 Staff Permissions</h2><br>';
  
  if (staffBank.length === 0) {
    
    html += "<p>No Staff Registered.</p>";
    
  } else {
    
    for (let i = 0; i < staffBank.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;border-radius:12px;margin-bottom:20px;">';
      
      html += "<h3>" + staffBank[i].fullName + "</h3>";
      
      html += "<p><b>Office:</b> " + staffBank[i].office + "</p>";
      
      html += '<button onclick="managePermission(' + i + ')">⚙ Manage Permission</button>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<button onclick="staffManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function managePermission(index) {
  
  let staffBank = getStaffBank();
  
  let s = staffBank[index];
  
  if (!s.permissions) {
    
    s.permissions = {
      
      result: false,
      
      library: false,
      
      finance: false,
      
      examination: false,
      
      student: false,
      
      staff: false
      
    };
    
  }
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🔐 ' + s.fullName + '</h2>';
  
  html += '<label><input type="checkbox" id="permResult"> Result Management</label><br><br>';
  
  html += '<label><input type="checkbox" id="permLibrary"> Library</label><br><br>';
  
  html += '<label><input type="checkbox" id="permFinance"> Finance</label><br><br>';
  
  html += '<label><input type="checkbox" id="permExam"> Examination</label><br><br>';
  
  html += '<label><input type="checkbox" id="permStudent"> Student Records</label><br><br>';
  
  html += '<label><input type="checkbox" id="permStaff"> Staff Management</label><br><br>';
  
  html += '<button onclick="savePermission(' + index + ')">💾 Save Permission</button> ';
  
  html += '<button onclick="staffPermissions()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function savePermission(index) {
  
  let staffBank = getStaffBank();
  
  staffBank[index].permissions = {
    
    result: document.getElementById("permResult").checked,
    
    library: document.getElementById("permLibrary").checked,
    
    finance: document.getElementById("permFinance").checked,
    
    examination: document.getElementById("permExam").checked,
    
    student: document.getElementById("permStudent").checked,
    
    staff: document.getElementById("permStaff").checked
    
  };
  
  saveStaffBank(staffBank);
  
  alert("✅ Permission Saved.");
  
  staffPermissions();
  
}

function staffStatistics() {
  
  let staffBank = getStaffBank();
  
  let total = staffBank.length;
  
  let active = 0;
  let suspended = 0;
  let retired = 0;
  
  for (let i = 0; i < staffBank.length; i++) {
    
    if (staffBank[i].employmentStatus === "Active") {
      
      active++;
      
    } else if (staffBank[i].employmentStatus === "Suspended") {
      
      suspended++;
      
    } else if (staffBank[i].employmentStatus === "Retired") {
      
      retired++;
      
    }
    
  }
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📊 Staff Statistics</h2><br>';
  
  html += '<div class="stat-box"><h3>Total Staff</h3><h1>' + total + '</h1></div><br>';
  
  html += '<div class="stat-box"><h3>Active Staff</h3><h1>' + active + '</h1></div><br>';
  
  html += '<div class="stat-box"><h3>Suspended Staff</h3><h1>' + suspended + '</h1></div><br>';
  
  html += '<div class="stat-box"><h3>Retired Staff</h3><h1>' + retired + '</h1></div><br>';
  
  html += '<button onclick="staffManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function filterStaff() {
  
  let input = document.getElementById("staffSearch");
  
  let filter = input.value.toUpperCase();
  
  let cards = document.querySelectorAll(".staff-card");
  
  for (let i = 0; i < cards.length; i++) {
    
    let txt = cards[i].innerText;
    
    if (txt.toUpperCase().indexOf(filter) > -1) {
      
      cards[i].style.display = "block";
      
    } else {
      
      cards[i].style.display = "none";
      
    }
    
  }
  
}

function exportStaff() {
  
  let staff = getStaffBank();
  
  let data = JSON.stringify(staff, null, 2);
  
  let blob = new Blob([data], { type: "application/json" });
  
  let url = URL.createObjectURL(blob);
  
  let a = document.createElement("a");
  
  a.href = url;
  
  a.download = "staff-backup.json";
  
  a.click();
  
}

function importStaff() {
  
  alert("Restore Staff Backup Coming In Version 2.0");
  
}

/* =========================================
   STAFF LOGIN
========================================= */

function staffLogin() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>👨‍💼 Staff Login</h2><br>';
  
  html += '<label><b>Username</b></label><br><br>';
  
  html += '<input id="loginUsername"><br><br>';
  
  html += '<label><b>Password</b></label><br><br>';
  
  html += '<input type="password" id="loginPassword"><br><br>';
  
  html += '<button onclick="verifyStaffLogin()">🔓 Login</button> ';
  
  html += '<button onclick="staffManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   VERIFY STAFF LOGIN
========================================= */

function verifyStaffLogin() {
  
  let username =
    document.getElementById("loginUsername").value.trim();
  
  let password =
    document.getElementById("loginPassword").value;
  
  let staffBank = getStaffBank();
  
  let found = null;
  
  for (let i = 0; i < staffBank.length; i++) {
    
    if (
      staffBank[i].username === username &&
      staffBank[i].password === password
    ) {
      
      found = staffBank[i];
      
      break;
      
    }
    
  }
  
  if (found == null) {
    
    alert("❌ Invalid Username or Password.");
    
    return;
    
  }
  
  localStorage.setItem(
    "loggedInStaff",
    JSON.stringify(found)
  );
  
  alert("✅ Login Successful.");

if (found.office === "Registrar") {
  
  window.location.href = "registrar-dashboard.html";
  
}
else if (found.office === "Library") {
  
  window.location.href = "library-dashboard.html";
  
}
else if (found.office === "Finance") {
  
  window.location.href = "finance-dashboard.html";
  
}
else if (found.office === "Examination") {
  
  window.location.href = "examination-dashboard.html";
  
}
else {
  
  window.location.href = "staff-dashboard.html";
  
}
  
}

/* =========================================
   CURRENT STAFF
========================================= */

function getLoggedInStaff() {
  
  return JSON.parse(
    localStorage.getItem("loggedInStaff")
  );
  
}

function logoutStaff() {
  
  localStorage.removeItem("loggedInStaff");
  
  alert("✅ Logged Out Successfully.");
  
  window.location.href = "login.html";
  
}



function openMyOffice() {
  
  let staff = getLoggedInStaff();
  
  if (!staff) {
    
    alert("⚠ Please login first.");
    
    window.location.href = "staff-login.html";
    
    return;
    
  }
  
  window.location.href = "office-dashboard.html";
  
}

/* =========================================
   STAFF PROFILE
========================================= */

function staffProfile() {
  
  let staff = getLoggedInStaff();
  
  if (!staff) {
    
    alert("Please Login Again.");
    
    staffLogin();
    
    return;
    
  }
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>👤 My Profile</h2><br>';
  
  html += '<p><b>Staff ID:</b> ' + staff.staffId + '</p>';
  
  html += '<p><b>Full Name:</b> ' + staff.fullName + '</p>';
  
  html += '<p><b>School:</b> ' + staff.school + '</p>';
  
  html += '<p><b>Office:</b> ' + staff.office + '</p>';
  
  html += '<p><b>Email:</b> ' + staff.email + '</p>';
  
  html += '<p><b>Phone:</b> ' + staff.phone + '</p>';
  
  html += '<p><b>Address:</b> ' + staff.address + '</p>';
  
  html += '<p><b>Employment Date:</b> ' + staff.employmentDate + '</p>';
  
  html += '<p><b>Status:</b> ' + staff.employmentStatus + '</p><br>';
  
  html += '<button onclick="editMyProfile()">✏ Edit Profile</button> ';
  
  html += '<button onclick="changeMyPassword()">🔒 Change Password</button> ';
  
  html += '<button onclick="window.location.href=\'staff-dashboard.html\'">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   EDIT MY PROFILE
========================================= */

function editMyProfile() {
  
  let staff = getLoggedInStaff();
  
  if (!staff) {
    
    alert("Please Login Again.");
    
    return;
    
  }
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit My Profile</h2><br>';
  
  html += '<label><b>Phone Number</b></label><br><br>';
  
  html += '<input id="editPhone" value="' + staff.phone + '"><br><br>';
  
  html += '<label><b>Residential Address</b></label><br><br>';
  
  html += '<textarea id="editAddress">' + staff.address + '</textarea><br><br>';
  
  html += '<button onclick="saveMyProfile()">💾 Save Changes</button> ';
  
  html += '<button onclick="staffProfile()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   SAVE MY PROFILE
========================================= */

function saveMyProfile() {
  
  let staff = getLoggedInStaff();
  
  let staffBank = getStaffBank();
  
  let newPhone =
    document.getElementById("editPhone").value.trim();
  
  let newAddress =
    document.getElementById("editAddress").value.trim();
  
  if (newPhone === "" || newAddress === "") {
    
    alert("⚠ Please complete all fields.");
    
    return;
    
  }
  
  staff.phone = newPhone;
  
  staff.address = newAddress;
  
  localStorage.setItem(
    "loggedInStaff",
    JSON.stringify(staff)
  );
  
  for (let i = 0; i < staffBank.length; i++) {
    
    if (staffBank[i].staffId === staff.staffId) {
      
      staffBank[i].phone = newPhone;
      
      staffBank[i].address = newAddress;
      
      break;
      
    }
    
  }
  
  saveStaffBank(staffBank);
  
  alert("✅ Profile Updated Successfully.");
  
  staffProfile();
  
}

/* =========================================
   CHANGE MY PASSWORD
========================================= */

function changeMyPassword() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🔒 Change Password</h2><br>';
  
  html += '<label><b>Current Password</b></label><br><br>';
  
  html += '<input type="password" id="oldPassword"><br><br>';
  
  html += '<label><b>New Password</b></label><br><br>';
  
  html += '<input type="password" id="newPassword"><br><br>';
  
  html += '<label><b>Confirm New Password</b></label><br><br>';
  
  html += '<input type="password" id="confirmPassword"><br><br>';
  
  html += '<button onclick="saveNewPassword()">💾 Change Password</button> ';
  
  html += '<button onclick="staffProfile()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   SAVE NEW PASSWORD
========================================= */

function saveNewPassword() {
  
  let staff = getLoggedInStaff();
  
  let staffBank = getStaffBank();
  
  let oldPass =
    document.getElementById("oldPassword").value;
  
  let newPass =
    document.getElementById("newPassword").value;
  
  let confirmPass =
    document.getElementById("confirmPassword").value;
  
  if (oldPass !== staff.password) {
    
    alert("❌ Current Password is incorrect.");
    
    return;
    
  }
  
  if (newPass === "") {
    
    alert("⚠ New Password cannot be empty.");
    
    return;
    
  }
  
  if (newPass !== confirmPass) {
    
    alert("❌ Passwords do not match.");
    
    return;
    
  }
  
  staff.password = newPass;
  
  localStorage.setItem(
    "loggedInStaff",
    JSON.stringify(staff)
  );
  
  for (let i = 0; i < staffBank.length; i++) {
    
    if (staffBank[i].staffId === staff.staffId) {
      
      staffBank[i].password = newPass;
      
      break;
      
    }
    
  }
  
  saveStaffBank(staffBank);
  
  alert("✅ Password Changed Successfully.");
  
  staffProfile();
  
}

/* =========================================
   STAFF PORTAL LOGIN
========================================= */

function staffPortalLogin() {
  
  let username =
    document.getElementById("staffLoginUsername").value.trim();
  
  let password =
    document.getElementById("staffLoginPassword").value;
  
  let staffBank = getStaffBank();
  
  if (username === "" || password === "") {
    
    alert("⚠ Please enter Username and Password.");
    
    return;
    
  }
  
  for (let i = 0; i < staffBank.length; i++) {
    
    if (
      staffBank[i].username === username &&
      staffBank[i].password === password
    ) {
      
      localStorage.setItem(
        "loggedInStaff",
        JSON.stringify(staffBank[i])
      );
      
      alert("✅ Login Successful.\n\nWelcome " + staffBank[i].fullName);
      
      window.location.href = "staff-dashboard.html";
      
      return;
      
    }
    
  }
  
  alert("❌ Invalid Username or Password.");
  
}

/* =========================================
   LOAD OFFICE DASHBOARD
========================================= */

function loadOfficeDashboard() {
  
  let staff = getLoggedInStaff();
  
  if (!staff) {
    window.location.href = "staff-login.html";
    
    return;
    
  }
  
  /* ===============================
     OFFICE HEADER
  =============================== */
  
  document.getElementById("officeHeader").innerHTML =
    
    '<div class="card">' +
    
    '<h2>🏢 ' + staff.office + ' Office</h2>' +
    
    '<h3>' + staff.school + '</h3>' +
    
    '<p>👤 ' + staff.fullName + '</p>' +
    
    '</div>';
  
  /* ===============================
     OFFICE MENU
  =============================== */
  
  document.getElementById("officeMenu").innerHTML =
    
    '<div class="card">' +
    
    '<button onclick="window.location.href=\'staff-dashboard.html\'">🏠 Staff Dashboard</button>' +
    
    '</div>';
  
  /* ===============================
     CLEAR CONTENT
  =============================== */
  
  document.getElementById("officeContent").innerHTML = "";
  
  /* ===============================
     LOAD OFFICE
  =============================== */
  
  switch (staff.office) {
    
    case "Registrar":
      
      registrarDashboard();
      
      break;
      
    case "Library":
      
      libraryDashboard();
      
      break;
      
    case "Finance":
      
      financeDashboard();
      
      break;
      
    case "Examination":
      
      examinationDashboard();
      
      break;
      
    default:
      
      document.getElementById("officeContent").innerHTML =
        
        "<div class='card'><h3>Office Dashboard Coming Soon...</h3></div>";
      
  }
  
}

/* =========================================
   REGISTRAR DASHBOARD
========================================= */

function registrarDashboard() {
  
  let staff = getLoggedInStaff();

if (!staff) {
  
  alert("⚠ Access Denied.");
  
  window.location.href = "login.html";
  
  return;
  
}
  
  let html = "";
  
  html += '<div class="office-grid">';
  
  html += '<button onclick="studentManager()">🎓 Student Manager</button><br><br>';
  
  html += '<button onclick="admissionManager()">📝 Admission Manager</button><br><br>';
  
  html += '<button onclick="departmentManager()">🏫 Department Manager</button><br><br>';
  
  html += '<button onclick="registrarcourseManager()">📚 Course Manager</button><br><br>';
  
  html += '<button onclick="resultManager()">📊 Result Manager</button><br><br>';
  
  html += '<button onclick="transcriptManager()">📄 Transcript Manager</button><br><br>';
  
  html += '<button onclick="certificateManager()">🎖 Certificate Manager</button><br><br>';
  
  html += '<button onclick="graduationManager()">🎓 Graduation Manager</button>';
  
  html += '</div>';
  
  document.getElementById("officeContent").innerHTML = html;
  
}

/* =========================================
   ADMISSION MANAGER
========================================= */

function admissionManager() {
  
  let staff = getLoggedInStaff();

if (!staff) {
  
  alert("⚠ Access Denied.");
  
  window.location.href = "login.html";
  
  return;
  
}
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📝 Admission Manager</h2>';
  
  html += '<br>';
  
  html += '<button onclick="registerApplicant()">➕ Register Applicant</button><br><br>';
  
  html += '<button onclick="viewApplicants()">👥 View Applicants</button><br><br>';

html += '<button onclick="documentManager()">📂 Document Bank</button><br><br>';

html += '<button onclick="admissionStatistics()">📊 Admission Statistics</button><br><br>';
  
  html += '<button onclick="registrarDashboard()">⬅ Registrar Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("officeContent").innerHTML = html;
  
}

/* =========================================
   REGISTER APPLICANT
========================================= */

function registerApplicant() {
  
  let staff = getLoggedInStaff();

if (!staff) {
  
  alert("⚠ Access Denied.");
  
  window.location.href = "login.html";
  
  return;
  
}

let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📝 Register Applicant</h2><br>';
  
  html += '<label><b>Full Name</b></label><br><br>';
  html += '<input id="applicantName"><br><br>';
  
  html += '<label><b>Email</b></label><br><br>';
  html += '<input type="email" id="applicantEmail"><br><br>';
  
  html += '<label><b>Phone Number</b></label><br><br>';
  html += '<input id="applicantPhone"><br><br>';
  
  html += '<label><b>Gender</b></label><br><br>';
  html += '<select id="applicantGender">';
  html += '<option value="">Select Gender</option>';
  html += '<option>Male</option>';
  html += '<option>Female</option>';
  html += '</select><br><br>';
  
  html += '<label><b>Date of Birth</b></label><br><br>';
  html += '<input type="date" id="applicantDOB"><br><br>';
  
  html += '<label><b>Residential Address</b></label><br><br>';
  html += '<textarea id="applicantAddress"></textarea><br><br>';
  
  html += '<label><b>Department</b></label><br><br>';
  html += '<select id="applicantDepartment" onchange="loadApplicantProgrammeDropdown()"></select><br><br>';
  
  html += '<label><b>Programme</b></label><br><br>';

html += '<select id="applicantProgramme"></select><br><br>';
  
  /* =========================================
   APPLICANT DOCUMENTS
========================================= */

/* =========================================
   APPLICANT DOCUMENTS
========================================= */

html += '<h3>📂 Applicant Documents</h3><br>';

html += loadApplicantDocuments();
  
  html += '<button onclick="saveApplicant()">💾 Save Applicant</button> ';
  
  html += '<button onclick="admissionManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("officeContent").innerHTML = html;
  
  
  
  if (typeof loadDepartmentDropdown === "function") {
    
    loadDepartmentDropdown("applicantDepartment");
    
    loadApplicantProgrammeDropdown();
  }
  
}

/* =========================================
   APPLICANT DATABASE
========================================= */

function getApplicantBank(){

    return JSON.parse(
        localStorage.getItem("applicantBank")
    ) || [];

}

function saveApplicantBank(bank){

    localStorage.setItem(
        "applicantBank",
        JSON.stringify(bank)
    );

}

/* =========================================
   SAVE APPLICANT
========================================= */

function saveApplicant(){

    let applicantBank = getApplicantBank();

    let applicantId =
        "APP" + String(applicantBank.length + 1).padStart(6,"0");

    let applicant = {

        applicantId: applicantId,

        fullName:
            document.getElementById("applicantName").value.trim(),

        email:
            document.getElementById("applicantEmail").value.trim(),

        phone:
            document.getElementById("applicantPhone").value.trim(),

        gender:
            document.getElementById("applicantGender").value,

        dob:
            document.getElementById("applicantDOB").value,

        address:
            document.getElementById("applicantAddress").value.trim(),

        department:
            document.getElementById("applicantDepartment").value,

        programme:
            document.getElementById("applicantProgramme").value,

        documents: {},
  
  documentVerification: {},

        status:"Pending",

        createdAt:
            new Date().toLocaleString()

    };

/* =========================================
   SAVE DYNAMIC DOCUMENTS
========================================= */

let documentBank =
  JSON.parse(localStorage.getItem("documentBank")) || [];

for (let i = 0; i < documentBank.length; i++) {
  
  if (documentBank[i].status === "Active") {
    
    let input =
      document.getElementById("document_" + documentBank[i].id);
    
    applicant.documents[documentBank[i].name] =
      
      applicant.documentVerification[documentBank[i].name] = "Pending";
      
      input && input.files.length > 0 ?
      input.files[0].name :
      "";
    
  }
  
}

    if(
        applicant.fullName === "" ||
        applicant.email === "" ||
        applicant.phone === "" ||
applicant.department === ""
) {
  
  alert("⚠ Please complete all required fields.");
  
  return;
  
}

/* Duplicate Email */

for (let i = 0; i < applicantBank.length; i++) {
  
  if (
    applicantBank[i].email.toLowerCase() ===
    applicant.email.toLowerCase()
  ) {
    
    alert("❌ Applicant Email already exists.");
    
    return;
    
  }
  
}

applicantBank.push(applicant);

saveApplicantBank(applicantBank);

// Remember this applicant
localStorage.setItem(
  "currentApplicantId",
  applicantId
);

alert(
  "✅ Application Submitted Successfully!\n\n" +
  "Application ID: " + applicantId +
  "\n\nYou can now track your admission status."
);

// Open Applicant Portal
window.location.href = "applicant-portal.html";

}

/* =========================================
   VIEW APPLICANTS
========================================= */

function viewApplicants() {
  
  let applicantBank = getApplicantBank();
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>👥 Applicants</h2><br>';
  
  html += '<input type="text" id="applicantSearch" placeholder="🔍 Search Applicant..." onkeyup="filterApplicants()"><br><br>';
  
  if (applicantBank.length === 0) {
    
    html += "<p>No Applicant Registered.</p>";
    
  } else {
    
    for (let i = 0; i < applicantBank.length; i++) {
      
      html += '<div class="applicant-card" style="border:1px solid #ddd;padding:15px;border-radius:12px;margin-bottom:20px;">';
      
      html += "<h3>" + applicantBank[i].fullName + "</h3>";
      
      html += "<p><b>Applicant ID:</b> " + applicantBank[i].applicantId + "</p>";
      
      html += "<p><b>Department:</b> " + applicantBank[i].department + "</p>";
      
      html += "<p><b>Programme:</b> " + applicantBank[i].programme + "</p>";
      
      html += "<p><b>Status:</b> " + applicantBank[i].status + "</p><br>";
      
      html += '<button onclick="approveApplicant(' + i + ')">✅ Approve</button> ';
      
      html += '<button onclick="rejectApplicant(' + i + ')">❌ Reject</button> ';
      
      html += '<button onclick="viewApplicantProfile(' + i + ')">👁 View</button> ';

html += '<button onclick="viewApplicantDocuments(' + i + ')">📂 Documents</button> ';

html += '<button onclick="verifyApplicantDocuments(' + i + ')">✅ Verify Docs</button>';
      
      html += "</div>";
      
    }
    
  }
  
  html += '<button onclick="admissionManager()">⬅ Back</button>';
  
  html += "</div>";
  
  document.getElementById("officeContent").innerHTML = html;
  
}

/* =========================================
   VIEW APPLICANT PROFILE
========================================= */

function viewApplicantProfile(index) {
  
  let applicantBank = getApplicantBank();
  
  let a = applicantBank[index];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>👤 Applicant Profile</h2><br>';
  
  html += '<p><b>Applicant ID:</b> ' + a.applicantId + '</p>';
  
  html += '<p><b>Full Name:</b> ' + a.fullName + '</p>';
  
  html += '<p><b>Email:</b> ' + a.email + '</p>';
  
  html += '<p><b>Phone:</b> ' + a.phone + '</p>';
  
  html += '<p><b>Gender:</b> ' + a.gender + '</p>';
  
  html += '<p><b>Date of Birth:</b> ' + a.dob + '</p>';
  
  html += '<p><b>Address:</b> ' + a.address + '</p>';
  
  html += '<p><b>Department:</b> ' + a.department + '</p>';
  
  html += '<p><b>Programme:</b> ' + a.programme + '</p>';
  
  html += '<p><b>Status:</b> ' + a.status + '</p>';
  
  html += '<p><b>Date Registered:</b> ' + a.createdAt + '</p><br>';
  
  html += '<h3>📂 Submitted Documents</h3><br>';
  
  html += '<p>📷 Passport: Pending Preview</p>';

html += '<p>🪪 NIN: Pending Preview</p>';

html += '<p>📜 Secondary Certificate: Pending Preview</p>';

html += '<p>📄 Birth Certificate: Pending Preview</p>';

html += '<p>🌍 State of Origin: Pending Preview</p><br>';

html += '<button onclick="approveApplicant(' + index + ')">✅ Approve</button> ';

html += '<button onclick="rejectApplicant(' + index + ')">❌ Reject</button> ';

html += '<button onclick="printAdmissionLetter(' + index + ')">📄 Admission Letter</button> ';

html += '<button onclick="viewApplicants()">⬅ Back</button>';

html += '</div>';

document.getElementById("officeContent").innerHTML = html;

}

/* =========================================
   APPROVE APPLICANT
========================================= */

function approveApplicant(index){

    let applicantBank = getApplicantBank();

    let studentBank =
        JSON.parse(localStorage.getItem("studentBank")) || [];

    let applicant = applicantBank[index];

    // Check if already approved
    if(applicant.status === "Approved"){

        alert("⚠ Applicant already approved.");

        return;

    }

    // Check if student record already exists
    let existingStudent = studentBank.find(function(student){

        return student.admissionNumber === applicant.applicantId;

    });

    if(existingStudent){

        alert("⚠ Student record already exists.");

        return;

    }

    // Approve applicant
    applicant.status = "Approved";

    applicantBank[index] = applicant;

    saveApplicantBank(applicantBank);

    // Create student record
    let student = {

        studentId:
            "STD" + String(studentBank.length + 1).padStart(6,"0"),

        fullName: applicant.fullName,

        email: applicant.email,

        password: applicant.applicantId,

        mustChangePassword: true,

        phone: applicant.phone,

        gender: applicant.gender,

        dob: applicant.dob,

        address: applicant.address,

        department: applicant.department,

        programme: applicant.programme,

        admissionNumber: applicant.applicantId,

        status: "Active",

        createdAt: new Date().toLocaleString()

    };

    studentBank.push(student);

console.log(student);

alert(
  "EMAIL: " + student.email +
  "\n\nPASSWORD: " + student.password
);

/* Save generated login details back to applicant */

applicant.studentId = student.studentId;

applicant.temporaryPassword = student.password;

applicantBank[index] = applicant;

saveApplicantBank(applicantBank);

localStorage.setItem(
  "studentBank",
  JSON.stringify(studentBank)
);

    alert(
        "✅ Admission Approved Successfully!\n\n" +
        "Student ID: " + student.studentId +
        "\n\nTemporary Password: " + student.password +
        "\n\nThe student should change this password after first login."
    );

    viewApplicants();

}

/* =========================================
   REJECT APPLICANT
========================================= */

function rejectApplicant(index) {
  
  let applicantBank = getApplicantBank();
  
  let reason = prompt(
    "Enter reason for rejection:"
  );
  
  if (reason === null) {
    
    return;
    
  }
  
  reason = reason.trim();
  
  if (reason === "") {
    
    alert("⚠ Rejection reason cannot be empty.");
    
    return;
    
  }
  
  applicantBank[index].status = "Rejected";
  
  applicantBank[index].rejectionReason = reason;
  
  applicantBank[index].rejectedDate =
    new Date().toLocaleString();
  
  saveApplicantBank(applicantBank);
  
  alert("❌ Applicant Rejected Successfully.");
  
  viewApplicants();
  
}

/* =========================================
   ADMISSION LETTER
========================================= */

function printAdmissionLetter(index) {
  
  let applicantBank = getApplicantBank();
  
  let a = applicantBank[index];
  
  if (a.status !== "Approved") {
    
    alert("⚠ Admission has not been approved.");
    
    return;
    
  }
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2 style="text-align:center;">🏫 ' + a.school + '</h2>';
  
  html += '<h3 style="text-align:center;">OFFICIAL ADMISSION LETTER</h3>';
  
  html += '<hr><br>';
  
  html += '<p>Dear <b>' + a.fullName + '</b>,</p>';
  
  html += '<p>';
  
  html += 'Congratulations! We are pleased to inform you that you have been offered provisional admission into <b>' + a.programme + '</b> under the <b>' + a.department + '</b> Department.';
  
  html += '</p><br>';
  
  html += '<p><b>Applicant ID:</b> ' + a.applicantId + '</p>';
  
  html += '<p><b>Programme:</b> ' + a.programme + '</p>';
  
  html += '<p><b>Department:</b> ' + a.department + '</p>';
  
  html += '<p><b>Status:</b> ' + a.status + '</p>';
  
  html += '<br>';
  
  html += '<p>Please proceed to complete your registration.</p>';
  
  html += '<br><br>';
  
  html += '<button onclick="window.print()">🖨 Print Admission Letter < /button> ';

html += '<button onclick="viewApplicants()">⬅ Back</button>';

html += '</div>';

document.getElementById("officeContent").innerHTML = html;

}

function loadDepartmentDropdown(selectId) {
  
  let dropdown = document.getElementById(selectId);
  
  if (!dropdown) return;
  
  let departments = JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  dropdown.innerHTML = '<option value="">Select Department</option>';
  
  for (let i = 0; i < departments.length; i++) {
    
    dropdown.innerHTML +=
      '<option value="' + departments[i].name + '">' +
      departments[i].name +
      '</option>';
    
  }
  
}

/* =========================================
   LOAD APPLICANT PROGRAMMES
========================================= */

function loadApplicantProgrammeDropdown() {
  
  let department =
    document.getElementById("applicantDepartment");
  
  let programme =
    document.getElementById("applicantProgramme");
  
  if (!department || !programme) return;
  
  let departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  programme.innerHTML =
    '<option value="">Select Programme</option>';
  
  let selectedDepartment = department.value;
  
  for (let i = 0; i < departments.length; i++) {
    
    if (departments[i].name === selectedDepartment) {
      
      if (!departments[i].programmes) {
        
        return;
        
      }
      
      for (let j = 0; j < departments[i].programmes.length; j++) {
        
        programme.innerHTML +=
          '<option value="' +
          departments[i].programmes[j] +
          '">' +
          departments[i].programmes[j] +
          '</option>';
        
      }
      
      break;
      
    }
    
  }
  
}

/* =========================================
   VIEW APPLICANT DOCUMENTS
========================================= */

function viewApplicantDocuments(index) {
  
  let applicantBank = getApplicantBank();
  
  let applicant = applicantBank[index];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📂 Applicant Documents</h2><br>';
  
  html += '<h3>' + applicant.fullName + '</h3><br>';
  
  let docs = applicant.documents || {};
  
  let hasDocument = false;
  
  for (let name in docs) {
    
    hasDocument = true;
    
    html += '<div style="border:1px solid #ddd;padding:12px;margin-bottom:12px;border-radius:10px;">';
    
    html += '<b>📄 ' + name + '</b><br><br>';
    
    if (docs[name] !== "") {
      
      html += '✅ Uploaded: ' + docs[name];
      
    } else {
      
      html += '❌ Not Uploaded';
      
    }
    
    html += '</div>';
    
  }
  
  if (!hasDocument) {
    
    html += "<p>No documents available.</p>";
    
  }
  
  html += '<button onclick="viewApplicants()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("officeContent").innerHTML = html;
  
}

/* =========================================
   VERIFY APPLICANT DOCUMENTS
========================================= */

function verifyApplicantDocuments(index) {
  
  let applicantBank = getApplicantBank();
  
  let applicant = applicantBank[index];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✅ Verify Documents</h2><br>';
  
  html += '<h3>' + applicant.fullName + '</h3><br>';
  
  let docs = applicant.documents || {};
  
  let verification = applicant.documentVerification || {};
  
  for (let name in docs) {
    
    html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
    
    html += '<b>📄 ' + name + '</b><br><br>';
    
    html += '<p><b>Uploaded File:</b> ' +
      (docs[name] === "" ? "Not Uploaded" : docs[name]) +
      '</p>';
    
    html += '<p><b>Status:</b> ' +
      verification[name] +
      '</p><br>';
    
    html += '<button onclick="setDocumentStatus(' +
      index +
      ',\'' +
      name +
      '\',\'Verified\')">✅ Verify</button> ';
    
    html += '<button onclick="setDocumentStatus(' +
  index +
  ',\'' +
  name +
  '\',\'Rejected\')">❌ Reject</button>';
  
  html += '</div>';
  
}

html += '<button onclick="viewApplicants()">⬅ Back</button>';

html += '</div>';

document.getElementById("officeContent").innerHTML = html;

}

/* =========================================
   SET DOCUMENT STATUS
========================================= */

function setDocumentStatus(index, documentName, status) {
  
  let applicantBank = getApplicantBank();
  
  applicantBank[index].documentVerification[documentName] = status;
  
  saveApplicantBank(applicantBank);
  
  alert("✅ " + documentName + " marked as " + status);
  
  verifyApplicantDocuments(index);
  
}

/* =========================================
   STUDENT BANK
========================================= */

function getStudentBank() {
  
  return JSON.parse(
    localStorage.getItem("studentBank")
  ) || [];
  
}

function saveStudentBank(bank) {
  
  localStorage.setItem(
    "studentBank",
    JSON.stringify(bank)
  );
  
}

/* =========================================
   APPLICANT PORTAL
========================================= */

function checkApplicationStatus() {
  
  let applicationId =
    document.getElementById("applicationId").value.trim();
  
  let applicantBank = getApplicantBank();
  
  let applicant = applicantBank.find(function(a) {
    
    return a.applicantId === applicationId;
    
  });
  
  if (!applicant) {
    
    document.getElementById("applicationStatus").innerHTML =
      "<p style='color:red;'><b>❌ Application ID not found.</b></p>";
    
    return;
    
  }
  
  let html = "";
  
  html += "<h3>Application Status</h3>";
  
  html += "<p><b>Name:</b> " + applicant.fullName + "</p>";
  
  html += "<p><b>Application ID:</b> " + applicant.applicantId + "</p>";
  
  html += "<p><b>Status:</b> " + applicant.status + "</p>";
  
  if (applicant.status === "Pending") {
    
    html += "<p style='color:orange;'><b>🟡 Your application is still under review.</b></p>";
    
  }
  
  if (applicant.status === "Rejected") {
    
    html += "<p style='color:red;'><b>❌ Your application was rejected.</b></p>";
    
    html += "<p><b>Reason:</b> " +
      (applicant.rejectionReason || "Not specified") +
      "</p>";
    
  }
  
  if (applicant.status === "Approved") {
    
    html += "<p style='color:green;'><b>✅ Congratulations! You have been admitted.</b></p>";
    
    html += "<p><b>Student ID:</b> " + applicant.studentId + "</p>";
    
    html += "<p><b>Temporary Password:</b> " + applicant.temporaryPassword + "</p>";
    
    html += "<br>";
    
    html += '<button onclick="printApplicantAdmissionLetter(\'' +
      applicant.applicantId +
      '\')">🖨 Print Admission Letter</button>';
    
  }
  
  document.getElementById("applicationStatus").innerHTML = html;
  
}

/* =========================================
   APPLICANT ADMISSION LETTER
========================================= */

function printApplicantAdmissionLetter(applicantId) {
  
  let applicantBank = getApplicantBank();
  
  let applicant = applicantBank.find(function(a) {
    
    return a.applicantId === applicantId;
    
  });
  
  if (!applicant) {
    
    alert("Applicant not found.");
    
    return;
    
  }
  
  let win = window.open("", "_blank");
  
  win.document.write(`
    <html>
    <head>
    <title>Admission Letter</title>
    <style>
    body{
        font-family:Arial,sans-serif;
        padding:40px;
        line-height:1.8;
    }
    h2,h3{
        text-align:center;
    }
    </style>
    </head>
    <body>

    <h2>🏫 ${applicant.school || "ASOO EDUCATION PLATFORM"}</h2>

    <h3>OFFICIAL ADMISSION LETTER</h3>

    <hr>

    <p>Dear <b>${applicant.fullName}</b>,</p>

    <p>
    Congratulations!
    You have been offered provisional admission into
    <b>${applicant.programme}</b>
    under the
    <b>${applicant.department}</b>.
    </p>

    <p><b>Application ID:</b> ${applicant.applicantId}</p>

    <p><b>Student ID:</b> ${applicant.studentId}</p>

    <p><b>Temporary Password:</b> ${applicant.temporaryPassword}</p>

    <p>
    Please log into the student portal and change your password immediately after your first login.
    </p>

    <br><br>

    <script>
    window.print();
    </script>

    </body>
    </html>
    `);
  
  win.document.close();
  
}

/* =========================================
   COURSE MANAGER
========================================= */

function registrarCourseManager() {
  
  let staff = getLoggedInStaff();
  
  if (!staff) {
    
    alert("⚠ Access Denied.");
    
    window.location.href = "login.html";
    
    return;
    
  }
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📚 Course Manager</h2><br>';
  
  html += '<button onclick="staffAddCourse()">➕ Add Course</button><br><br>';
  
  html += '<button onclick="staffViewCourses()">📋 View Courses</button><br><br>';
  
  html += '<button onclick="staffSearchCourse()">🔍 Search Course</button><br><br>';
  
  html += '<button onclick="registrarDashboard()">⬅ Registrar Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("officeContent").innerHTML = html;
  
}

/* =========================================
   ADD COURSE
========================================= */

function staffAddCourse() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Add Course</h2><br>';
  
  html += '<label><b>Course Code</b></label><br><br>';
  html += '<input id="courseCode"><br><br>';
  
  html += '<label><b>Course Title</b></label><br><br>';
  html += '<input id="courseTitle"><br><br>';
  
  html += '<label><b>Course Unit</b></label><br><br>';
  html += '<input type="number" id="courseUnit"><br><br>';
  
  html += '<label><b>Institution</b></label><br><br>';
  html += '<select id="courseInstitution"></select><br><br>';
  
  html += '<label><b>Department</b></label><br><br>';
  html += '<select id="courseDepartment"></select><br><br>';
  
  html += '<label><b>Level</b></label><br><br>';
  
  html += '<select id="courseLevel">';
  html += '<option value="">Select Level</option>';
  html += '<option>100 Level</option>';
  html += '<option>200 Level</option>';
  html += '<option>300 Level</option>';
  html += '<option>400 Level</option>';
  html += '<option>500 Level</option>';
  html += '</select><br><br>';
  
  html += '<button onclick="staffSaveCourse()">💾 Save Course</button> ';
  
  html += '<button onclick="staffCourseManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("officeContent").innerHTML = html;
  
  if (typeof loadInstitutionDropdown === "function") {
    loadInstitutionDropdown("courseInstitution");
  }
  
}
/* =========================================
   STAFF MANAGER - SCHOOL ISOLATION OVERRIDES
========================================= */

function saveStaffBank(bank) {
  staffSaveBank(bank);
}

function stfMatchSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function getScopedStaffRecords() {
  let all = getStaffBank();
  let loggedStaff = typeof getLoggedInStaff === "function" ? getLoggedInStaff() : null;
  let mySchool = (typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "") ||
    (loggedStaff && loggedStaff.school ? loggedStaff.school : "");
  if (!mySchool) return all;
  return all.filter(function(s) {
    return stfMatchSchool(s.school || s.institution, mySchool);
  });
}

function loadStaffInstitutionDropdown() {
  let schoolSel = document.getElementById("staffSchool");
  if (!schoolSel) return;
  
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (mySchool) {
    schoolSel.innerHTML = '<option value="' + mySchool + '" selected>' + mySchool + '</option>';
    loadStaffOfficeDropdown();
    return;
  }
  
  let institutions = (typeof getSchools === "function" ? getSchools() : []).filter(function(s) {
    return s.status === "Approved";
  });
  schoolSel.innerHTML = '<option value="">Select School</option>';
  for (let i = 0; i < institutions.length; i++) {
    let schoolName = institutions[i].schoolName || institutions[i].name;
    schoolSel.innerHTML += '<option value="' + schoolName + '">' + schoolName + '</option>';
  }
}

function loadStaffOfficeDropdown() {
  let schoolEl = document.getElementById("staffSchool");
  let officeEl = document.getElementById("staffOffice");
  if (!schoolEl || !officeEl) return;
  
  let school = schoolEl.value;
  officeEl.innerHTML = '<option value="">Select Office</option>';
  let offices = JSON.parse(localStorage.getItem("officeBank")) || [];
  
  for (let i = 0; i < offices.length; i++) {
    if (stfMatchSchool(offices[i].schoolName || offices[i].school, school)) {
      officeEl.innerHTML +=
        '<option value="' + offices[i].officeName + '">' + offices[i].officeName + '</option>';
    }
  }
}

function viewStaff() {
  let all = getStaffBank();
  let scoped = getScopedStaffRecords();
  let html = '<div class="card"><h2>👥 Registered Staff (Your School Only)</h2><br>';
  html += '<input type="text" id="staffSearch" placeholder="🔍 Search Staff..." onkeyup="filterStaff()"><br><br>';
  
  if (scoped.length === 0) {
    html += '<p>No Staff Registered for your school.</p>';
  } else {
    for (let i = 0; i < scoped.length; i++) {
      let st = scoped[i];
      let realIndex = all.indexOf(st);
      html += '<div class="staff-card" style="border:1px solid #ddd;padding:15px;border-radius:12px;margin-bottom:20px;">';
      html += '<h3>' + st.fullName + '</h3>';
      html += '<p><b>Staff ID:</b> ' + st.staffId + '</p>';
      html += '<p><b>School:</b> ' + st.school + '</p>';
      html += '<p><b>Office:</b> ' + st.office + '</p>';
      html += '<p><b>Email:</b> ' + st.email + '</p>';
      html += '<p><b>Phone:</b> ' + st.phone + '</p>';
      html += '<p><b>Status:</b> ' + st.employmentStatus + '</p>';
      html += '<button onclick="editStaff(' + realIndex + ')">✏ Edit</button> ';
      html += '<button onclick="deleteStaff(' + realIndex + ')">🗑 Delete</button>';
      html += '</div>';
    }
  }
  
  html += '<button onclick="staffManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function staffIdCards() {
  let all = getStaffBank();
  let scoped = getScopedStaffRecords();
  let html = '<div class="card"><h2>🪪 Staff ID Cards (Your School Only)</h2><br>';
  
  if (scoped.length === 0) {
    html += "<p>No Staff Registered for your school.</p>";
  } else {
    for (let i = 0; i < scoped.length; i++) {
      let st = scoped[i];
      let realIndex = all.indexOf(st);
      html += '<div style="border:1px solid #ccc;padding:15px;border-radius:12px;margin-bottom:20px;">';
      html += "<h3>" + st.fullName + "</h3>";
      html += "<p><b>Staff ID:</b> " + st.staffId + "</p>";
      html += "<p><b>School:</b> " + st.school + "</p>";
      html += "<p><b>Office:</b> " + st.office + "</p>";
      html += '<button onclick="generateStaffID(' + realIndex + ')">🪪 Generate ID Card</button>';
      html += "</div>";
    }
  }
  
  html += '<button onclick="staffManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function staffDocuments() {
  let all = getStaffBank();
  let scoped = getScopedStaffRecords();
  let html = '<div class="card"><h2>📂 Staff Documents (Your School Only)</h2><br>';
  
  if (scoped.length === 0) {
    html += "<p>No Staff Registered for your school.</p>";
  } else {
    for (let i = 0; i < scoped.length; i++) {
      let st = scoped[i];
      let realIndex = all.indexOf(st);
      html += '<div style="border:1px solid #ddd;padding:15px;border-radius:10px;margin-bottom:20px;">';
      html += "<h3>" + st.fullName + "</h3>";
      html += "<p><b>Staff ID:</b> " + st.staffId + "</p>";
      html += '<button onclick="manageStaffDocuments(' + realIndex + ')">📂 Manage Documents</button>';
      html += '</div>';
    }
  }
  
  html += '<button onclick="staffManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function staffPermissions() {
  let all = getStaffBank();
  let scoped = getScopedStaffRecords();
  let html = '<div class="card"><h2>🔐 Staff Permissions (Your School Only)</h2><br>';
  
  if (scoped.length === 0) {
    html += "<p>No Staff Registered for your school.</p>";
  } else {
    for (let i = 0; i < scoped.length; i++) {
      let st = scoped[i];
      let realIndex = all.indexOf(st);
      html += '<div style="border:1px solid #ddd;padding:15px;border-radius:12px;margin-bottom:20px;">';
      html += "<h3>" + st.fullName + "</h3>";
      html += "<p><b>Office:</b> " + st.office + "</p>";
      html += '<button onclick="managePermission(' + realIndex + ')">⚙ Manage Permission</button>';
      html += '</div>';
    }
  }
  
  html += '<button onclick="staffManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function staffStatistics() {
  let scoped = getScopedStaffRecords();
  let total = scoped.length;
  let active = 0;
  let suspended = 0;
  let retired = 0;
  
  for (let i = 0; i < scoped.length; i++) {
    if (scoped[i].employmentStatus === "Active") active++;
    else if (scoped[i].employmentStatus === "Suspended") suspended++;
    else if (scoped[i].employmentStatus === "Retired") retired++;
  }
  
  let html = '<div class="card"><h2>📊 Staff Statistics (Your School Only)</h2><br>';
  html += '<div class="stat-box"><h3>Total Staff</h3><h1>' + total + '</h1></div><br>';
  html += '<div class="stat-box"><h3>Active Staff</h3><h1>' + active + '</h1></div><br>';
  html += '<div class="stat-box"><h3>Suspended Staff</h3><h1>' + suspended + '</h1></div><br>';
  html += '<div class="stat-box"><h3>Retired Staff</h3><h1>' + retired + '</h1></div><br>';
  html += '<button onclick="staffManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function loadDepartmentDropdown(selectId) {
  let dropdown = document.getElementById(selectId);
  if (!dropdown) return;
  
  let staff = getLoggedInStaff();
  let mySchool = (typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "") ||
    (staff && staff.school ? staff.school : "");
  
  let departments = JSON.parse(localStorage.getItem("departmentBank")) || [];
  dropdown.innerHTML = '<option value="">Select Department</option>';
  
  for (let i = 0; i < departments.length; i++) {
    let dSchool = departments[i].institution || departments[i].school || "";
    if (!mySchool || stfMatchSchool(dSchool, mySchool)) {
      let dName = departments[i].name || departments[i].departmentName || "";
      if (dName) {
        dropdown.innerHTML += '<option value="' + dName + '">' + dName + '</option>';
      }
    }
  }
}

function viewApplicants() {
  let staff = getLoggedInStaff();
  let mySchool = (staff && staff.school) || (typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "");
  let allApplicants = getApplicantBank();
  let scoped = mySchool ?
    allApplicants.filter(function(a) { return stfMatchSchool(a.school || a.institution, mySchool); }) :
    allApplicants;
  
  let html = '<div class="card"><h2>👥 Applicants (' + (mySchool || "All") + ')</h2><br>';
  html += '<input type="text" id="applicantSearch" placeholder="🔍 Search Applicant..." onkeyup="filterApplicants()"><br><br>';
  
  if (scoped.length === 0) {
    html += "<p>No Applicant Registered for your school.</p>";
  } else {
    for (let i = 0; i < scoped.length; i++) {
      let app = scoped[i];
      let realIndex = allApplicants.indexOf(app);
      html += '<div class="applicant-card" style="border:1px solid #ddd;padding:15px;border-radius:12px;margin-bottom:20px;">';
      html += "<h3>" + app.fullName + "</h3>";
      html += "<p><b>Applicant ID:</b> " + app.applicantId + "</p>";
      html += "<p><b>Department:</b> " + app.department + "</p>";
      html += "<p><b>Programme:</b> " + app.programme + "</p>";
      html += "<p><b>Status:</b> " + app.status + "</p><br>";
      html += '<button onclick="approveApplicant(' + realIndex + ')">✅ Approve</button> ';
      html += '<button onclick="rejectApplicant(' + realIndex + ')">❌ Reject</button> ';
      html += '<button onclick="viewApplicantProfile(' + realIndex + ')">👁 View</button> ';
      html += '<button onclick="viewApplicantDocuments(' + realIndex + ')">📂 Documents</button> ';
      html += '<button onclick="verifyApplicantDocuments(' + realIndex + ')">✅ Verify Docs</button>';
      html += "</div>";
    }
  }
  
  html += '<button onclick="admissionManager()">⬅ Back</button></div>';
  document.getElementById("officeContent").innerHTML = html;
}