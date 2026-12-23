/* =========================================
   DOCUMENT BANK (SCHOOL-ISOLATED)
========================================= */

function getScopedDocuments(targetSchool) {
  let all = JSON.parse(localStorage.getItem("documentBank")) || [];
  let school = (targetSchool || (typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "")).trim().toLowerCase();
  if (!school) return [];
  return all.filter(function(d) {
    let dSchool = (d.institution || d.school || "").trim().toLowerCase();
    return dSchool === school;
  });
}

function documentManager() {
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  let html = '<div class="card">';
  html += '<h2>📂 Document Bank</h2>';
  html += '<p>Create and manage admission document types for <b>' + (mySchool || "your school") + '</b>.</p><br>';
  html += '<button onclick="addDocumentType()">➕ Add Document</button> ';
  html += '<button onclick="viewDocumentTypes()">👁 View Documents</button> ';
  html += '<button onclick="window.location.href=\'admin-dashboard.html\'">🏠 Dashboard</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function addDocumentType() {
  let html = '<div class="card">';
  html += '<h2>➕ Add Document Type</h2><br>';
  html += '<label><b>Document Name</b></label><br><br>';
  html += '<input id="documentName" placeholder="e.g. Birth Certificate, O-Level Result"><br><br>';
  html += '<button onclick="saveDocumentType()">💾 Save Document</button> ';
  html += '<button onclick="documentManager()">⬅ Back</button>';
  html += '</div>';
  document.getElementById("app").innerHTML = html;
}

function saveDocumentType() {
  let name = document.getElementById("documentName").value.trim();
  if (!name) {
    alert("Please enter Document Name.");
    return;
  }
  
  let mySchool = typeof getActiveUserSchool === "function" ? getActiveUserSchool() : "";
  if (!mySchool) {
    alert("⚠ Active school not detected. Please sign in as a School Administrator.");
    return;
  }
  
  let all = JSON.parse(localStorage.getItem("documentBank")) || [];
  let dup = all.find(function(d) {
    return (d.name || "").trim().toLowerCase() === name.toLowerCase() &&
      (d.institution || d.school || "").trim().toLowerCase() === mySchool.toLowerCase();
  });
  if (dup) {
    alert("This document already exists for your school.");
    return;
  }
  
  all.push({
    id: Date.now(),
    name: name,
    school: mySchool,
    institution: mySchool,
    status: "Active"
  });
  
  localStorage.setItem("documentBank", JSON.stringify(all));
  alert("✅ Document Added Successfully for " + mySchool + ".");
  documentManager();
}

function viewDocumentTypes() {
  let all = JSON.parse(localStorage.getItem("documentBank")) || [];
  let documents = getScopedDocuments();
  let html = '<div class="card"><h2>📂 Document Bank (Your School Only)</h2><br>';
  
  if (documents.length === 0) {
    html += "<p>No document types created for your school yet.</p>";
  } else {
    for (let i = 0; i < documents.length; i++) {
      let realIndex = all.indexOf(documents[i]);
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      html += "<h3>📄 " + documents[i].name + "</h3>";
      html += "<p><b>School:</b> " + (documents[i].institution || documents[i].school) + "</p>";
      html += "<p><b>Status:</b> " + documents[i].status + "</p>";
      html += '<button onclick="editDocumentType(' + realIndex + ')">✏ Edit</button> ';
      html += '<button onclick="deleteDocumentType(' + realIndex + ')">🗑 Delete</button>';
      html += "</div>";
    }
  }
  
  html += '<button onclick="documentManager()">⬅ Back</button></div>';
  document.getElementById("app").innerHTML = html;
}

function editDocumentType(index) {
  let documents = JSON.parse(localStorage.getItem("documentBank")) || [];
  if (!documents[index]) return;
  let newName = prompt("Edit Document Name", documents[index].name);
  if (newName === null) return;
  newName = newName.trim();
  if (!newName) {
    alert("Document Name cannot be empty.");
    return;
  }
  documents[index].name = newName;
  localStorage.setItem("documentBank", JSON.stringify(documents));
  alert("✅ Document Updated Successfully.");
  viewDocumentTypes();
}

function deleteDocumentType(index) {
  let documents = JSON.parse(localStorage.getItem("documentBank")) || [];
  if (!documents[index]) return;
  if (!confirm("⚠ Delete this document type?")) return;
  documents.splice(index, 1);
  localStorage.setItem("documentBank", JSON.stringify(documents));
  alert("✅ Document Deleted Successfully.");
  viewDocumentTypes();
}

function loadApplicantDocuments(selectedSchool) {
  let schoolEl = document.getElementById("appSchool") || document.getElementById("applicantSchool") || document.getElementById("regInstitution");
  let targetSchool = selectedSchool || (schoolEl ? schoolEl.value : "");
  let documents = getScopedDocuments(targetSchool);
  let html = "";
  
  for (let i = 0; i < documents.length; i++) {
    if (documents[i].status === "Active") {
      html += '<label><b>📄 ' + documents[i].name + '</b></label><br><br>';
      html += '<input type="file" data-doc-name="' + documents[i].name + '" id="document_' + documents[i].id + '"><br><br>';
    }
  }
  return html;
}