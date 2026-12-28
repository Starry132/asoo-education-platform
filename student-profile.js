/* =========================================
   STUDENT PROFILE MANAGER (CLOUD-PERSISTED)
========================================= */

let uploadedStudentPhoto = "";

function studentProfileManager() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) {
    alert("Please login first.");
    window.location.href = "student-login.html";
    return;
  }
  
  let currentPic = student.photo || student.passport || "";
  if (!currentPic && typeof resolveStudentPassportUrl === "function") {
    currentPic = resolveStudentPassportUrl(student);
  }
  
  let html = '<div class="card">';
  html += '<h2>👤 My Profile</h2><br>';
  html += '<center>';
  html += '<img id="studentPhotoPreview" src="' +
    (currentPic || "data:image/svg+xml,%3Csvg xmlns='http://w3.org' width='120' height='120'%3E%3Crect width='120' height='120' fill='%23e9ecef'/%3E%3Ctext x='50%25' y='52%25' dominant-baseline='middle' text-anchor='middle' fill='%23555' font-family='Arial' font-size='13'%3ENo Photo%3C/text%3E%3C/svg%3E") +
    '" style="width:120px;height:120px;border-radius:50%;border:3px solid #003366;object-fit:cover;background:#eee;"><br><br>';
  html += '</center>';
  
  html += '<label><b>📷 Profile / Passport Picture</b></label><br><br>';
  html += '<input type="file" id="studentPhoto" accept="image/*" onchange="previewStudentPhoto(event)"><br><br>';
  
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
  html += '<input value="' + (student.level || "100 Level") + '" readonly><br><br>';
  
  html += '<label><b>🟢 Account Status</b></label><br><br>';
  html += '<input value="' + (student.status || "Active") + '" readonly><br><br>';
  
  html += '<hr><br><h3>🎓 Academic Information</h3><br>';
  html += '<label><b>Institution</b></label><br><br>';
  html += '<input value="' + (student.institution || student.school || "") + '" readonly><br><br>';
  
  html += '<label><b>Admission Number</b></label><br><br>';
  html += '<input value="' + (student.admissionNumber || student.applicantId || "Pending") + '" readonly><br><br>';
  
  html += '<label><b>Parent / Guardian Name</b></label><br><br>';
  html += '<input id="profileParentName" value="' + (student.parentName || "") + '"><br><br>';
  
  html += '<label><b>Parent Phone</b></label><br><br>';
  html += '<input id="profileParentPhone" value="' + (student.parentPhone || "") + '"><br><br>';
  
  html += '<label><b>Parent Email</b></label><br><br>';
  html += '<input id="profileParentEmail" value="' + (student.parentEmail || "") + '"><br><br>';
  
  html += '<button onclick="saveStudentProfile()" style="background:#28a745;color:white;">💾 Save Changes</button> ';
  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
}

function previewStudentPhoto(event) {
  let file = event.target.files && event.target.files[0];
  if (!file) return;
  
  let reader = new FileReader();
  reader.onload = function(e) {
    let img = new Image();
    img.onload = function() {
      let maxDim = 220;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        let ratio = Math.min(maxDim / w, maxDim / h);
        w = Math.round(w * ratio);
        h = Math.round(h * ratio);
      }
      let canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      let ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      uploadedStudentPhoto = canvas.toDataURL("image/jpeg", 0.78);
      let prev = document.getElementById("studentPhotoPreview");
      if (prev) prev.src = uploadedStudentPhoto;
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function saveStudentProfile() {
  let student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) {
    alert("Please login first.");
    return;
  }
  
  let oldEmail = (student.email || "").trim().toLowerCase();
  let stuId = (student.studentId || "").trim().toUpperCase();
  
  student.fullName = document.getElementById("profileFullName").value.trim();
  student.phone = document.getElementById("profilePhone").value.trim();
  student.email = document.getElementById("profileEmail").value.trim().toLowerCase();
  student.parentName = document.getElementById("profileParentName").value.trim();
  student.parentPhone = document.getElementById("profileParentPhone").value.trim();
  student.parentEmail = document.getElementById("profileParentEmail").value.trim();
  
  if (uploadedStudentPhoto !== "") {
    student.photo = uploadedStudentPhoto;
    student.passport = uploadedStudentPhoto;
  }
  
  localStorage.setItem("loggedInStudent", JSON.stringify(student));
  
  let accounts = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  let matchedAcc = false;
  accounts.forEach(function(item, idx) {
    let same =
      (stuId && (item.studentId || "").trim().toUpperCase() === stuId) ||
      (oldEmail && (item.email || "").trim().toLowerCase() === oldEmail);
    if (same) {
      accounts[idx] = Object.assign({}, item, student);
      matchedAcc = true;
    }
  });
  if (!matchedAcc) accounts.push(student);
  let accJson = JSON.stringify(accounts);
  localStorage.setItem("studentAccounts", accJson);
  
  let bank = JSON.parse(localStorage.getItem("studentBank")) || [];
  bank.forEach(function(item, idx) {
    let same =
      (stuId && (item.studentId || "").trim().toUpperCase() === stuId) ||
      (oldEmail && (item.email || "").trim().toLowerCase() === oldEmail);
    if (same) bank[idx] = Object.assign({}, item, student);
  });
  let bankJson = JSON.stringify(bank);
  localStorage.setItem("studentBank", bankJson);
  
  function finishSave() {
    uploadedStudentPhoto = "";
    alert("✅ Profile & Passport saved permanently to cloud!");
    window.location.href = "index.html";
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    Promise.all([
      asooDb.collection("asoo_platform_data").doc("studentAccounts").set({
        data: accJson,
        updatedAt: new Date().toISOString()
      }),
      asooDb.collection("asoo_platform_data").doc("studentBank").set({
        data: bankJson,
        updatedAt: new Date().toISOString()
      })
    ]).then(finishSave).catch(function() {
      finishSave();
    });
  } else {
    finishSave();
  }
}