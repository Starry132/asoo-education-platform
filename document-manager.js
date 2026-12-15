/* =========================================
   DOCUMENT BANK
========================================= */

function documentManager() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📂 Document Bank</h2>';
  
  html += '<p>Create and manage admission document types.</p><br>';
  
  html += '<button onclick="addDocumentType()">➕ Add Document</button> ';
  
  html += '<button onclick="viewDocumentTypes()">👁 View Documents</button> ';
  
  html += '<button onclick="admissionManager()">⬅ Admission Manager</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   ADD DOCUMENT TYPE
========================================= */

function addDocumentType() {
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Add Document Type</h2><br>';
  
  html += '<label><b>Document Name</b></label><br><br>';
  
  html += '<input id="documentName"><br><br>';
  
  html += '<button onclick="saveDocumentType()">💾 Save Document</button> ';
  
  html += '<button onclick="documentManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   SAVE DOCUMENT TYPE
========================================= */

function saveDocumentType() {
  
  let name =
    document.getElementById("documentName").value.trim();
  
  if (name === "") {
    
    alert("Please enter Document Name.");
    
    return;
    
  }
  
  let documents =
    JSON.parse(localStorage.getItem("documentBank")) || [];
  
  for (let i = 0; i < documents.length; i++) {
    
    if (documents[i].name.toLowerCase() === name.toLowerCase()) {
      
      alert("This document already exists.");
      
      return;
      
    }
    
  }
  
  documents.push({
    
    id: Date.now(),
    
    name: name,
    
    status: "Active"
    
  });
  
  localStorage.setItem(
    "documentBank",
    JSON.stringify(documents)
  );
  
  alert("✅ Document Added Successfully.");
  
  documentManager();
  
}

/* =========================================
   VIEW DOCUMENT TYPES
========================================= */

function viewDocumentTypes() {
  
  let documents =
    JSON.parse(localStorage.getItem("documentBank")) || [];
  
  let html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📂 Document Bank</h2><br>';
  
  if (documents.length === 0) {
    
    html += "<p>No document types created yet.</p>";
    
  } else {
    
    for (let i = 0; i < documents.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:15px;margin-bottom:15px;border-radius:10px;">';
      
      html += "<h3>📄 " + documents[i].name + "</h3>";
      
      html += "<p><b>Status:</b> " + documents[i].status + "</p>";
      
      html += '<button onclick="editDocumentType(' + i + ')">✏ Edit</button> ';
      
      html += '<button onclick="deleteDocumentType(' + i + ')">🗑 Delete</button>';
      
      html += "</div>";
      
    }
    
  }
  
  html += '<button onclick="documentManager()">⬅ Back</button>';
  
  html += "</div>";
  
  document.getElementById("app").innerHTML = html;
  
}

/* =========================================
   EDIT DOCUMENT TYPE
========================================= */

function editDocumentType(index) {
  
  let documents =
    JSON.parse(localStorage.getItem("documentBank")) || [];
  
  let newName = prompt(
    "Edit Document Name",
    documents[index].name
  );
  
  if (newName === null) return;
  
  newName = newName.trim();
  
  if (newName === "") {
    
    alert("Document Name cannot be empty.");
    
    return;
    
  }
  
  documents[index].name = newName;
  
  localStorage.setItem(
    "documentBank",
    JSON.stringify(documents)
  );
  
  alert("✅ Document Updated Successfully.");
  
  viewDocumentTypes();
  
}

/* =========================================
   DELETE DOCUMENT TYPE
========================================= */

function deleteDocumentType(index) {
  
  let documents =
    JSON.parse(localStorage.getItem("documentBank")) || [];
  
  if (!confirm("⚠ Delete this document type?")) {
    
    return;
    
  }
  
  documents.splice(index, 1);
  
  localStorage.setItem(
    "documentBank",
    JSON.stringify(documents)
  );
  
  alert("✅ Document Deleted Successfully.");
  
  viewDocumentTypes();
  
}

/* =========================================
   LOAD APPLICANT DOCUMENTS
========================================= */

function loadApplicantDocuments() {
  
  let documents =
    JSON.parse(localStorage.getItem("documentBank")) || [];
  
  let html = "";
  
  for (let i = 0; i < documents.length; i++) {
    
    if (documents[i].status === "Active") {
      
      html +=
        '<label><b>📄 ' +
        documents[i].name +
        '</b></label><br><br>';
      
      html +=
        '<input type="file" id="document_' +
        documents[i].id +
        '"><br><br>';
      
    }
    
  }
  
  return html;
  
}