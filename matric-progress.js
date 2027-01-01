/* =========================================
   MATRIC / ADMISSION NUMBER & PROGRESS ENGINE - PART 1
========================================= */

function mpSameSchool(a, b) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

function getStudentOfficialNumber(student) {
  if (!student) return "";
  return (student.matricNumber || student.officialAdmissionNumber || "").trim();
}

function getOfficialNumberLabel(schoolName) {
  var isSec = typeof isSchoolSecondaryOrPrimary === "function" && isSchoolSecondaryOrPrimary(schoolName);
  return isSec ? "Admission Number" : "Matric Number";
}

function getAcademicPeriodLabel(schoolName) {
  var isSec = typeof isSchoolSecondaryOrPrimary === "function" && isSchoolSecondaryOrPrimary(schoolName);
  return isSec ? "Term" : "Semester";
}

function buildSchoolAcronym(schoolName) {
  if (typeof generateSchoolPrefix === "function") {
    return generateSchoolPrefix(schoolName);
  }
  var clean = (schoolName || "ASOO").replace(/[^a-zA-Z0-9\s]/g, "").trim();
  var stop = { "of": 1, "the": 1, "and": 1, "for": 1, "in": 1 };
  var words = clean.split(/\s+/).filter(function(w) { return w && !stop[w.toLowerCase()]; });
  if (words.length >= 3) return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
  if (words.length === 2) return (words[0].slice(0, 2) + words[1][0]).toUpperCase();
  return (clean.replace(/\s+/g, "").slice(0, 3) || "ASO").toUpperCase();
}

function assignMatricNumberOnFeeCleared(feeRecord) {
  if (!feeRecord) return "";
  var schoolName = (feeRecord.institution || feeRecord.school || "").trim();
  var emailLow = (feeRecord.studentEmail || "").trim().toLowerCase();
  var stuId = (feeRecord.studentId || "").trim().toUpperCase();
  var nameLow = (feeRecord.studentName || "").trim().toLowerCase();
  
  var accounts = JSON.parse(localStorage.getItem("studentAccounts")) || [];
  var bank = JSON.parse(localStorage.getItem("studentBank")) || [];
  var applicants = JSON.parse(localStorage.getItem("applicantBank")) || [];
  
  var existingNum = "";
  var allPools = [].concat(accounts).concat(bank).concat(applicants);
  for (var i = 0; i < allPools.length; i++) {
    var r = allPools[i];
    if (!r || typeof r !== "object") continue;
    if (schoolName && !mpSameSchool(r.institution || r.school, schoolName)) continue;
    var match =
      (stuId && (r.studentId || "").trim().toUpperCase() === stuId) ||
      (emailLow && (r.email || "").trim().toLowerCase() === emailLow) ||
      (nameLow && (r.fullName || "").trim().toLowerCase() === nameLow);
    if (match && (r.matricNumber || r.officialAdmissionNumber)) {
      existingNum = (r.matricNumber || r.officialAdmissionNumber).trim();
      break;
    }
  }
  
  if (!existingNum) {
    var prefix = buildSchoolAcronym(schoolName);
    var year = new Date().getFullYear();
    var count = 0;
    allPools.forEach(function(r) {
      if (r && mpSameSchool(r.institution || r.school, schoolName) && (r.matricNumber || r.officialAdmissionNumber)) {
        count++;
      }
    });
    var seq = String(count + 1).padStart(4, "0");
    existingNum = prefix + "/" + year + "/" + seq;
  }
  
  function stampList(list) {
    var updated = false;
    list.forEach(function(item) {
      if (!item || typeof item !== "object") return;
      if (schoolName && !mpSameSchool(item.institution || item.school, schoolName)) return;
      var match =
        (stuId && (item.studentId || "").trim().toUpperCase() === stuId) ||
        (emailLow && (item.email || "").trim().toLowerCase() === emailLow) ||
        (nameLow && (item.fullName || "").trim().toLowerCase() === nameLow);
      if (match) {
        item.matricNumber = existingNum;
        item.officialAdmissionNumber = existingNum;
        item.feeCleared = true;
        updated = true;
      }
    });
    return updated;
  }
  
  if (stampList(accounts)) localStorage.setItem("studentAccounts", JSON.stringify(accounts));
  if (stampList(bank)) localStorage.setItem("studentBank", JSON.stringify(bank));
  if (stampList(applicants)) localStorage.setItem("applicantBank", JSON.stringify(applicants));
  
  var logged = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (logged) {
    var sameLogged =
      (stuId && (logged.studentId || "").trim().toUpperCase() === stuId) ||
      (emailLow && (logged.email || "").trim().toLowerCase() === emailLow) ||
      (nameLow && (logged.fullName || "").trim().toLowerCase() === nameLow);
    if (sameLogged) {
      logged.matricNumber = existingNum;
      logged.officialAdmissionNumber = existingNum;
      logged.feeCleared = true;
      localStorage.setItem("loggedInStudent", JSON.stringify(logged));
    }
  }
  
  if (typeof asooDb !== "undefined" && asooDb) {
    asooDb.collection("asoo_platform_data").doc("studentAccounts").set({
      data: JSON.stringify(accounts),
      updatedAt: new Date().toISOString()
    }).catch(function() {});
    asooDb.collection("asoo_platform_data").doc("applicantBank").set({
      data: JSON.stringify(applicants),
      updatedAt: new Date().toISOString()
    }).catch(function() {});
  }
  
  return existingNum;
}

