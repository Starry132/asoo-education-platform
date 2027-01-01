/* =========================================
   APPLICANT MANAGER - PART 1
========================================= */

function checkApplicationStatus() {
  let applicationId = document.getElementById("applicationId").value.trim();

  if (applicationId === "") {
    alert("⚠ Please enter your Application ID.");
    return;
  }

  let applicantBank = JSON.parse(localStorage.getItem("applicantBank")) || [];

  let applicant = applicantBank.find(function(item) {
    return item.applicantId === applicationId;
  });

  if (!applicant) {
    document.getElementById("applicationDashboard").innerHTML =
      "<p style='color:red;'><b>❌ Application not found.</b></p>";
    return;
  }

  let html = "";
  html += '<div class="card">';
  html += '<h2>👤 Applicant Dashboard</h2>';
  html += '<hr>';
  html += '<p><b>👤 Full Name:</b> ' + applicant.fullName + '</p>';
  html += '<p><b>🆔 Application ID:</b> ' + applicant.applicantId + '</p>';
  html += '<p><b>🏫 Department:</b> ' + applicant.department + '</p>';
  html += '<p><b>📚 Programme:</b> ' + applicant.programme + '</p>';
  html += '<p><b>📅 Date Applied:</b> ' + applicant.createdAt + '</p>';
  html += "<hr>";

  html += "<h3>📌 Admission Progress</h3><br>";

  if (applicant.status === "Pending") {
    html += "<div class='card' style='background:#fff3cd;border-left:6px solid orange;'>";
    html += "✅ Application Submitted<br><br>";
    html += "🟡 Under Review<br><br>";
    html += "⬜ Admission Decision Pending";
    html += "</div><br>";
    html += "<p style='color:orange;'><b>🟡 Your application is under review.</b></p>";
  }

  if (applicant.status === "Approved") {
    html += "<div class='card' style='background:#d4edda;border-left:6px solid green;'>";
    html += "✅ Application Submitted<br><br>";
    html += "✅ Documents Reviewed<br><br>";
    html += "🎉 Admission Approved";
    html += "</div><br>";
    html += "<p style='color:green;'><b>🎉 Congratulations! You have been admitted.</b></p>";
    html += "<hr>";
    html += "<p><b>🎓 Student ID:</b> " + (applicant.studentId || "Assigned on Portal") + "</p>";

    if (applicant.password) {
      html += "<p><b>🔑 Password:</b> Use the password you created during registration.</p>";
    } else {
      html += "<p><b>🔑 Temporary Password:</b> " + applicant.temporaryPassword + "</p>";
      html += "<p style='color:red;'><b>⚠ Change your password after first login.</b></p>";
    }

    html += "<hr>";
    html += "<h3>⚡ Available Actions</h3><br>";
    html += "<button onclick=\"printApplicantAdmissionLetter('" + applicant.applicantId + "')\">📄 Print Admission Letter</button><br><br>";
    html += "<button onclick=\"window.location.href='student-login.html'\">🚀 Student Login</button><br><br>";
  }

  if (applicant.status === "Rejected") {
    html += "<div class='card' style='background:#f8d7da;border-left:6px solid red;'>";
    html += "✅ Application Submitted<br><br>";
    html += "✅ Documents Reviewed<br><br>";
    html += "❌ Admission Rejected";
    html += "</div><br>";
    html += "<p style='color:red;'><b>❌ Application Rejected.</b></p>";

    if (applicant.rejectionReason) {
      html += "<p><b>Reason:</b> " + applicant.rejectionReason + "</p>";
    }
  }

  html += "</div>";
  document.getElementById("applicationDashboard").innerHTML = html;
}

