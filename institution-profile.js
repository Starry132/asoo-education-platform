/* =========================================
   INSTITUTION PROFILE & SCHOOL LOGO/BADGE
========================================= */

function ipSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function getInstitutionProfiles() {
  return JSON.parse(localStorage.getItem("institutionProfiles")) || [];
}

function getSchoolBranding(schoolName) {
  var key = (schoolName || "").trim().toLowerCase();
  if (!key) return null;
  var profiles = getInstitutionProfiles();
  return profiles.find(function(p) {
    return ipSameSchool(p.institution || p.school || p.schoolName, key);
  }) || null;
}

function buildSchoolBrandBanner(schoolName, subtitle) {
  var prof = getSchoolBranding(schoolName);
  var title = (prof && (prof.schoolName || prof.institution)) || schoolName || "ASOO Education Platform";
  var motto = (prof && prof.motto) || "";
  var theme = (prof && prof.themeColor) || "#003366";
  var badge = (prof && prof.badge) || "";
  
  var html = '<div style="display:flex;align-items:center;gap:14px;background:' + theme + ';color:white;padding:14px 16px;border-radius:10px;margin-bottom:14px;">';
  if (badge) {
    html += '<img src="' + badge + '" alt="School Logo" style="width:62px;height:62px;object-fit:contain;background:white;padding:4px;border-radius:10px;flex-shrink:0;">';
  }
  html += '<div>';
  html += '<h3 style="margin:0;color:white;">' + title + '</h3>';
  if (motto) html += '<small style="opacity:0.9;font-style:italic;">"' + motto + '"</small><br>';
  if (subtitle) html += '<small style="opacity:0.95;">' + subtitle + '</small>';
  html += '</div></div>';
  return html;
}

function institutionProfileManager() {
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (!mySchool) {
    document.getElementById("app").innerHTML =
      '<div class="card"><h2>🏫 Institution Profile</h2>' +
      '<p>Sign in as a School Administrator to upload your school logo/badge and update your profile.</p>' +
      '<button onclick="location.reload()">⬅ Dashboard</button></div>';
    return;
  }
  
  var existing = getSchoolBranding(mySchool) || {};
  var html = '<div class="card">';
  html += '<h2>🏫 Institution Profile & Official Logo/Badge</h2>';
  html += '<p style="color:#666;">Your logo/badge appears on your Student Portal, Exam Hall, Results, Fee Receipts, Certificates, and Office Dashboards.</p><hr>';
  
  if (existing.badge) {
    html += '<div style="text-align:center;margin:12px 0;">';
    html += '<img id="ipLogoPreview" src="' + existing.badge + '" style="width:96px;height:96px;object-fit:contain;border:2px solid #003366;border-radius:12px;padding:6px;background:white;"><br>';
    html += '<small>Current School Logo / Badge</small></div>';
  } else {
    html += '<div style="text-align:center;margin:12px 0;"><img id="ipLogoPreview" style="display:none;width:96px;height:96px;object-fit:contain;border:2px solid #003366;border-radius:12px;padding:6px;background:white;"></div>';
  }
  
  html += '<label><b>Upload School Logo / Badge (PNG or JPG)</b></label><br>';
  html += '<input type="file" id="ipLogoFile" accept="image/*" onchange="previewInstitutionLogo(this)"><br><br>';
  
  html += '<label><b>School / Institution Name</b></label><br>';
  html += '<input type="text" id="ipSchoolName" value="' + (existing.schoolName || mySchool) + '" readonly><br><br>';
  
  html += '<label><b>School Motto</b></label><br>';
  html += '<input type="text" id="ipMotto" value="' + (existing.motto || "") + '" placeholder="e.g. Knowledge and Integrity"><br><br>';
  
  html += '<label><b>Official Address</b></label><br>';
  html += '<input type="text" id="ipAddress" value="' + (existing.address || "") + '" placeholder="Enter school address"><br><br>';
  
  html += '<label><b>Phone Number</b></label><br>';
  html += '<input type="text" id="ipPhone" value="' + (existing.phone || "") + '" placeholder="Enter official phone"><br><br>';
  
  html += '<label><b>Official Email</b></label><br>';
  html += '<input type="email" id="ipEmail" value="' + (existing.email || "") + '" placeholder="Enter official email"><br><br>';
  
  html += '<label><b>Brand Theme Color</b></label><br>';
  html += '<input type="color" id="ipThemeColor" value="' + (existing.themeColor || "#003366") + '" style="height:42px;width:90px;"><br><br>';
  
  html += '<button onclick="saveInstitutionProfile()" style="background:#28a745;color:white;">💾 Save Profile & Logo</button> ';
  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function previewInstitutionLogo(input) {
  if (!input.files || !input.files[0]) return;
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = document.getElementById("ipLogoPreview");
    if (img) {
      img.src = e.target.result;
      img.style.display = "inline-block";
    }
  };
  reader.readAsDataURL(input.files[0]);
}

function saveInstitutionProfile() {
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (!mySchool) return;
  
  var existing = getSchoolBranding(mySchool) || {};
  var fileInput = document.getElementById("ipLogoFile");
  
  function commitProfile(badgeDataUrl) {
    var profiles = getInstitutionProfiles();
    var idx = profiles.findIndex(function(p) {
      return ipSameSchool(p.institution || p.school || p.schoolName, mySchool);
    });
    
    var record = {
      institution: mySchool,
      school: mySchool,
      schoolName: mySchool,
      motto: document.getElementById("ipMotto").value.trim(),
      address: document.getElementById("ipAddress").value.trim(),
      phone: document.getElementById("ipPhone").value.trim(),
      email: document.getElementById("ipEmail").value.trim(),
      themeColor: document.getElementById("ipThemeColor").value || "#003366",
      badge: badgeDataUrl || existing.badge || ""
    };
    
    if (idx !== -1) profiles[idx] = record;
    else profiles.push(record);
    
    var jsonStr = JSON.stringify(profiles);
    localStorage.setItem("institutionProfiles", jsonStr);
    
    function done() {
      alert("✅ School Profile & Logo saved!");
      institutionProfileManager();
    }
    
    if (typeof asooDb !== "undefined" && asooDb) {
      asooDb.collection("asoo_platform_data").doc("institutionProfiles").set({
        data: jsonStr,
        updatedAt: new Date().toISOString()
      }).then(done).catch(function() { done(); });
    } else {
      done();
    }
  }
  
  if (fileInput && fileInput.files && fileInput.files[0]) {
    var file = fileInput.files[0];
    if (file.size > 350 * 1024) {
      alert("⚠ Please choose a logo image under 350 KB so it syncs fast across phones.");
      return;
    }
    var reader = new FileReader();
    reader.onload = function(e) { commitProfile(e.target.result); };
    reader.readAsDataURL(file);
  } else {
    commitProfile("");
  }
}

function renderStudentInstitutionBanner() {
  var card = document.getElementById("institutionProfileCard");
  if (!card) return;
  var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return;
  var schoolName = student.institution || student.school || "";
  if (!schoolName) return;
  card.innerHTML = buildSchoolBrandBanner(schoolName, "Official Student Portal");
}