function hasStudentClearedSchoolFees(student) {
  if (!student) return false;
  if (getStudentOfficialNumber(student)) return true;
  
  var schoolName = (student.institution || student.school || "").trim();
  var emailLow = (student.email || "").trim().toLowerCase();
  var stuId = (student.studentId || "").trim().toUpperCase();
  var nameLow = (student.fullName || "").trim().toLowerCase();
  
  var fees = JSON.parse(localStorage.getItem("feeBank")) || [];
  var paidFee = fees.find(function(f) {
    if (!f || f.status !== "Paid") return false;
    if (schoolName && f.institution && !mpSameSchool(f.institution, schoolName)) return false;
    return (
      (stuId && (f.studentId || "").trim().toUpperCase() === stuId) ||
      (emailLow && (f.studentEmail || "").trim().toLowerCase() === emailLow) ||
      (nameLow && (f.studentName || "").trim().toLowerCase() === nameLow)
    );
  });
  
  if (paidFee) {
    assignMatricNumberOnFeeCleared(paidFee);
    return true;
  }
  return false;
}
/* =========================================
   MATRIC / ADMISSION NUMBER & PROGRESS ENGINE - PART 2A
========================================= */

function scoreToNigerianGrade(pct) {
  var p = Number(pct) || 0;
  if (p >= 70) return { grade: "A", point: 5, remark: "Distinction / Excellent" };
  if (p >= 60) return { grade: "B", point: 4, remark: "Very Good" };
  if (p >= 50) return { grade: "C", point: 3, remark: "Credit / Good" };
  if (p >= 45) return { grade: "D", point: 2, remark: "Pass" };
  if (p >= 40) return { grade: "E", point: 1, remark: "Fair Pass" };
  return { grade: "F", point: 0, remark: "Fail / Retake" };
}

function getStudentProgramCurriculum(student) {
  var schoolName = (student.institution || student.school || "").trim();
  var dept = (student.department || "").trim();
  var prog = (student.programme || "").trim();
  
  var allCourses = JSON.parse(localStorage.getItem("courseBank")) || [];
  return allCourses.filter(function(c) {
    if (!c || typeof c !== "object") return false;
    if (!mpSameSchool(c.institution || c.school, schoolName)) return false;
    
    var cDept = (c.department || "").trim();
    var deptOk = !dept || !cDept || mpSameSchool(cDept, dept) || mpSameSchool(cDept, "All Departments") || mpSameSchool(cDept, "General");
    
    var cProg = (c.programme || "All Programmes").trim();
    var progOk = !prog || !cProg || mpSameSchool(cProg, prog) || mpSameSchool(cProg, "All Programmes") || mpSameSchool(cProg, "General");
    
    return deptOk && progOk;
  });
}