function printMyAdmissionLetter(applicantId) {
  let applicantBank = JSON.parse(localStorage.getItem("applicantBank")) || [];

  let applicant = applicantBank.find(function(item) {
    return item.applicantId === applicantId;
  });

  if (!applicant) {
    alert("Admission record not found.");
    return;
  }

  let win = window.open("", "_blank");

  win.document.write(
    '<html><head><title>Admission Letter</title></head>' +
    '<body style="font-family:Arial;padding:40px;">' +
    '<h2 style="text-align:center;">🎓 ' + (applicant.school || "ASOO EDUCATION PLATFORM") + '</h2>' +
    '<h3 style="text-align:center;">OFFICIAL ADMISSION LETTER</h3><hr>' +
    '<p>Dear <b>' + applicant.fullName + '</b>,</p>' +
    '<p>Congratulations! You have been offered provisional admission into <b>' + applicant.programme +
    '</b> under the <b>' + applicant.department + '</b>.</p>' +
    '<p><b>Application ID:</b> ' + applicant.applicantId + '</p>' +
    '<p><b>Student ID:</b> ' + (applicant.studentId || "") + '</p>' +
    '<p><b>Status:</b> ' + applicant.status + '</p>' +
    '<br><br><p>Congratulations and welcome.</p></body></html>'
  );

  win.document.close();
  win.print();
}

function printApplicantAdmissionLetter(applicantId) {
  let applicantBank = JSON.parse(localStorage.getItem("applicantBank")) || [];

  let applicant = applicantBank.find(function(a) {
    return a.applicantId === applicantId;
  });

  if (!applicant) {
    alert("Applicant not found.");
    return;
  }

  let html = "";
  html += '<div class="card">';
  html += '<h2 style="text-align:center;">🏫 ' + (applicant.school || "ASOO EDUCATION PLATFORM") + '</h2>';
  html += '<h3 style="text-align:center;">OFFICIAL ADMISSION LETTER</h3>';
  html += '<hr><br>';
  html += '<p>Dear <b>' + applicant.fullName + '</b>,</p>';
  html += '<p>Congratulations! You have been offered provisional admission into <b>' +
    applicant.programme + '</b> under the <b>' + applicant.department + '</b>.</p>';
  html += '<br>';
  html += '<p><b>Application ID:</b> ' + applicant.applicantId + '</p>';
  html += '<p><b>Student ID:</b> ' + (applicant.studentId || "") + '</p>';

  if (applicant.password) {
    html += '<p><b>Login Email:</b> ' + applicant.email + '</p>';
    html += '<p>Please log in at the Student Portal using your email and the password you created during registration.</p>';
  } else {
    html += '<p><b>Temporary Password:</b> ' + applicant.temporaryPassword + '</p>';
    html += '<p>Please login using your temporary password and change it immediately after your first login.</p>';
  }

  html += '<br><br>';
  html += '<button onclick="window.print()">🖨 Print Admission Letter</button> ';
  html += '<button onclick="history.back()">⬅ Back</button>';
  html += '</div>';

  document.body.innerHTML = html;
}
/* =========================================
   APPLICANT MANAGER - PART 2A (SCHOOL PROGRAMMES & LEVELS)
========================================= */

function appSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function publicApplicantRegistration() {
  let html = '<div class="card">';
  html += '<h2>📝 Applicant Registration</h2><br>';
  
  html += '<label><b>Full Name</b></label><br><br>';
  html += '<input id="applicantName" placeholder="Enter Full Name"><br><br>';
  
  html += '<label><b>Email</b></label><br><br>';
  html += '<input type="email" id="applicantEmail" placeholder="Enter Email"><br><br>';
  
  html += '<label><b>Phone Number</b></label><br><br>';
  html += '<input id="applicantPhone" placeholder="Enter Phone Number"><br><br>';
  
  html += '<label><b>Gender</b></label><br><br>';
  html += '<select id="applicantGender">';
  html += '<option value="">Select Gender</option>';
  html += '<option>Male</option>';
  html += '<option>Female</option>';
  html += '</select><br><br>';
  
  html += '<label><b>Date of Birth</b></label><br><br>';
  html += '<input type="date" id="applicantDOB"><br><br>';
  
  html += '<label><b>Residential Address</b></label><br><br>';
  html += '<textarea id="applicantAddress" placeholder="Enter Residential Address"></textarea><br><br>';
  
  html += '<label><b>Institution / School</b></label><br><br>';
  html += '<select id="applicantInstitution" onchange="onApplicantSchoolChange()"></select><br><br>';
  
  html += '<label><b>Department</b></label><br><br>';
  html += '<select id="applicantDepartment" onchange="loadApplicantProgrammes()"></select><br><br>';
  
  html += '<label><b>Programme</b></label><br><br>';
  html += '<select id="applicantProgramme"></select><br><br>';
  
  html += '<label><b>Level / Class</b></label><br><br>';
  html += '<select id="applicantLevel"></select><br><br>';
  
  html += '<h3>📂 Required School Documents</h3><br>';
  html += '<div id="applicantDocsContainer"><p style="color:#666;">Select an Institution / School above to load its required documents.</p></div>';
  
  html += '<button onclick="submitPublicApplicant()">💾 Submit Application</button> ';
  html += '<button onclick="window.location.href=\'login.html\'">⬅ Back to Portal</button>';
  html += '</div>';
  
  document.getElementById("officeContent").innerHTML = html;
  
  if (typeof asooDb !== "undefined" && asooDb) {
    Promise.all([
      asooDb.collection("asoo_platform_data").doc("schools").get(),
      asooDb.collection("asoo_platform_data").doc("institutionBank").get(),
      asooDb.collection("asoo_platform_data").doc("departmentBank").get(),
      asooDb.collection("asoo_platform_data").doc("programmeBank").get(),
      asooDb.collection("asoo_platform_data").doc("levelBank").get(),
      asooDb.collection("asoo_platform_data").doc("documentBank").get()
    ]).then(function(docs) {
      let keys = ["schools", "institutionBank", "departmentBank", "programmeBank", "levelBank", "documentBank"];
      docs.forEach(function(d, idx) {
        if (d.exists && d.data().data) {
          localStorage.setItem(keys[idx], d.data().data);
        }
      });
      loadApplicantInstitutions();
    }).catch(function() {
      loadApplicantInstitutions();
    });
  } else {
    loadApplicantInstitutions();
  }
}

function onApplicantSchoolChange() {
  loadApplicantDepartments();
  loadApplicantProgrammes();
  loadApplicantLevels();
  refreshApplicantDocumentsBox();
}

function refreshApplicantDocumentsBox() {
  let box = document.getElementById("applicantDocsContainer");
  if (!box) return;
  let selectedSchool = document.getElementById("applicantInstitution").value;
  if (!selectedSchool) {
    box.innerHTML = '<p style="color:#666;">Select an Institution / School above to load its required documents.</p>';
    return;
  }
  let fieldsHtml = typeof loadApplicantDocuments === "function" ? loadApplicantDocuments(selectedSchool) : "";
  box.innerHTML = fieldsHtml || '<p style="color:#666;">No extra document uploads required by ' + selectedSchool + '.</p>';
}

function loadApplicantInstitutions() {
  let select = document.getElementById("applicantInstitution");
  if (!select) return;
  
  let institutions = JSON.parse(localStorage.getItem("institutionBank")) || [];
  let schools = JSON.parse(localStorage.getItem("schools")) || [];
  
  let names = [];
  schools.forEach(function(item) {
    if (item.name && item.status === "Approved" && !names.includes(item.name)) {
      names.push(item.name);
    }
  });
  institutions.forEach(function(item) {
    if (item.name && (!item.status || item.status === "Active") && !names.includes(item.name)) {
      names.push(item.name);
    }
  });
  
  let options = '<option value="">-- Select Approved Institution --</option>';
  names.forEach(function(name) {
    options += '<option value="' + name + '">' + name + '</option>';
  });
  select.innerHTML = options;
  
  onApplicantSchoolChange();
}

