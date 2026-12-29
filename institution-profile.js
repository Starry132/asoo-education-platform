/* =========================================
   INSTITUTION PROFILE - PART 1 (LOGO & SIGNATURE)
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
      '<p>Sign in as a School Administrator to upload your school logo/badge, official signature, and profile.</p>' +
      '<button onclick="location.reload()">⬅ Dashboard</button></div>';
    return;
  }
  
  var existing = getSchoolBranding(mySchool) || {};
  var html = '<div class="card">';
  html += '<h2>🏫 Institution Profile, Logo & Official Signature</h2>';
  html += '<p style="color:#666;">Your logo and Registrar/Principal signature stamp automatically onto Student ID Cards, Certificates, Admission Letters, and Fee Receipts.</p><hr>';
  
  if (existing.badge) {
    html += '<div style="text-align:center;margin:12px 0;">';
    html += '<img id="ipLogoPreview" src="' + existing.badge + '" style="width:96px;height:96px;object-fit:contain;border:2px solid #003366;border-radius:12px;padding:6px;background:white;"><br>';
    html += '<small>Current School Logo / Badge</small></div>';
  } else {
    html += '<div style="text-align:center;margin:12px 0;"><img id="ipLogoPreview" style="display:none;width:96px;height:96px;object-fit:contain;border:2px solid #003366;border-radius:12px;padding:6px;background:white;"></div>';
  }
  
  html += '<label><b>Upload School Logo / Badge (PNG or JPG)</b></label><br>';
  html += '<input type="file" id="ipLogoFile" accept="image/*" onchange="previewInstitutionLogo(this)"><br><br>';
  
  if (existing.signature) {
    html += '<div style="text-align:center;margin:12px 0;">';
    html += '<img id="ipSigPreview" src="' + existing.signature + '" style="max-width:180px;height:56px;object-fit:contain;border:1px dashed #003366;border-radius:8px;padding:4px;background:white;"><br>';
    html += '<small>Current Registrar / Principal Signature</small></div>';
  } else {
    html += '<div style="text-align:center;margin:12px 0;"><img id="ipSigPreview" style="display:none;max-width:180px;height:56px;object-fit:contain;border:1px dashed #003366;border-radius:8px;padding:4px;background:white;"></div>';
  }
  
  html += '<label><b>Upload Registrar / Principal Signature (PNG or JPG)</b></label><br>';
  html += '<input type="file" id="ipSigFile" accept="image/*" onchange="previewInstitutionSignature(this)"><br><br>';
  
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
  
  html += '<button onclick="saveInstitutionProfile()" style="background:#28a745;color:white;">💾 Save Profile, Logo & Signature</button> ';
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

function previewInstitutionSignature(input) {
  if (!input.files || !input.files[0]) return;
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = document.getElementById("ipSigPreview");
    if (img) {
      img.src = e.target.result;
      img.style.display = "inline-block";
    }
  };
  reader.readAsDataURL(input.files[0]);
}

/* =========================================
   INSTITUTION PROFILE - PART 2 (SAVE & STAMP)
========================================= */