function getStudentCompletedResultsMap(student) {
  var schoolName = (student.institution || student.school || "").trim();
  var emailLow = (student.email || "").trim().toLowerCase();
  var nameLow = (student.fullName || "").trim().toLowerCase();
  var allResults = JSON.parse(localStorage.getItem("cbtResults")) || [];
  
  var map = {};
  allResults.forEach(function(r) {
    if (!r) return;
    if (schoolName && (r.institution || r.school) && !mpSameSchool(r.institution || r.school, schoolName)) return;
    var match =
      (emailLow && (r.studentEmail || "").trim().toLowerCase() === emailLow) ||
      (nameLow && (r.student || "").trim().toLowerCase() === nameLow);
    if (!match) return;
    
    var key = (r.course || "").trim().toLowerCase();
    if (!key) return;
    if (!map[key] || Number(r.percentage) > Number(map[key].percentage)) {
      map[key] = r;
    }
  });
  return map;
}

function studentProgressPortal() {
  var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) {
    alert("Please login first.");
    return;
  }
  
  var schoolName = (student.institution || student.school || "").trim();
  var numLabel = getOfficialNumberLabel(schoolName);
  var officialNo = getStudentOfficialNumber(student);
  
  if (!officialNo) {
    document.getElementById("app").innerHTML =
      '<div class="card"><h2>🔒 ' + numLabel + ' Required</h2>' +
      '<p>Your official <b>' + numLabel + '</b> is generated automatically once your school fees are confirmed as Paid.</p>' +
      '<button onclick="studentFeePortal()" style="background:#fd7e14;color:white;">💰 Go to School Fees</button> ' +
      '<button onclick="location.reload()">🏠 Dashboard</button></div>';
    return;
  }
  
  var banner = typeof buildSchoolBrandBanner === "function" ?
    buildSchoolBrandBanner(schoolName, "Academic Progress & Transcript Verification") :
    "";
  
  var html = '<div class="card">' + banner;
  html += '<h2>📊 My Academic Progress</h2>';
  html += '<p>Enter your official <b>' + numLabel + '</b> below to unlock your full academic record, grades, and remaining courses.</p><br>';
  html += '<label><b>' + numLabel + '</b></label><br>';
  html += '<input type="text" id="verifyMatricInput" placeholder="Enter your ' + numLabel + '" style="text-transform:uppercase;"><br><br>';
  html += '<button onclick="verifyAndRenderStudentProgress()" style="background:#003366;color:white;">🔓 View My Progress Report</button> ';
  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}
/* =========================================
   MATRIC / ADMISSION NUMBER & PROGRESS ENGINE - PART 2B
========================================= */

