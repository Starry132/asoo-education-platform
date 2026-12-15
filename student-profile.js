/* =========================================
   STUDENT PROFILE MANAGER
========================================= */

function studentProfileManager() {
  
  let student =
    JSON.parse(localStorage.getItem("loggedInStudent"));
  
  if (!student) {
    
    alert("Please login first.");
    
    window.location.href = "login.html";
    
    return;
    
  }
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>👤 My Profile</h2>';
  
  html += '<br>';
  
  html += '<center>';

html += '<img id="studentPhotoPreview" src="' +
  ((student.photo) ? student.photo : "https://via.placeholder.com/120") +
  '" style="width:120px;height:120px;border-radius:50%;border:3px solid #003366;object-fit:cover;background:#eee;"><br><br>';

html += '</center>';
  
  html += '<label><b>📷 Profile Picture</b></label><br><br>';
  
  html += '<input type="file" id="studentPhoto" accept="image/*" onchange="previewStudentPhoto(event)"><br><br>';
  
  html += '<p>View and update your account information.</p><br>';
  
  html += '<label><b>Full Name</b></label><br><br>';
  html += '<input id="profileFullName" value="' + (student.fullName || "") + '"><br><br>';
  
  html += '<label><b>Phone Number</b></label><br><br>';
  html += '<input id="profilePhone" value="' + (student.phone || "") + '"><br><br>';
  
  html += '<label><b>Email Address</b></label><br><br>';
  html += '<input id="profileEmail" value="' + (student.email || "") + '"><br><br>';
  
  html += '<label><b>🎓 Student ID</b></label><br><br>';
html += '<input value="' + (student.studentId || "Not Assigned") + '" readonly><br><br>';

html += '<label><b>🏫 Department</b></label><br><br>';
html += '<input value="' + (student.department || "") + '" readonly><br><br>';

html += '<label><b>📚 Programme</b></label><br><br>';
html += '<input value="' + (student.programme || "") + '" readonly><br><br>';

html += '<label><b>🎯 Level</b></label><br><br>';
html += '<input value="' + (student.level || "") + '" readonly><br><br>';

html += '<label><b>🟢 Account Status</b></label><br><br>';
html += '<input value="' + (student.status || "Active") + '" readonly><br><br>';
  
  html += '<label><b>Parent / Guardian Name</b></label><br><br>';
  
  html += '<hr><br>';

html += '<h3>🎓 Academic Information</h3><br>';

html += '<label><b>Institution</b></label><br><br>';
html += '<input value="' + (student.institution || "") + '" readonly><br><br>';

html += '<label><b>Admission Number</b></label><br><br>';
html += '<input value="' + (student.admissionNumber || "Pending") + '" readonly><br><br>';

html += '<label><b>Date Registered</b></label><br><br>';
html += '<input value="' + (student.createdAt || "") + '" readonly><br><br>';
  
  html += '<input id="profileParentName" value="' + (student.parentName || "") + '"><br><br>';
  
  html += '<label><b>Parent Phone</b></label><br><br>';
  html += '<input id="profileParentPhone" value="' + (student.parentPhone || "") + '"><br><br>';
  
  html += '<label><b>Parent Email</b></label><br><br>';
  html += '<input id="profileParentEmail" value="' + (student.parentEmail || "") + '"><br><br>';
  
  html += '<button onclick="saveStudentProfile()">💾 Save Changes</button> ';
  
  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   SAVE STUDENT PROFILE
========================================= */

function saveStudentProfile() {
  
  let student = getLoggedInStudent();
  
  if (!student) {
    alert("Please login first.");
    return;
  }
  
  student.fullName =
    document.getElementById("profileFullName").value.trim();
  
  student.phone =
    document.getElementById("profilePhone").value.trim();
  
  student.email =
    document.getElementById("profileEmail").value.trim();
  
  student.parentName =
    document.getElementById("profileParentName").value.trim();
  
  student.parentPhone =
    document.getElementById("profileParentPhone").value.trim();
  
  student.parentEmail =
    document.getElementById("profileParentEmail").value.trim();
  
  if (uploadedStudentPhoto !== "") {
  
  student.photo = uploadedStudentPhoto;
  
}
  
  // Save logged in student
  saveLoggedInStudent(student);
  
  // Update student database
  let students = getStudents();
  
  let index = students.findIndex(function(item) {
    
    return item.id === student.id;
    
  });
  
  if (index >= 0) {
    
    students[index] = student;
    
    saveStudents(students);
    
  }
  
  alert("✅ Profile Updated Successfully!");

window.location.href = "index.html";

}

/* =========================================
   STUDENT PHOTO PREVIEW
========================================= */

let uploadedStudentPhoto = "";

function previewStudentPhoto(event) {
  
  let file = event.target.files[0];
  
  if (!file) return;
  
  let reader = new FileReader();
  
  reader.onload = function(e) {
    
    uploadedStudentPhoto = e.target.result;
    
    document.getElementById("studentPhotoPreview").src =
      uploadedStudentPhoto;
    
  };
  
  reader.readAsDataURL(file);
  
}