function compressImageFileToDataUrl(file, maxW, maxH, fallbackUrl) {
  return new Promise(function(resolve) {
    if (!file) {
      resolve(fallbackUrl || "");
      return;
    }
    var reader = new FileReader();
    reader.onload = function(e) {
      var img = new Image();
      img.onload = function() {
        var w = img.width;
        var h = img.height;
        if (w > maxW || h > maxH) {
          var ratio = Math.min(maxW / w, maxH / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        var canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        var isPng = file.type === "image/png";
        var out = isPng ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.78);
        resolve(out || fallbackUrl || "");
      };
      img.onerror = function() { resolve(fallbackUrl || ""); };
      img.src = e.target.result;
    };
    reader.onerror = function() { resolve(fallbackUrl || ""); };
    reader.readAsDataURL(file);
  });
}

function readOptionalProfileImage(inputId, fallbackUrl) {
  var inp = document.getElementById(inputId);
  if (!inp || !inp.files || !inp.files[0]) {
    return Promise.resolve(fallbackUrl || "");
  }
  return compressImageFileToDataUrl(inp.files[0], 240, 240, fallbackUrl);
}

function saveInstitutionProfile() {
  var mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (!mySchool) return;
  
  var existing = getSchoolBranding(mySchool) || {};
  
  Promise.all([
    readOptionalProfileImage("ipLogoFile", existing.badge || ""),
    readOptionalProfileImage("ipSigFile", existing.signature || "")
  ]).then(function(results) {
    var badgeDataUrl = results[0];
    var sigDataUrl = results[1];
    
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
      badge: badgeDataUrl,
      signature: sigDataUrl
    };
    
    if (idx !== -1) profiles[idx] = record;
    else profiles.push(record);
    
    var jsonStr = JSON.stringify(profiles);
    localStorage.setItem("institutionProfiles", jsonStr);
    
    function done() {
      alert("✅ School Profile, Logo & Official Signature saved to cloud!");
      institutionProfileManager();
    }
    
    if (typeof asooDb !== "undefined" && asooDb) {
      asooDb.collection("asoo_platform_data").doc("institutionProfiles").set({
        data: jsonStr,
        updatedAt: new Date().toISOString()
      }).then(done).catch(function(err) {
        alert("⚠ Cloud sync warning: " + err.message);
        done();
      });
    } else {
      done();
    }
  });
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

function getSchoolHeaderPrintHtml(schoolName, docTitle) {
  var prof = getSchoolBranding(schoolName) || {};
  var name = prof.schoolName || prof.institution || schoolName || "ASOO EDUCATION PLATFORM";
  var motto = prof.motto ? '<p style="margin:2px 0;font-style:italic;color:#555;">"' + prof.motto + '"</p>' : "";
  var contact = (prof.address || prof.phone || prof.email) ?
    '<p style="margin:2px 0;font-size:12px;color:#666;">' + [prof.address, prof.phone, prof.email].filter(Boolean).join(" • ") + '</p>' :
    "";
  var theme = prof.themeColor || "#003366";
  var logo = prof.badge ?
    '<img src="' + prof.badge + '" alt="School Logo" style="width:82px;height:82px;object-fit:contain;margin-bottom:6px;border-radius:10px;">' :
    "";
  
  return (
    '<div style="text-align:center;border-bottom:3px solid ' + theme + ';padding-bottom:12px;margin-bottom:16px;">' +
    logo +
    '<h2 style="margin:4px 0;color:' + theme + ';">' + name.toUpperCase() + '</h2>' +
    motto +
    contact +
    (docTitle ? '<h3 style="margin:8px 0 0 0;color:#222;letter-spacing:1px;">' + docTitle + '</h3>' : '') +
    '</div>'
  );
}

function stampLogoIntoCard(containerEl, schoolName, docTitle) {
  if (!containerEl || containerEl.getAttribute("data-logo-stamped") === "1") return;
  var text = (containerEl.innerText || "").toLowerCase();
  var isTargetDoc =
    text.indexOf("certificate") !== -1 ||
    text.indexOf("id card") !== -1 ||
    text.indexOf("student id") !== -1 ||
    text.indexOf("transcript") !== -1 ||
    text.indexOf("admission letter") !== -1;
  
  if (!isTargetDoc) return;
  containerEl.setAttribute("data-logo-stamped", "1");
  var headerDiv = document.createElement("div");
  headerDiv.innerHTML = getSchoolHeaderPrintHtml(schoolName, docTitle || "");
  containerEl.insertBefore(headerDiv, containerEl.firstChild);
}

function getCurrentContextSchoolName() {
  var st = JSON.parse(localStorage.getItem("loggedInStudent") || "null");
  if (st && (st.institution || st.school)) return st.institution || st.school;
  var adm = JSON.parse(localStorage.getItem("loggedInSchoolAdmin") || "null");
  if (adm && (adm.institution || adm.school)) return adm.institution || adm.school;
  var stf = JSON.parse(localStorage.getItem("loggedInStaff") || "null");
  if (stf && (stf.institution || stf.school)) return stf.institution || stf.school;
  return "";
}

(function() {
  var origOpen = window.open;
  window.open = function(url, name, specs) {
    var win = origOpen.apply(this, arguments);
    var schoolName = getCurrentContextSchoolName();
    if (!win || !schoolName) return win;
    
    var prof = getSchoolBranding(schoolName);
    if (!prof || (!prof.badge && !prof.signature)) return win;
    
    setTimeout(function() {
      try {
        if (!win.document || !win.document.body) return;
        if (prof.badge && !win.document.body.querySelector('img[data-asoo-logo="1"]')) {
          var wrapper = win.document.createElement("div");
          wrapper.innerHTML = getSchoolHeaderPrintHtml(schoolName, "").replace("<img ", '<img data-asoo-logo="1" ');
          win.document.body.insertBefore(wrapper, win.document.body.firstChild);
        }
        if (prof.signature && !win.document.body.querySelector('img[data-asoo-sig="1"]')) {
          var sigBox = win.document.createElement("div");
          sigBox.style.cssText = "margin-top:24px;text-align:right;padding-right:20px;";
          sigBox.innerHTML =
            '<img data-asoo-sig="1" src="' + prof.signature + '" style="max-width:160px;height:52px;object-fit:contain;"><br>' +
            '<span style="border-top:1px solid #333;padding-top:4px;font-size:12px;font-weight:bold;">Registrar / Principal</span>';
          win.document.body.appendChild(sigBox);
        }
      } catch (e) {}
    }, 120);
    
    return win;
  };
  
  window.addEventListener("load", function() {
    var root = document.getElementById("app") || document.getElementById("officeContent") || document.body;
    if (!root) return;
    var schoolName = getCurrentContextSchoolName();
    if (!schoolName) return;
    
    var obs = new MutationObserver(function() {
      var cards = root.querySelectorAll(".card");
      cards.forEach(function(c) {
        stampLogoIntoCard(c, schoolName, "");
      });
    });
    obs.observe(root, { childList: true, subtree: true });
  });
})();
/* =========================================
   AUTO-SHOW SCHOOL LOGO BANNER ON SCHOOL ADMIN DASHBOARD
========================================= */

function getDetectedSchoolAdminName() {
  if (typeof isSuperAdmin === "function" && isSuperAdmin()) return "";
  if (typeof getActiveUserSchool === "function") {
    var s = getActiveUserSchool();
    if (s) return s;
  }
  var adm = JSON.parse(localStorage.getItem("loggedInSchoolAdmin") || "null");
  if (adm) return (adm.institution || adm.school || adm.schoolName || "").trim();
  return "";
}

function renderSchoolAdminDashboardBanner() {
  var mySchool = getDetectedSchoolAdminName();
  if (!mySchool) return;
  
  var prof = typeof getSchoolBranding === "function" ? (getSchoolBranding(mySchool) || {}) : {};
  var badge = prof.badge || "";
  var motto = prof.motto || "";
  
  // 1. Place logo inside the top blue header bar next to SPECIAL SCIENCE
  var headerEl = document.querySelector("header, .dashboard-header, .top-bar");
  if (headerEl && badge && !document.getElementById("headerSchoolBadgeImg")) {
    var logoWrap = document.createElement("div");
    logoWrap.id = "headerSchoolBadgeImg";
    logoWrap.style.cssText = "display:inline-flex;align-items:center;gap:10px;margin-bottom:8px;";
    logoWrap.innerHTML =
      '<img src="' + badge + '" alt="School Logo" style="width:58px;height:58px;object-fit:contain;background:white;padding:4px;border-radius:12px;border:2px solid #fff;">' +
      (motto ? '<span style="color:#fff;font-style:italic;font-size:13px;">"' + motto + '"</span>' : '');
    headerEl.insertBefore(logoWrap, headerEl.firstChild);
  }
  
  // 2. Also render full school brand banner at top of #app
  var appEl = document.getElementById("app");
  if (appEl) {
    var bannerBox = document.getElementById("schoolAdminBrandBanner");
    if (!bannerBox) {
      bannerBox = document.createElement("div");
      bannerBox.id = "schoolAdminBrandBanner";
      appEl.insertBefore(bannerBox, appEl.firstChild);
    }
    bannerBox.innerHTML = buildSchoolBrandBanner(mySchool, "Official School Administrator Dashboard");
  }
}

(function initSchoolAdminLogoSync() {
  function runSync() {
    var mySchool = getDetectedSchoolAdminName();
    if (!mySchool) return;
    renderSchoolAdminDashboardBanner();
    
    if (typeof asooDb !== "undefined" && asooDb) {
      asooDb.collection("asoo_platform_data").doc("institutionProfiles").get().then(function(doc) {
        if (doc.exists && doc.data().data) {
          localStorage.setItem("institutionProfiles", doc.data().data);
          var oldHdr = document.getElementById("headerSchoolBadgeImg");
          if (oldHdr) oldHdr.remove();
          renderSchoolAdminDashboardBanner();
        }
      }).catch(function() {});
    }
  }
  
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runSync);
  } else {
    runSync();
  }
})();