function verifyAndRenderStudentProgress() {
  var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return;
  
  var schoolName = (student.institution || student.school || "").trim();
  var numLabel = getOfficialNumberLabel(schoolName);
  var periodLabel = getAcademicPeriodLabel(schoolName);
  var isSec = typeof isSchoolSecondaryOrPrimary === "function" && isSchoolSecondaryOrPrimary(schoolName);
  var officialNo = getStudentOfficialNumber(student);
  
  var entered = (document.getElementById("verifyMatricInput").value || "").trim().toUpperCase();
  if (!entered) {
    alert("⚠ Please enter your " + numLabel + ".");
    return;
  }
  if (entered !== officialNo.toUpperCase()) {
    alert("❌ The " + numLabel + " entered does not match your official student record.");
    return;
  }
  
  var curriculum = getStudentProgramCurriculum(student);
  var completedMap = getStudentCompletedResultsMap(student);
  
  var takenList = [];
  var pendingList = [];
  var totalUnits = 0;
  var totalQualityPoints = 0;
  var totalPctSum = 0;
  
  var currentLevel = (student.level || "").trim();
  var semUnits = 0;
  var semQP = 0;
  var semPctSum = 0;
  var semCount = 0;
  
  curriculum.forEach(function(c) {
    var title = (c.name || c.courseName || "").trim();
    var res = completedMap[title.toLowerCase()];
    var unit = Number(c.unit) || 1;
    
    if (res) {
      var gInfo = scoreToNigerianGrade(res.percentage);
      takenList.push({ course: c, result: res, gradeInfo: gInfo });
      totalUnits += unit;
      totalQualityPoints += (gInfo.point * unit);
      totalPctSum += Number(res.percentage) || 0;
      
      if (!currentLevel || mpSameSchool(c.level, currentLevel)) {
        semUnits += unit;
        semQP += (gInfo.point * unit);
        semPctSum += Number(res.percentage) || 0;
        semCount++;
      }
    } else {
      pendingList.push(c);
    }
  });
  
  var cgpa = totalUnits > 0 ? (totalQualityPoints / totalUnits).toFixed(2) : "0.00";
  var gpa = semUnits > 0 ? (semQP / semUnits).toFixed(2) : cgpa;
  var cumAvg = takenList.length > 0 ? (totalPctSum / takenList.length).toFixed(1) + "%" : "0.0%";
  var termAvg = semCount > 0 ? (semPctSum / semCount).toFixed(1) + "%" : cumAvg;
  
  var banner = typeof buildSchoolBrandBanner === "function" ?
    buildSchoolBrandBanner(schoolName, "Verified Student Academic Progress Report") :
    "";
  
  var html = '<div class="card">' + banner;
  html += '<h2>📊 Academic Progress Report</h2>';
  html += '<p><b>Student:</b> ' + student.fullName + ' • <b>' + numLabel + ':</b> <span style="color:#003366;font-weight:bold;">' + officialNo + '</span></p>';
  html += '<p><b>Department:</b> ' + (student.department || "General") + ' • <b>Programme:</b> ' + (student.programme || "General") + ' • <b>Level:</b> ' + (student.level || "100 Level") + '</p><hr>';
  
  html += '<div class="stats-grid" style="margin-bottom:18px;">';
  if (isSec) {
    html += '<div class="stat-card"><h2>' + termAvg + '</h2><p>📈 Current ' + periodLabel + ' Average</p></div>';
    html += '<div class="stat-card"><h2>' + cumAvg + '</h2><p>🏆 Cumulative Average</p></div>';
  } else {
    html += '<div class="stat-card"><h2>' + gpa + '</h2><p>📈 Current ' + periodLabel + ' GPA</p></div>';
    html += '<div class="stat-card"><h2>' + cgpa + ' / 5.00</h2><p>🏆 Cumulative CGPA</p></div>';
  }
  html += '<div class="stat-card"><h2>' + takenList.length + ' / ' + curriculum.length + '</h2><p>✅ ' + (isSec ? "Subjects" : "Courses") + ' Completed</p></div>';
  html += '</div>';
  
  html += '<h3>✅ Completed ' + (isSec ? "Subjects" : "Courses") + ' (' + takenList.length + ')</h3>';
  if (takenList.length === 0) {
    html += '<p style="color:#666;">No exams or assessments completed yet.</p>';
  } else {
    takenList.forEach(function(item) {
      var c = item.course;
      var r = item.result;
      var g = item.gradeInfo;
      html += '<div style="border:1px solid #d4edda;background:#f8fff9;padding:12px;border-radius:8px;margin-bottom:10px;">';
      html += '<b>' + c.name + '</b> (' + (c.level || "") + ' • ' + (c.semester || c.term || "") + ')<br>';
      html += 'Score: <b>' + r.score + '/' + r.total + ' (' + r.percentage + '%)</b> • Grade: <b>' + g.grade + '</b> (' + g.remark + ')';
      html += '</div>';
    });
  }
  
  html += '<hr><h3>⬜ Remaining ' + (isSec ? "Subjects" : "Courses") + ' Not Yet Taken (' + pendingList.length + ')</h3>';
  if (pendingList.length === 0) {
    html += '<p style="color:green;font-weight:bold;">🎉 All programme ' + (isSec ? "subjects" : "courses") + ' completed!</p>';
  } else {
    pendingList.forEach(function(c) {
      html += '<div style="border:1px solid #eee;padding:10px;border-radius:8px;margin-bottom:8px;">';
      html += '<b>' + c.name + '</b> — ' + (c.level || "") + ' • ' + (c.semester || c.term || "") + (!isSec ? ' • ' + (c.unit || 1) + ' Units' : '');
      html += '</div>';
    });
  }
  
  html += '<br><button onclick="studentCurriculumRoadmap()" style="background:#003366;color:white;">🗺 View Full Graduation Roadmap</button> ';
  html += '<button onclick="window.print()" style="background:#28a745;color:white;">🖨 Print Progress Sheet</button> ';
  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
}

