function initCourses() {
  var courses = JSON.parse(localStorage.getItem("courseBank"));
  if (!courses || courses.length === 0) {
    courses = [
      { name: "Mathematics", level: "100 Level" },
      { name: "English", level: "100 Level" },
      { name: "Physics", level: "100 Level" },
      { name: "Chemistry", level: "100 Level" },
      { name: "Biology", level: "100 Level" },
      { name: "Computer Science", level: "100 Level" }
    ];
    localStorage.setItem("courseBank", JSON.stringify(courses));
  }
}

function libraryBank() {
  initCourses();
  var html = '<div class="card">';
  html += '<h2>📚 Library Bank</h2>';
  html += '<p>Manage all digital learning materials (Lessons, PDF, DOCX, PPT, Video, Audio, Worksheets).</p>';
  
  var library = JSON.parse(localStorage.getItem("libraryBank")) || [];
  
  html += '<br><div class="stats-grid">';
  html += '<div class="stat-card">';
  html += '<h2>' + library.length + '</h2>';
  html += '<p>Total Materials</p>';
  html += '</div></div><br>';
  
  html += '<div class="navigation-row"><div class="library-bank-buttons">';
  html += '<button onclick="addLibraryMaterial()">➕ Add Material</button>';
  html += '<button onclick="viewLibraryMaterials()">📖 View Materials</button>';
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div></div></div>';
  
  document.getElementById("app").innerHTML = html;
}

function addLibraryMaterial() {
  initCourses();
  var html = '<div class="card">';
  html += '<h2>➕ Add Library Material</h2>';
  html += '<input id="matTitle" placeholder="Material Title"><br><br>';
  
  var courses = JSON.parse(localStorage.getItem("courseBank")) || [];
  html += '<select id="matCourse">';
  html += '<option value="">-- Select Course --</option>';
  
  for (var i = 0; i < courses.length; i++) {
    var cName = typeof courses[i] === "string" ? courses[i] : (courses[i].name || courses[i].courseName || "General");
    var cLevel = typeof courses[i] === "object" && courses[i].level ? " (" + courses[i].level + ")" : "";
    html += '<option value="' + cName + '">' + cName + cLevel + '</option>';
  }
  html += '</select><br><br>';
  
  html += '<label><b>📅 Semester</b></label><br><br>';
  html += '<select id="matSemester">';
  html += '<option value="">-- Select Semester --</option>';
  var semesters = JSON.parse(localStorage.getItem("academicSemesters")) || [];
  for (var j = 0; j < semesters.length; j++) {
    var sName = typeof semesters[j] === "string" ? semesters[j] : semesters[j].name;
    html += '<option value="' + sName + '">' + sName + '</option>';
  }
  html += '</select><br><br>';
  
  html += '<label><b>📂 Material Format</b></label><br><br>';
  html += '<select id="matType" onchange="toggleLibraryMaterialInput()">';
  html += '<option value="Lesson">📝 Lesson (Text)</option>';
  html += '<option value="PDF">📕 PDF Document</option>';
  html += '<option value="DOCX">📘 Word Document (DOCX)</option>';
  html += '<option value="PPT">📙 PowerPoint (PPT / PPTX)</option>';
  html += '<option value="WS">📋 Worksheet (WS)</option>';
  html += '<option value="Video">🎬 Video Lecture</option>';
  html += '<option value="Audio">🎧 Audio Lecture</option>';
  html += '</select><br><br>';
  
  html += '<div id="fileSection" style="display:none;">';
  html += '<label><b>Upload File</b></label><br><br>';
  html += '<input type="file" id="matFile"><br><br>';
  html += '<label><b>OR Paste Media / Cloud Link (Recommended for Large Videos/Audios)</b></label><br><br>';
  html += '<input type="url" id="matUrl" placeholder="https://... (Optional if file uploaded)"><br><br>';
  html += '</div>';
  
  html += '<textarea id="matContent" placeholder="Write lesson content here..." rows="6"></textarea><br><br>';
  html += '<button onclick="saveLibraryMaterial()">💾 Save Material</button> ';
  html += '<button onclick="libraryBank()">⬅ Back</button>';
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
}

