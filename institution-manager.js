/* =========================================
   INSTITUTION MANAGER (DEVELOPER ADMIN + LOGOS)
========================================= */

function institutionManager() {
  var html = '<div class="card">';
  html += '<h2>🏛 Institution Manager</h2>';
  html += '<p style="color:#666;">View all registered institutions and their uploaded school logos.</p><br>';
  html += '<button onclick="addInstitutionForm()">➕ Add Institution</button> ';
  html += '<button onclick="viewInstitutions()">👁 View Institutions</button> ';
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function addInstitutionForm() {
  var html = '<div class="card">';
  html += '<h2>➕ Add Institution</h2><br>';
  html += '<label><b>Institution Name</b></label><br>';
  html += '<input type="text" id="instNameInput" placeholder="Enter Institution Name"><br><br>';
  html += '<button onclick="saveNewInstitution()">💾 Save Institution</button> ';
  html += '<button onclick="institutionManager()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function saveNewInstitution() {
  var name = document.getElementById("instNameInput").value.trim();
  if (!name) {
    alert("⚠ Please enter Institution Name.");
    return;
  }
  var list = JSON.parse(localStorage.getItem("institutionBank")) || [];
  var dup = list.find(function(i) {
    return (i.name || i.schoolName || "").trim().toLowerCase() === name.toLowerCase();
  });
  if (dup) {
    alert("⚠ Institution already exists.");
    return;
  }
  list.push({
    id: Date.now(),
    name: name,
    school: name,
    institution: name,
    status: "Active"
  });
  var jsonStr = JSON.stringify(list);
  localStorage.setItem("institutionBank", jsonStr);
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("institutionBank").set({
      data: jsonStr,
      updatedAt: new Date().toISOString()
    }).catch(function() {});
  }
  alert("✅ Institution added!");
  viewInstitutions();
}

function viewInstitutions() {
  var insts = JSON.parse(localStorage.getItem("institutionBank")) || [];
  var schools = JSON.parse(localStorage.getItem("schools")) || [];
  var profiles = JSON.parse(localStorage.getItem("institutionProfiles")) || [];
  
  var merged = [];
  var seen = {};
  
  function addItem(name, status, extra) {
    var cleanName = (name || "").trim();
    if (!cleanName) return;
    var key = cleanName.toLowerCase();
    if (seen[key]) return;
    seen[key] = true;
    
    var prof = profiles.find(function(p) {
      return (p.institution || p.school || p.schoolName || "").trim().toLowerCase() === key;
    }) || {};
    
    merged.push({
      name: cleanName,
      status: status || "Active",
      badge: prof.badge || "",
      motto: prof.motto || "",
      address: prof.address || (extra && extra.address) || "",
      email: prof.email || (extra && extra.email) || "",
      phone: prof.phone || (extra && extra.phone) || "",
      themeColor: prof.themeColor || "#003366"
    });
  }
  
  schools.forEach(function(s) { addItem(s.name || s.schoolName, s.status, s); });
  insts.forEach(function(i) {
    var label = typeof i === "string" ? i : (i.name || i.schoolName || i.institution);
    addItem(label, (i && i.status) || "Active", i);
  });
  
  var html = '<div class="card">';
  html += '<h2>🏛 Registered Institutions (' + merged.length + ')</h2><br>';
  
  if (merged.length === 0) {
    html += '<p>No institutions registered yet.</p>';
  } else {
    for (var i = 0; i < merged.length; i++) {
      var item = merged[i];
      var logoHtml = item.badge ?
        '<img src="' + item.badge + '" alt="Logo" style="width:64px;height:64px;object-fit:contain;border:2px solid ' + item.themeColor + ';border-radius:10px;padding:4px;background:white;flex-shrink:0;">' :
        '<div style="width:64px;height:64px;border:1px dashed #aaa;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:11px;color:#777;flex-shrink:0;">No Logo</div>';
      
      html += '<div style="display:flex;gap:14px;align-items:center;border:1px solid #ddd;border-left:5px solid ' + item.themeColor + ';padding:14px;border-radius:10px;margin-bottom:14px;">';
      html += logoHtml;
      html += '<div>';
      html += '<h3 style="margin:0 0 4px 0;">' + item.name + '</h3>';
      if (item.motto) html += '<p style="margin:0 0 4px 0;font-style:italic;color:#555;">"' + item.motto + '"</p>';
      html += '<p style="margin:0;"><b>Status:</b> ' + item.status + '</p>';
      if (item.address) html += '<p style="margin:2px 0 0 0;"><small>' + item.address + '</small></p>';
      html += '</div></div>';
    }
  }
  
  html += '<button onclick="institutionManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}