function studentCurriculumRoadmap() {
  var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return;
  
  var schoolName = (student.institution || student.school || "").trim();
  var isSec = typeof isSchoolSecondaryOrPrimary === "function" && isSchoolSecondaryOrPrimary(schoolName);
  var curriculum = getStudentProgramCurriculum(student);
  var completedMap = getStudentCompletedResultsMap(student);
  
  var groups = {};
  curriculum.forEach(function(c) {
    var progKey = c.programme || student.programme || "General Programme";
    var lvlKey = c.level || "General Level";
    var perKey = c.semester || c.term || (isSec ? "First Term" : "First Semester");
    var groupTitle = progKey + " — " + lvlKey + " (" + perKey + ")";
    if (!groups[groupTitle]) groups[groupTitle] = [];
    groups[groupTitle].push(c);
  });
  
  var banner = typeof buildSchoolBrandBanner === "function" ?
    buildSchoolBrandBanner(schoolName, "Complete " + (isSec ? "Subject" : "Course") + " Curriculum Until Graduation") :
    "";
  
  var html = '<div class="card">' + banner;
  html += '<h2>🗺 My ' + (isSec ? "Subject" : "Course") + ' Curriculum Roadmap</h2>';
  html += '<p><b>Programme:</b> ' + (student.programme || "General") + ' • <b>Department:</b> ' + (student.department || "General") + '</p><hr>';
  
  var groupNames = Object.keys(groups);
  if (groupNames.length === 0) {
    html += '<p style="color:#666;">No curriculum ' + (isSec ? "subjects" : "courses") + ' have been uploaded for your programme yet.</p>';
  } else {
    groupNames.forEach(function(gTitle) {
      html += '<div style="border:1px solid #ddd;border-left:5px solid #003366;padding:12px;border-radius:8px;margin-bottom:14px;">';
      html += '<h3 style="margin-top:0;color:#003366;">📚 ' + gTitle + '</h3><ul style="margin:6px 0 0 18px;">';
      groups[gTitle].forEach(function(c) {
        var title = (c.name || c.courseName || "").trim();
        var done = completedMap[title.toLowerCase()];
        var statusBadge = done ?
          '<span style="color:green;font-weight:bold;">✅ Completed (' + done.percentage + '% • Grade ' + scoreToNigerianGrade(done.percentage).grade + ')</span>' :
          '<span style="color:#666;">⬜ Pending</span>';
        html += '<li style="margin-bottom:6px;"><b>' + title + '</b>' + (!isSec ? ' (' + (c.unit || 1) + ' Units)' : '') + ' — ' + statusBadge + '</li>';
      });
      html += '</ul></div>';
    });
  }
  
  html += '<br><button onclick="studentProgressPortal()" style="background:#003366;color:white;">📊 Check GPA / Progress</button> ';
  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
}

/* =========================================
   SMART COURSE & RESULT MATCHER FOR PROGRESS & ROADMAP
========================================= */