function loadApplicantDepartments() {
  let deptSelect = document.getElementById("applicantDepartment");
  if (!deptSelect) return;
  
  let selectedSchool = document.getElementById("applicantInstitution").value;
  if (!selectedSchool) {
    deptSelect.innerHTML = '<option value="">-- Select School First --</option>';
    return;
  }
  
  let departments = JSON.parse(localStorage.getItem("departmentBank")) || [];
  let options = '<option value="">-- Select Department --</option>';
  
  departments.forEach(function(dept) {
    let deptName = dept.name || dept.departmentName || "";
    let deptSchool = dept.institution || dept.school || "";
    if (deptName && appSameSchool(deptSchool, selectedSchool)) {
      options += '<option value="' + deptName + '">' + deptName + '</option>';
    }
  });
  deptSelect.innerHTML = options;
}

function loadApplicantProgrammes() {
  let progSelect = document.getElementById("applicantProgramme");
  if (!progSelect) return;
  
  let selectedSchool = document.getElementById("applicantInstitution").value;
  let selectedDept = document.getElementById("applicantDepartment") ? document.getElementById("applicantDepartment").value : "";
  if (!selectedSchool) {
    progSelect.innerHTML = '<option value="">-- Select School First --</option>';
    return;
  }
  
  let programmes = JSON.parse(localStorage.getItem("programmeBank")) || [];
  let schoolProgs = programmes.filter(function(p) {
    if (!p || !p.name) return false;
    if (!appSameSchool(p.institution || p.school, selectedSchool)) return false;
    if (!selectedDept || !p.department || p.department === "All Departments") return true;
    return appSameSchool(p.department, selectedDept);
  });
  
  let options = '<option value="">-- Select Programme --</option>';
  schoolProgs.forEach(function(p) {
    options += '<option value="' + p.name + '">' + p.name + '</option>';
  });
  progSelect.innerHTML = options;
}

function loadApplicantLevels() {
  let lvlSelect = document.getElementById("applicantLevel");
  if (!lvlSelect) return;
  
  let selectedSchool = document.getElementById("applicantInstitution").value;
  if (!selectedSchool) {
    lvlSelect.innerHTML = '<option value="">-- Select School First --</option>';
    return;
  }
  
  let levels = JSON.parse(localStorage.getItem("levelBank")) || [];
  let schoolLevels = levels.filter(function(lvl) {
    let lvlSchool = lvl.institution || lvl.school || "";
    return appSameSchool(lvlSchool, selectedSchool);
  });
  
  let options = '<option value="">-- Select Level / Class --</option>';
  if (schoolLevels.length > 0) {
    schoolLevels.forEach(function(lvl) {
      let name = lvl.name || lvl.levelName || "";
      if (name) options += '<option value="' + name + '">' + name + '</option>';
    });
  } else {
    ["100 Level", "200 Level", "300 Level", "400 Level", "JSS 1", "SS 1"].forEach(function(l) {
      options += '<option value="' + l + '">' + l + '</option>';
    });
  }
  lvlSelect.innerHTML = options;
}
/* =========================================
   APPLICANT MANAGER - PART 2B (COMPRESSED UPLOAD & CLOUD MERGE SAVE)
========================================= */

function compressApplicantImage(file) {
  return new Promise(function(resolve) {
    if (!file || !/^image\//i.test(file.type)) {
      resolve("");
      return;
    }
    let reader = new FileReader();
    reader.onload = function(ev) {
      let img = new Image();
      img.onload = function() {
        let maxDim = 480;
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
        resolve(canvas.toDataURL("image/jpeg", 0.65) || "");
      };
      img.onerror = function() { resolve(""); };
      img.src = ev.target.result;
    };
    reader.onerror = function() { resolve(""); };
    reader.readAsDataURL(file);
  });
}

function readSelectedApplicantFiles() {
  let inputs = document.querySelectorAll('#applicantDocsContainer input[type="file"]');
  let tasks = [];
  
  inputs.forEach(function(inp) {
    if (!inp.files || !inp.files[0]) return;
    let file = inp.files[0];
    let docLabel = inp.getAttribute("data-doc-name") || "Document";
    
    tasks.push(
      compressApplicantImage(file).then(function(compressedUrl) {
        return {
          name: docLabel,
          fileName: file.name + (compressedUrl ? "" : " (" + Math.round(file.size / 1024) + " KB - attached)"),
          dataUrl: compressedUrl
        };
      })
    );
  });
  
  return Promise.all(tasks);
}

