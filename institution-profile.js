/* =========================================
   INSTITUTION PROFILE MANAGER
========================================= */

let uploadedBadge = "";

let editingInstitutionProfile = -1;

function institutionProfileManager() {
  
  var currentSchool =
  JSON.parse(localStorage.getItem("currentSchool")) || {};
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🏫 Institution Profile Manager</h2>';
  
  html += '<p>Create and manage your institution profile.</p><br>';
  
  html += '<button onclick="createInstitutionProfile()">➕ Create Profile</button> ';
  
  html += '<button onclick="viewInstitutionProfiles()">👁 View Profiles</button> ';
  
  html += '<button onclick="editInstitutionProfiles()">✏ Edit Profile</button> ';
 
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   CREATE INSTITUTION PROFILE
========================================= */

function createInstitutionProfile() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🏫 Create Institution Profile</h2>';
  
  html += '<label><b>Select Institution</b></label><br><br>';
  
  html += '<select id="profileInstitution"></select><br><br>';
  
  html += '<label><b>School Motto</b></label><br><br>';
  
  html += '<input id="schoolMotto"><br><br>';
  
  html += '<label><b>School Address</b></label><br><br>';

html += '<textarea id="schoolAddress"></textarea><br><br>';
  
  html += '<label><b>School Phone</b></label><br><br>';
  
  html += '<input id="schoolPhone"><br><br>';
  
  html += '<label><b>School Email</b></label><br><br>';
  
  html += '<input id="schoolEmail"><br><br>';
  
  html += '<label><b>School Website</b></label><br><br>';
  
  html += '<input id="schoolWebsite"><br><br>';
  
  html += '<label><b>🛡 School Badge</b></label><br><br>';

html += '<input type="file" id="schoolBadge" accept="image/*" onchange="previewSchoolBadge(event)"><br><br>';

html += '<img id="badgePreview" style="width:100px;height:100px;border-radius:50%;display:none;border:2px solid #ccc;"><br><br>';
  
  html += '<label><b>Theme Color</b></label><br><br>';
  
  html += '<input type="color" id="schoolColor" value="#003366"><br><br>';
  
  html += '<button onclick="saveInstitutionProfile()">💾 Save Profile</button> ';
  
  html += '<button onclick="institutionProfileManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
  loadInstitutionProfileDropdown();
  
}

/* =========================================
   LOAD INSTITUTION DROPDOWN
========================================= */

function loadInstitutionProfileDropdown() {
  
  let select = document.getElementById("profileInstitution");
  
  if (!select) return;
  
  let institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Institution</option>';
  
  for (let i = 0; i < institutions.length; i++) {
    
    select.innerHTML +=
      '<option value="' +
      institutions[i].name +
      '">' +
      institutions[i].name +
      '</option>';
    
  }
  
}

/* =========================================
   SAVE INSTITUTION PROFILE
========================================= */

function saveInstitutionProfile() {
  
  let institution =
    document.getElementById("profileInstitution").value;
  
  let schoolMotto =
    document.getElementById("schoolMotto").value.trim();
  
  let schoolAddress =
    document.getElementById("schoolAddress").value.trim();
  
  let schoolPhone =
    document.getElementById("schoolPhone").value.trim();
  
  let schoolEmail =
    document.getElementById("schoolEmail").value.trim();
  
  let schoolWebsite =
    document.getElementById("schoolWebsite").value.trim();
  
  let schoolColor =
    document.getElementById("schoolColor").value;
  
  if (institution === "") {
    
    alert("Please select an institution.");
    
    return;
    
  }
  
  let profiles =
    JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  
  let profile = {
    
    institution: institution,
    
    schoolName: institution,
    
    motto: schoolMotto,
    
    address: schoolAddress,
    
    phone: schoolPhone,
    
    email: schoolEmail,
    
    website: schoolWebsite,
    
    badge: uploadedBadge,
    
    themeColor: schoolColor
    
  };
  
  let existing = editingInstitutionProfile;
  
  if (existing >= 0) {
    
    profiles[existing] = profile;
    
  } else {
    
    profiles.push(profile);
    
  }
  
  localStorage.setItem(
    "institutionProfiles",
    JSON.stringify(profiles)
  );
  
  alert("✅ Institution Profile Saved Successfully.");
  
  institutionProfileManager();
  
  editingInstitutionProfile = -1;
}

/* =========================================
   PREVIEW SCHOOL BADGE
========================================= */

function previewSchoolBadge(event) {
  
  let file = event.target.files[0];
  
  if (!file) return;
  
  let reader = new FileReader();
  
  reader.onload = function(e) {
    
    uploadedBadge = e.target.result;
    
    let img = document.getElementById("badgePreview");
    
    img.src = uploadedBadge;
    
    img.style.display = "block";
    
  };
  
  reader.readAsDataURL(file);
  
}

/* =========================================
   VIEW INSTITUTION PROFILES
========================================= */