function normalizeCourseKey(rawName) {
  return (rawName || "")
    .replace(/\((Scheduled Exam|Easy CBT|Practice)\)/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

window.getStudentProgramCurriculum = function(student) {
  var schoolName = (student.institution || student.school || "").trim();
  var dept = (student.department || "").trim();
  var prog = (student.programme || "").trim();
  var isLegacyProg = /level|jss|ss\s*\d|primary/i.test(prog);
  
  var allCourses = JSON.parse(localStorage.getItem("courseBank")) || [];
  return allCourses.filter(function(c) {
    if (!c || typeof c !== "object") return false;
    if (!mpSameSchool(c.institution || c.school, schoolName)) return false;
    
    var cDept = (c.department || "").trim();
    var deptOk = !dept || !cDept || mpSameSchool(cDept, dept) || mpSameSchool(cDept, "All Departments") || mpSameSchool(cDept, "General");
    
    var cProg = (c.programme || "All Programmes").trim();
    var progOk = isLegacyProg || !prog || !cProg || mpSameSchool(cProg, prog) || mpSameSchool(cProg, "All Programmes") || mpSameSchool(cProg, "General");
    
    return deptOk && progOk;
  });
};

window.getStudentCompletedResultsMap = function(student) {
  var schoolName = (student.institution || student.school || "").trim();
  var emailLow = (student.email || "").trim().toLowerCase();
  var nameLow = (student.fullName || "").trim().toLowerCase();
  var matricLow = (student.matricNumber || student.officialAdmissionNumber || "").trim().toLowerCase();
  var allResults = JSON.parse(localStorage.getItem("cbtResults")) || [];
  
  var map = {};
  allResults.forEach(function(r) {
    if (!r) return;
    if (schoolName && (r.institution || r.school) && !mpSameSchool(r.institution || r.school, schoolName)) return;
    
    var match =
      (matricLow && (r.matricNumber || "").trim().toLowerCase() === matricLow) ||
      (emailLow && (r.studentEmail || "").trim().toLowerCase() === emailLow) ||
      (nameLow && (r.student || "").trim().toLowerCase() === nameLow);
    if (!match) return;
    
    // Exclude Practice Tests & Easy CBT from official GPA / CGPA / Curriculum completion
    var rawCourse = (r.course || "").trim();
    if (/\((Easy CBT|Practice)\)/i.test(rawCourse)) return;
    if (!/\(Scheduled Exam\)/i.test(rawCourse)) return;
    
    // Only include results officially ratified/approved by the School Admin / Exam Officer
    if (!r.approved && r.status !== "Approved") return;
    
    var key = normalizeCourseKey(rawCourse);
    if (!key) return;
    if (!map[key] || Number(r.percentage) > Number(map[key].percentage)) {
      map[key] = r;
    }
  });
  return map;
};

// Also match normalized course keys inside verifyAndRenderStudentProgress & studentCurriculumRoadmap
(function patchProgressLookup() {
  var origVerify = window.verifyAndRenderStudentProgress;
  window.verifyAndRenderStudentProgress = function() {
    var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
    if (student) {
      var map = window.getStudentCompletedResultsMap(student);
      var curriculum = window.getStudentProgramCurriculum(student);
      // Ensure every curriculum course name also maps under its exact lowercase name
      curriculum.forEach(function(c) {
        var exact = (c.name || c.courseName || "").trim().toLowerCase();
        var norm = normalizeCourseKey(exact);
        if (exact && norm && map[norm] && !map[exact]) {
          map[exact] = map[norm];
        }
      });
    }
    if (typeof origVerify === "function") origVerify();
  };
})();

/* =========================================
   EXACT + COMPACT COURSE CODE MATCHER FOR GPA & ROADMAP
========================================= */

function compactCourseCode(rawName) {
  return (rawName || "")
    .replace(/\((Scheduled Exam|Easy CBT|Practice)\)/gi, "")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
}

function findResultForCurriculumCourse(courseObj, resultsList) {
  var cTitle = (courseObj.name || courseObj.courseName || "").trim();
  var cCompact = compactCourseCode(cTitle);
  var cPrefix = cCompact.slice(0, 6);
  if (!cCompact) return null;
  
  var best = null;
  resultsList.forEach(function(r) {
    var rCompact = compactCourseCode(r.course);
    if (!rCompact) return;
    var isMatch = (rCompact === cCompact) ||
      (cPrefix.length >= 5 && (rCompact.indexOf(cPrefix) === 0 || cCompact.indexOf(rCompact) === 0));
    if (isMatch && (!best || Number(r.percentage) > Number(best.percentage))) {
      best = r;
    }
  });
  return best;
}

window.verifyAndRenderStudentProgress = function() {
  var student = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (!student) return;
  
  var schoolName = (student.institution || student.school || "").trim();
  var numLabel = getOfficialNumberLabel(schoolName);
  var periodLabel = getAcademicPeriodLabel(schoolName);
  var isSec = typeof isSchoolSecondaryOrPrimary === "function" && isSchoolSecondaryOrPrimary(schoolName);
  var officialNo = getStudentOfficialNumber(student);
  
  var entered = (document.getElementById("verifyMatricInput").value || "").trim().toUpperCase();
  if (!entered) { alert("⚠ Please enter your " + numLabel + "."); return; }
  if (entered !== officialNo.toUpperCase()) {
    alert("❌ The " + numLabel + " entered does not match your official student record.");
    return;
  }
  
  var emailLow = (student.email || "").trim().toLowerCase();
  var nameLow = (student.fullName || "").trim().toLowerCase();
  var matricLow = officialNo.toLowerCase();
  
  var allResults = JSON.parse(localStorage.getItem("cbtResults")) || [];
  var myScheduledResults = allResults.filter(function(r) {
    if (!r) return false;
    if (schoolName && (r.institution || r.school) && !mpSameSchool(r.institution || r.school, schoolName)) return false;
    if (!/\(Scheduled Exam\)/i.test(r.course || "")) return false;
    return (matricLow && (r.matricNumber || "").trim().toLowerCase() === matricLow) ||
      (emailLow && (r.studentEmail || "").trim().toLowerCase() === emailLow) ||
      (nameLow && (r.student || "").trim().toLowerCase() === nameLow);
  });
  
  var ratifiedResults = myScheduledResults.filter(function(r) { return r.approved || r.status === "Approved"; });
  var pendingResults = myScheduledResults.filter(function(r) { return !r.approved && r.status !== "Approved" && r.status !== "Declined"; });
  
  var curriculum = getStudentProgramCurriculum(student);
  var takenList = [];
  var pendingList = [];
  var totalUnits = 0;
  var totalQualityPoints = 0;
  var totalPctSum = 0;
  
  var currentLevel = (student.level || "").trim();
  var semUnits = 0;
  var semQP = 0;
  var semPctSum = 0;
  var semCount = 0;
  
  curriculum.forEach(function(c) {
    var res = findResultForCurriculumCourse(c, ratifiedResults);
    var unit = Number(c.unit) || 1;
    
    if (res) {
      var gInfo = scoreToNigerianGrade(res.percentage);
      takenList.push({ course: c, result: res, gradeInfo: gInfo });
      totalUnits += unit;
      totalQualityPoints += (gInfo.point * unit);
      totalPctSum += Number(res.percentage) || 0;
      
      if (!currentLevel || mpSameSchool(c.level, currentLevel)) {
        semUnits += unit;
        semQP += (gInfo.point * unit);
        semPctSum += Number(res.percentage) || 0;
        semCount++;
      }
    } else {
      pendingList.push(c);
    }
  });
  
  var cgpa = totalUnits > 0 ? (totalQualityPoints / totalUnits).toFixed(2) : "0.00";
  var gpa = semUnits > 0 ? (semQP / semUnits).toFixed(2) : cgpa;
  var cumAvg = takenList.length > 0 ? (totalPctSum / takenList.length).toFixed(1) + "%" : "0.0%";
  var termAvg = semCount > 0 ? (semPctSum / semCount).toFixed(1) + "%" : cumAvg;
  
  var banner = typeof buildSchoolBrandBanner === "function" ?
    buildSchoolBrandBanner(schoolName, "Verified Student Academic Progress Report") :
    "";
  
  var html = '<div class="card">' + banner;
  html += '<h2>📊 Academic Progress Report</h2>';
  html += '<p><b>Student:</b> ' + student.fullName + ' • <b>' + numLabel + ':</b> <span style="color:#003366;font-weight:bold;">' + officialNo + '</span></p>';
  html += '<p><b>Department:</b> ' + (student.department || "General") + ' • <b>Programme:</b> ' + (student.programme || "General") + ' • <b>Level:</b> ' + (student.level || "100 Level") + '</p><hr>';
  
  if (pendingResults.length > 0) {
    html += '<div style="background:#fff3cd;border:1px solid #ffc107;color:#856404;padding:10px;border-radius:8px;margin-bottom:14px;">';
    html += '⏳ <b>' + pendingResults.length + ' Scheduled Exam(s)</b> awaiting School Admin / Exam Officer ratification before entering GPA/CGPA.';
    html += '</div>';
  }
  
  html += '<div class="stats-grid" style="margin-bottom:18px;">';
  if (isSec) {
    html += '<div class="stat-card"><h2>' + termAvg + '</h2><p>📈 Current ' + periodLabel + ' Average</p></div>';
    html += '<div class="stat-card"><h2>' + cumAvg + '</h2><p>🏆 Cumulative Average</p></div>';
  } else {
    html += '<div class="stat-card"><h2>' + gpa + '</h2><p>📈 Current ' + periodLabel + ' GPA</p></div>';
    html += '<div class="stat-card"><h2>' + cgpa + ' / 5.00</h2><p>🏆 Cumulative CGPA</p></div>';
  }
  html += '<div class="stat-card"><h2>' + takenList.length + ' / ' + curriculum.length + '</h2><p>✅ ' + (isSec ? "Subjects" : "Courses") + ' Completed</p></div>';
  html += '</div>';
  
  html += '<h3>✅ Ratified & Completed ' + (isSec ? "Subjects" : "Courses") + ' (' + takenList.length + ')</h3>';
  if (takenList.length === 0) {
    html += '<p style="color:#666;">No ratified exams recorded yet.</p>';
  } else {
    takenList.forEach(function(item) {
      var c = item.course;
      var r = item.result;
      var g = item.gradeInfo;
      html += '<div style="border:1px solid #d4edda;background:#f8fff9;padding:12px;border-radius:8px;margin-bottom:10px;">';
      html += '<b>' + c.name + '</b> (' + (c.level || "") + ' • ' + (c.semester || c.term || "") + (!isSec ? ' • ' + (c.unit || 1) + ' Units' : '') + ')<br>';
      html += 'Score: <b>' + r.score + '/' + r.total + ' (' + r.percentage + '%)</b> • Grade: <b>' + g.grade + '</b> (' + g.remark + ')';
      html += '</div>';
    });
  }
  
  html += '<hr><h3>⬜ Remaining ' + (isSec ? "Subjects" : "Courses") + ' Not Yet Taken (' + pendingList.length + ')</h3>';
  if (pendingList.length === 0) {
    html += '<p style="color:green;font-weight:bold;">🎉 All programme ' + (isSec ? "subjects" : "courses") + ' completed!</p>';
  } else {
    pendingList.forEach(function(c) {
      html += '<div style="border:1px solid #eee;padding:10px;border-radius:8px;margin-bottom:8px;">';
      html += '<b>' + c.name + '</b> — ' + (c.level || "") + ' • ' + (c.semester || c.term || "") + (!isSec ? ' • ' + (c.unit || 1) + ' Units' : '');
      html += '</div>';
    });
  }
  
  html += '<br><button onclick="studentCurriculumRoadmap()" style="background:#003366;color:white;">🗺 View Full Graduation Roadmap</button> ';
  html += '<button onclick="window.print()" style="background:#28a745;color:white;">🖨 Print Progress Sheet</button> ';
  html += '<button onclick="location.reload()">🏠 Dashboard</button>';
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
};