function toggleLibraryMaterialInput() {
  var type = document.getElementById("matType").value;
  var fileSection = document.getElementById("fileSection");
  var contentBox = document.getElementById("matContent");
  var fileInput = document.getElementById("matFile");

  if (type === "Lesson") {
    fileSection.style.display = "none";
    contentBox.style.display = "block";
  } else {
    fileSection.style.display = "block";
    contentBox.style.display = "none";

    if (type === "PDF") fileInput.accept = ".pdf,application/pdf";
    else if (type === "DOCX") fileInput.accept = ".doc,.docx";
    else if (type === "PPT") fileInput.accept = ".ppt,.pptx";
    else if (type === "WS") fileInput.accept = ".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg";
    else if (type === "Video") fileInput.accept = "video/*";
    else if (type === "Audio") fileInput.accept = "audio/*";
  }
}

function saveLibraryMaterial() {
  var title = document.getElementById("matTitle").value.trim();
  var course = document.getElementById("matCourse").value;
  var semester = document.getElementById("matSemester").value || "First Semester";
  var type = document.getElementById("matType").value;
  var content = document.getElementById("matContent").value.trim();

  if (title === "" || course === "") {
    alert("⚠ Please enter Material Title and select a Course.");
    return;
  }

  var library = JSON.parse(localStorage.getItem("libraryBank")) || [];

  if (type === "Lesson") {
    if (content === "") {
      alert("⚠ Please write the lesson content.");
      return;
    }
    library.push({
      id: Date.now(),
      title: title,
      course: course,
      semester: semester,
      type: type,
      content: content
    });
    localStorage.setItem("libraryBank", JSON.stringify(library));
    alert("✅ Lesson saved successfully!");
    libraryBank();
    return;
  }

  var fileInput = document.getElementById("matFile");
  var mediaUrl = document.getElementById("matUrl").value.trim();

  if ((!fileInput.files || !fileInput.files[0]) && mediaUrl === "") {
    alert("⚠ Please either upload a file OR paste a media link.");
    return;
  }

  if (mediaUrl !== "") {
    library.push({
      id: Date.now(),
      title: title,
      course: course,
      semester: semester,
      type: type,
      content: mediaUrl,
      fileName: title + " (" + type + " Link)",
      isLink: true
    });
    localStorage.setItem("libraryBank", JSON.stringify(library));
    alert("✅ " + type + " link saved successfully!");
    libraryBank();
    return;
  }

  var file = fileInput.files[0];
  if (file.size > 3 * 1024 * 1024) {
    alert("⚠ File is larger than 3MB. For large Videos or Audios, paste a Cloud or YouTube link in the URL box.");
    return;
  }

  var reader = new FileReader();
  reader.onload = function(e) {
    try {
      library.push({
        id: Date.now(),
        title: title,
        course: course,
        semester: semester,
        type: type,
        content: e.target.result,
        fileName: file.name,
        isLink: false
      });
      localStorage.setItem("libraryBank", JSON.stringify(library));
      alert("✅ " + type + " uploaded successfully!");
      libraryBank();
    } catch (err) {
      alert("❌ Browser storage is full. Please paste a Cloud or YouTube link instead.");
    }
  };
  reader.readAsDataURL(file);
}