function viewInstitutionProfiles() {
  
  let profiles =
    JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>👁 Institution Profiles</h2><br>';
  
  if (profiles.length === 0) {
    
    html += '<p>No Institution Profile Found.</p>';
    
  } else {
    
    for (let i = 0; i < profiles.length; i++) {
      
      html += '<div style="border:2px solid ' + profiles[i].themeColor + ';padding:20px;border-radius:12px;margin-bottom:20px;">';
      
      if (profiles[i].badge !== "") {
        
        html += '<div style="text-align:center;">';
        
        html += '<img src="' + profiles[i].badge + '" style="width:80px;height:80px;border-radius:50%;">';
        
        html += '</div><br>';
        
      }
      
      html += '<h3>' + profiles[i].schoolName + '</h3>';
      
      html += '<p><b>Motto:</b> ' + profiles[i].motto + '</p>';
      
      html += '<p><b>Address:</b> ' + profiles[i].address + '</p>';
      
      html += '<p><b>Phone:</b> ' + profiles[i].phone + '</p>';
      
      html += '<p><b>Email:</b> ' + profiles[i].email + '</p>';
      
      html += '<p><b>Website:</b> ' + profiles[i].website + '</p>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<button onclick="institutionProfileManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editInstitutionProfiles() {
  
  let profiles =
    JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Institution Profiles</h2><br>';
  
  if (profiles.length === 0) {
    
    html += "<p>No profile found.</p>";
    
  } else {
    
    for (let i = 0; i < profiles.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;border-radius:10px;margin-bottom:15px;">';
      
      html += "<h3>" + profiles[i].schoolName + "</h3>";
      
      html += '<button onclick="loadInstitutionProfileForEdit(' + i + ')">✏ Edit</button> ';
      
      html += '<button onclick="deleteInstitutionProfile(' + i + ')">🗑 Delete</button>';
      
      html += "</div>";
      
    }
    
  }
  
  html += '<button onclick="institutionProfileManager()">⬅ Back</button>';
  
  html += "</div>";
  
  document.getElementById("app").innerHTML = html;
  
}

function deleteInstitutionProfile(index) {
  
  let profiles =
    JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  
  if (!confirm("⚠ Are you sure you want to delete this Institution Profile?")) {
    return;
  }
  
  profiles.splice(index, 1);
  
  localStorage.setItem(
    "institutionProfiles",
    JSON.stringify(profiles)
  );
  
  alert("✅ Institution Profile deleted successfully.");
  
  editInstitutionProfiles();
  
}

function loadInstitutionProfileForEdit(index) {
  
  editingInstitutionProfile = index;
  
  let profiles =
    JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  
  let profile = profiles[index];
  
  createInstitutionProfile();
  
  setTimeout(function() {
    
    document.getElementById("profileInstitution").value = profile.institution;
    
    document.getElementById("schoolMotto").value = profile.motto;
    
    document.getElementById("schoolAddress").value = profile.address;
    
    document.getElementById("schoolPhone").value = profile.phone;
    
    document.getElementById("schoolEmail").value = profile.email;
    
    document.getElementById("schoolWebsite").value = profile.website;
    
    document.getElementById("schoolColor").value = profile.themeColor;
    
    uploadedBadge = profile.badge || "";
    
    if (uploadedBadge !== "") {
      
      let img = document.getElementById("badgePreview");
      
      img.src = uploadedBadge;
      
      img.style.display = "block";
      
    }
    
  }, 100);
  
}

/* =========================================
   DISPLAY INSTITUTION PROFILE ON STUDENT PAGE
========================================= */

function loadInstitutionProfile() {
  
  let student =
    JSON.parse(localStorage.getItem("loggedInStudent"));
  
  if (!student) return;
  
  let profiles =
    JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  
  let profile = profiles.find(function(item) {
    return item.institution === student.institution;
  });
  
  if (!profile) return;
  
  let card = document.getElementById("institutionProfileCard");
  
  if (!card) return;
  
  let html = "";
  
  html += '<div style="border:3px solid ' + profile.themeColor + ';padding:20px;border-radius:12px;background:#ffffff;">';
  
  if (profile.badge) {
    
    html += '<div style="text-align:center;">';
    
    html += '<img src="' + profile.badge + '" style="width:100px;height:100px;border-radius:50%;">';
    
    html += '</div><br>';
    
  }
  
  html += '<h2 style="text-align:center;color:' + profile.themeColor + ';">' + profile.schoolName + '</h2>';
  
  html += '<p style="text-align:center;"><b>' + profile.motto + '</b></p>';
  
  html += '<hr>';
  
  html += '<p><b>📍 Address:</b> ' + profile.address + '</p>';
  
  html += '<p><b>☎ Phone:</b> ' + profile.phone + '</p>';
  
  html += '<p><b>📧 Email:</b> ' + profile.email + '</p>';
  
  html += '<p><b>🌐 Website:</b> ' + profile.website + '</p>';
  
  html += '</div>';
  
  card.innerHTML = html;
  
}