function compactApplicantBankForFirestore(list) {
  let json = JSON.stringify(list);
  if (json.length <= 850000) return json;
  
  // Trim heavy base64 images from older Approved/Rejected applicants so new Pending applications always sync
  for (let i = 0; i < list.length; i++) {
    if (list[i] && list[i].status !== "Pending" && Array.isArray(list[i].documents)) {
      list[i].documents.forEach(function(d) {
        if (d && d.dataUrl) d.dataUrl = "";
      });
    }
    json = JSON.stringify(list);
    if (json.length <= 850000) break;
  }
  return json;
}

function submitPublicApplicant() {
  let fullName = document.getElementById("applicantName").value.trim();
  let email = document.getElementById("applicantEmail").value.trim().toLowerCase();
  let phone = document.getElementById("applicantPhone").value.trim();
  let gender = document.getElementById("applicantGender").value;
  let dob = document.getElementById("applicantDOB").value;
  let address = document.getElementById("applicantAddress").value.trim();
  let school = document.getElementById("applicantInstitution").value;
  let department = document.getElementById("applicantDepartment").value;
  let programme = document.getElementById("applicantProgramme").value;
  let level = document.getElementById("applicantLevel").value || "100 Level";
  
  if (!fullName || !email || !school || !department) {
    alert("⚠ Please fill in Full Name, Email, Institution, and Department.");
    return;
  }
  
  let applicantId = "APP" + Math.floor(100000 + Math.random() * 900000);
  
  readSelectedApplicantFiles().then(function(uploadedDocs) {
    function saveWithLatestCloud(cloudList) {
      let localList = JSON.parse(localStorage.getItem("applicantBank")) || [];
      let merged = Array.isArray(cloudList) ? cloudList.slice() : localList.slice();
      
      localList.forEach(function(loc) {
        if (loc && loc.applicantId && !merged.some(function(c) { return c.applicantId === loc.applicantId; })) {
          merged.push(loc);
        }
      });
      
      if (merged.find(function(a) { return a && (a.email || "").toLowerCase() === email; })) {
        alert("⚠ An application with this email already exists.");
        return;
      }
      
      merged.push({
        applicantId: applicantId,
        fullName: fullName,
        email: email,
        phone: phone,
        gender: gender,
        dob: dob,
        address: address,
        school: school,
        institution: school,
        department: department,
        programme: programme,
        level: level,
        documents: uploadedDocs,
        status: "Pending",
        createdAt: new Date().toLocaleDateString()
      });
      
      let appJson = compactApplicantBankForFirestore(merged);
      localStorage.setItem("applicantBank", appJson);
      
      function finishSubmit() {
        alert(
          "✅ Application Submitted!\n\n" +
          "Your Application ID is: " + applicantId + "\n" +
          "Save this ID and use 'Check Student Admission & Password' on login.html once your school approves you."
        );
        window.location.href = "login.html";
      }
      
      if (typeof asooDb !== "undefined" && asooDb) {
        asooDb.collection("asoo_platform_data").doc("applicantBank").set({
          data: appJson,
          updatedAt: new Date().toISOString()
        }).then(finishSubmit).catch(function(err) {
          alert("⚠ Cloud sync warning: " + (err && err.message ? err.message : "Could not upload application."));
          finishSubmit();
        });
      } else {
        finishSubmit();
      }
    }
    
    if (typeof asooDb !== "undefined" && asooDb) {
      asooDb.collection("asoo_platform_data").doc("applicantBank").get().then(function(doc) {
        let cloudArr = (doc.exists && doc.data().data) ? JSON.parse(doc.data().data) : null;
        saveWithLatestCloud(cloudArr);
      }).catch(function() {
        saveWithLatestCloud(null);
      });
    } else {
      saveWithLatestCloud(null);
    }
  });
}