function viewLibraryMaterials() {
  var library = JSON.parse(localStorage.getItem("libraryBank")) || [];
  var html = '<div class="card">';
  html += '<h2>📖 Library Materials</h2>';

  if (library.length === 0) {
    html += '<p>No materials have been added yet.</p>';
  } else {
    for (var i = 0; i < library.length; i++) {
      var item = library[i];
      var displayCourse = item.course && item.course !== "undefined" ? item.course : "General Studies";
      var displaySem = item.semester || "First Semester";

      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += '<h3>' + item.title + '</h3>';
      html += '<p><b>Course:</b> ' + displayCourse + '</p>';
      html += '<p><b>Semester:</b> ' + displaySem + '</p>';
      html += '<p><b>Format:</b> ' + item.type + '</p>';

      if (item.type === "Lesson") {
        html += '<p style="white-space:pre-line;">' + item.content + '</p>';
      } else if (item.type === "Video" && !item.isLink) {
        html += '<video controls style="width:100%;max-height:240px;border-radius:8px;margin-top:8px;"><source src="' + item.content + '"></video>';
      } else if (item.type === "Audio" && !item.isLink) {
        html += '<audio controls style="width:100%;margin-top:8px;"><source src="' + item.content + '"></audio>';
      } else if (item.isLink) {
        html += '<p>🔗 <a href="' + item.content + '" target="_blank">Open ' + item.type + ' Link</a></p>';
      } else {
        html += '<p>📎 ' + (item.fileName || item.type + " File") + ' — <a href="' + item.content + '" download="' + (item.fileName || "material") + '">⬇ Download</a></p>';
      }

      html += '<br>';
      html += '<button onclick="editLibraryMaterial(' + item.id + ')">✏ Edit</button> ';
      html += '<button onclick="deleteLibraryMaterialPage(' + item.id + ')">🗑 Delete</button>';
      html += '</div>';
    }
  }

  html += '<button onclick="libraryBank()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function editLibraryMaterial(id) {
  var library = JSON.parse(localStorage.getItem("libraryBank")) || [];
  var material = library.find(function(m) { return m.id === id; });
  if (!material) {
    alert("Material not found.");
    return;
  }

  var safeCourse = material.course && material.course !== "undefined" ? material.course : "";
  var html = '<div class="card">';
  html += '<h2>✏ Edit Material</h2>';
  html += '<input id="editLibraryMatTitle" value="' + material.title + '"><br><br>';
  html += '<input id="editLibraryMatCourse" placeholder="Course Name" value="' + safeCourse + '"><br><br>';
  if (material.type === "Lesson" || material.isLink) {
    html += '<textarea id="editLibraryMatContent" rows="6">' + material.content + '</textarea><br><br>';
  }
  html += '<button onclick="updateLibraryMaterial(' + id + ')">💾 Save Changes</button> ';
  html += '<button onclick="viewLibraryMaterials()">⬅ Back</button>';
  html += '</div>';

  document.getElementById("app").innerHTML = html;
}

function updateLibraryMaterial(id) {
  var library = JSON.parse(localStorage.getItem("libraryBank")) || [];
  for (var i = 0; i < library.length; i++) {
    if (library[i].id === id) {
      library[i].title = document.getElementById("editLibraryMatTitle").value.trim();
      library[i].course = document.getElementById("editLibraryMatCourse").value.trim() || "General Studies";
      var contentBox = document.getElementById("editLibraryMatContent");
      if (contentBox) library[i].content = contentBox.value.trim();
      break;
    }
  }
  localStorage.setItem("libraryBank", JSON.stringify(library));
  alert("✅ Material updated successfully!");
  viewLibraryMaterials();
}

function deleteLibraryMaterialPage(id) {
  var library = JSON.parse(localStorage.getItem("libraryBank")) || [];
  var material = library.find(function(m) { return m.id === id; });
  if (!material) return alert("Material not found.");

  var html = '<div class="card"><h2>🗑 Delete Material</h2>';
  html += '<p><b>Title:</b> ' + material.title + '</p>';
  html += '<p><b>Course:</b> ' + (material.course || "General Studies") + '</p><br>';
  html += '<p style="color:red;"><b>⚠️ Confirm delete?</b></p><br>';
  html += '<button onclick="confirmDeleteLibraryMaterial(' + id + ')" style="background:red;color:white;">🗑 Delete Material</button> ';
  html += '<button onclick="viewLibraryMaterials()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function confirmDeleteLibraryMaterial(id) {
  var library = JSON.parse(localStorage.getItem("libraryBank")) || [];
  var newLibrary = library.filter(function(m) { return m.id !== id; });
  localStorage.setItem("libraryBank", JSON.stringify(newLibrary));
  alert("✅ Material deleted successfully!");
  viewLibraryMaterials();
}
