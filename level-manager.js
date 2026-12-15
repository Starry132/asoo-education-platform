function levelManager() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🎓 Level Manager</h2>';
  
  html += '<p>Manage all academic levels.</p><br>';
  
  html += '<button onclick="addLevel()">➕ Add Level</button> ';
  
  html += '<button onclick="viewLevels()">📖 View Levels</button> ';
  
  html += '<button onclick="editLevels()">✏ Edit Levels</button> ';
  
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function addLevel() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Add Level</h2>';
  
  html += '<label><b>🏛 Institution</b></label><br><br>';
  
  html += '<select id="levelInstitution"></select><br><br>';
  
  html += '<label><b>🎓 Level Name</b></label><br><br>';
  
  html += '<input id="levelName" placeholder="Example: 100 Level, ND I, HND II"><br><br>';
  
  html += '<button onclick="saveLevel()">💾 Save Level</button> ';
  
  html += '<button onclick="levelManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
  loadLevelInstitutionDropdown();
  
}

function loadLevelInstitutionDropdown() {
  
  var select = document.getElementById("levelInstitution");
  
  if (!select) return;
  
  var institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Institution</option>';
  
  for (var i = 0; i < institutions.length; i++) {
    
    select.innerHTML +=
      '<option value="' +
      institutions[i].name +
      '">' +
      institutions[i].name +
      '</option>';
    
  }
  
}

function saveLevel() {
  
  var institution =
    document.getElementById("levelInstitution").value;
  
  var level =
    document.getElementById("levelName").value.trim();
  
  if (institution === "" || level === "") {
    
    alert("Please complete all fields.");
    
    return;
    
  }
  
  var levels =
    JSON.parse(localStorage.getItem("levelBank")) || [];
  
  // Prevent duplicate level in the same institution
  for (var i = 0; i < levels.length; i++) {
    
    if (
      levels[i].institution === institution &&
      levels[i].name.toLowerCase() === level.toLowerCase()
    ) {
      
      alert("This level already exists for this institution.");
      
      return;
      
    }
    
  }
  
  levels.push({
    
    id: Date.now(),
    
    institution: institution,
    
    name: level,
    
    status: "Active"
    
  });
  
  localStorage.setItem(
    "levelBank",
    JSON.stringify(levels)
  );
  
  alert("✅ Level added successfully!");
  
  levelManager();
  
}

function viewLevels() {
  
  var levels =
    JSON.parse(localStorage.getItem("levelBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🎓 All Levels</h2>';
  
  if (levels.length === 0) {
    
    html += '<p>No levels have been added yet.</p>';
    
  } else {
    
    for (var i = 0; i < levels.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      
      html += '<h3>' + levels[i].name + '</h3>';
      
      html += '<p><b>Institution:</b> ' + levels[i].institution + '</p>';
      
      html += '<p><b>Status:</b> ' + levels[i].status + '</p>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<br>';
  
  html += '<button onclick="levelManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editLevels() {
  
  var levels =
    JSON.parse(localStorage.getItem("levelBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Levels</h2>';
  
  if (levels.length === 0) {
    
    html += '<p>No levels available.</p>';
    
  } else {
    
    for (var i = 0; i < levels.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      
      html += '<h3>' + levels[i].name + '</h3>';
      
      html += '<p><b>Institution:</b> ' + levels[i].institution + '</p>';
      
      html += '<button onclick="editLevelForm(' + i + ')">✏ Edit</button> ';
      
      html += '<button onclick="deleteLevel(' + i + ')">🗑 Delete</button>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<br>';
  
  html += '<button onclick="levelManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editLevelForm(index) {
  
  var levels =
    JSON.parse(localStorage.getItem("levelBank")) || [];
  
  var institutions =
    JSON.parse(localStorage.getItem("institutionBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Level</h2>';
  
  html += '<label><b>🏛 Institution</b></label><br><br>';
  
  html += '<select id="editLevelInstitution">';
  
  for (var i = 0; i < institutions.length; i++) {
    
    html += '<option value="' + institutions[i].name + '"';
    
    if (institutions[i].name === levels[index].institution) {
      
      html += ' selected';
      
    }
    
    html += '>';
    
    html += institutions[i].name;
    
    html += '</option>';
    
  }
  
  html += '</select><br><br>';
  
  html += '<label><b>🎓 Level Name</b></label><br><br>';
  
  html += '<input id="editLevelName" value="' + levels[index].name + '"><br><br>';
  
  html += '<button onclick="updateLevel(' + index + ')">💾 Save Changes</button> ';
  
  html += '<button onclick="editLevels()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function updateLevel(index) {
  
  var levels =
    JSON.parse(localStorage.getItem("levelBank")) || [];
  
  var institution =
    document.getElementById("editLevelInstitution").value;
  
  var level =
    document.getElementById("editLevelName").value.trim();
  
  if (institution === "" || level === "") {
    
    alert("Please complete all fields.");
    
    return;
    
  }
  
  // Prevent duplicate level in the same institution
  for (var i = 0; i < levels.length; i++) {
    
    if (
      i !== index &&
      levels[i].institution === institution &&
      levels[i].name.toLowerCase() === level.toLowerCase()
    ) {
      
      alert("This level already exists for this institution.");
      
      return;
      
    }
    
  }
  
  levels[index].institution = institution;
  levels[index].name = level;
  
  localStorage.setItem(
    "levelBank",
    JSON.stringify(levels)
  );
  
  alert("✅ Level updated successfully!");
  
  editLevels();
  
}

function deleteLevel(index) {
  
  var levels =
    JSON.parse(localStorage.getItem("levelBank")) || [];
  
  if (!confirm("⚠ Are you sure you want to delete this level?")) {
    
    return;
    
  }
  
  levels.splice(index, 1);
  
  localStorage.setItem(
    "levelBank",
    JSON.stringify(levels)
  );
  
  alert("✅ Level deleted successfully!");
  
  editLevels();
  
}