function questionManager() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📝 Question Manager</h2>';
  
  html += '<p>Manage CBT questions for every institution, department, level and course.</p>';
  
  html += '<br>';
  
  html += '<button onclick="addQuestion()">➕ Add Question</button> ';
  
  html += '<button onclick="bulkQuestionImport()">📥 Bulk Question Import</button><br><br>';
  
  html += '<button onclick="viewQuestions()">📖 View Questions</button> ';
  
  html += '<button onclick="editQuestions()">✏ Edit Questions</button> ';
  
  html += '<button onclick="searchQuestions()">🔍 Search Questions</button> ';
  
  html += '<button onclick="window.location.href = localStorage.getItem(\'loggedInStaff\') ? \'office-dashboard.html\' : \'admin-dashboard.html\'">🏠 Dashboard</button>';

  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function addQuestion() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>➕ Add Question</h2>';
  
  html += '<label><b>📅 Academic Session</b></label><br><br>';
html += '<select id="questionAcademicSession" onchange="loadQuestionSemesters()"></select><br><br>';

html += '<label><b>📚 Semester</b></label><br><br>';
html += '<select id="questionSemester" onchange="loadQuestionExaminations()"></select><br><br>';

html += '<label><b>📝 Examination</b></label><br><br>';
html += '<select id="questionExamination"></select><br><br>';
  
  html += '<label><b>🏛 Institution</b></label><br><br>';
  html += '<select id="questionInstitution" onchange="loadQuestionDepartments()"></select><br><br>';
  
  html += '<label><b>🏢 Department</b></label><br><br>';
  html += '<select id="questionDepartment" onchange="loadQuestionLevels()"></select><br><br>';
  
  html += '<label><b>🎓 Level</b></label><br><br>';
  html += '<select id="questionLevel" onchange="loadQuestionCourses()"></select><br><br>';
  
  html += '<label><b>📚 Course</b></label><br><br>';
  html += '<select id="questionCourse"></select><br><br>';
  
  html += '<label><b>📝 Question</b></label><br><br>';
  html += '<textarea id="questionText" rows="4"></textarea><br><br>';
  html += '<label><b>Option A</b></label><br><br>';
html += '<input id="optionA"><br><br>';

html += '<label><b>Option B</b></label><br><br>';
html += '<input id="optionB"><br><br>';

html += '<label><b>Option C</b></label><br><br>';
html += '<input id="optionC"><br><br>';

html += '<label><b>Option D</b></label><br><br>';
html += '<input id="optionD"><br><br>';

html += '<label><b>Correct Answer</b></label><br><br>';

html += '<select id="correctAnswer">';
html += '<option value="A">A</option>';
html += '<option value="B">B</option>';
html += '<option value="C">C</option>';
html += '<option value="D">D</option>';
html += '</select><br><br>';

html += '<label><b>Explanation (Optional)</b></label><br><br>';
html += '<textarea id="questionExplanation" rows="3"></textarea><br><br>';

html += '<button onclick="saveQuestion()">💾 Save Question</button> ';
  html += '<button onclick="questionManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;

  
  loadQuestionInstitutions();

  loadQuestionAcademicSessions();
}


function loadQuestionInstitutions() {
  
  var select =
    document.getElementById("questionInstitution");
  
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

function loadQuestionDepartments() {
  
  var institution =
    document.getElementById("questionInstitution").value;
  
  var select =
    document.getElementById("questionDepartment");
  
  if (!select) return;
  
  var departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Department</option>';
  
  for (var i = 0; i < departments.length; i++) {
    
    if (departments[i].institution === institution) {
      
      select.innerHTML +=
        '<option value="' +
        departments[i].name +
        '">' +
        departments[i].name +
        '</option>';
      
    }
    
  }
  
}

function loadQuestionLevels() {
  
  var institution =
    document.getElementById("questionInstitution").value;
  
  var select =
    document.getElementById("questionLevel");
  
  if (!select) return;
  
  var levels =
    JSON.parse(localStorage.getItem("levelBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Level</option>';
  
  for (var i = 0; i < levels.length; i++) {
    
    if (levels[i].institution === institution) {
      
      select.innerHTML +=
        '<option value="' +
        levels[i].name +
        '">' +
        levels[i].name +
        '</option>';
      
    }
    
  }
  
}

function loadQuestionCourses() {
  
  var institution =
    document.getElementById("questionInstitution").value;
  
  var department =
    document.getElementById("questionDepartment").value;
  
  var level =
    document.getElementById("questionLevel").value;
  
  var select =
    document.getElementById("questionCourse");
  
  if (!select) return;
  
  var courses =
    JSON.parse(localStorage.getItem("courseBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Course</option>';
  
  for (var i = 0; i < courses.length; i++) {
    
    if (
      courses[i].institution === institution &&
      courses[i].department === department &&
      courses[i].level === level
    ) {
      
      select.innerHTML +=
        '<option value="' +
        courses[i].name +
        '">' +
        courses[i].name +
        '</option>';
      
    }
    
  }
  
}

function saveQuestion() {
  
  var institution =
    document.getElementById("questionInstitution").value;
  
  var department =
    document.getElementById("questionDepartment").value;
  
  var level =
    document.getElementById("questionLevel").value;
  
  var course =
    document.getElementById("questionCourse").value;
  
  var academicSession =
  document.getElementById("questionAcademicSession").value;

var semester =
  document.getElementById("questionSemester").value;

var examination =
  document.getElementById("questionExamination").value;
  
  var question =
    document.getElementById("questionText").value.trim();
  
  var optionA =
    document.getElementById("optionA").value.trim();
  
  var optionB =
    document.getElementById("optionB").value.trim();
  
  var optionC =
    document.getElementById("optionC").value.trim();
  
  var optionD =
    document.getElementById("optionD").value.trim();
  
  var answer =
    document.getElementById("correctAnswer").value;
  
  var explanation =
    document.getElementById("questionExplanation").value.trim();
  
  if (
  institution === "" ||
  department === "" ||
  level === "" ||
  course === "" ||
  academicSession === "" ||
  semester === "" ||
  examination === "" ||
    question === "" ||
    optionA === "" ||
    optionB === "" ||
    optionC === "" ||
    optionD === ""
  ) {
    
    alert("Please complete all required fields.");
    
    return;
    
  }
  
  var questions =
    JSON.parse(localStorage.getItem("questionBank")) || [];
  
  questions.push({
  
  id: Date.now(),
  
  institutionId: institution,
  
  departmentId: department,
  
  levelId: level,
  
  courseId: course,
  
  academicSession: academicSession,
  
  semester: semester,
  
  examination: examination,
  
  institution: institution,
  
  department: department,
  
  level: level,
  
  course: course,
  
  question: question,
  
  optionA: optionA,
  
  optionB: optionB,
  
  optionC: optionC,
  
  optionD: optionD,
  
  answer: answer,
  
  explanation: explanation
  
});!hyty
  
  localStorage.setItem(
    "questionBank",
    JSON.stringify(questions)
  );
  
  alert("✅ Question saved successfully!");
  
  questionManager();
  
}

function viewQuestions() {
  
  var questions =
    JSON.parse(localStorage.getItem("questionBank")) || [];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📝 All Questions</h2>';
  
  if (questions.length === 0) {
    
    html += '<p>No questions available.</p>';
    
  } else {
    
    for (var i = 0; i < questions.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:20px;margin-bottom:20px;border-radius:12px;">';
      
      html += '<h3>📚 ' + questions[i].course + '</h3>';
      
      html += '<p><b>Institution:</b> ' + questions[i].institution + '</p>';
      
      html += '<p><b>Department:</b> ' + questions[i].department + '</p>';
      
      html += '<p><b>Level:</b> ' + questions[i].level + '</p>';
      
      html += '<p><b>Academic Session:</b> ' + (questions[i].academicSession || "Not Set") + '</p>';

html += '<p><b>Semester:</b> ' + (questions[i].semester || "Not Set") + '</p>';

html += '<p><b>Examination:</b> ' + (questions[i].examination || "Not Set") + '</p>';
      
      html += '<hr>';
      
      html += '<p><b>Question:</b> ' + questions[i].question + '</p>';
      
      html += '<p>A. ' + questions[i].optionA + '</p>';
      
      html += '<p>B. ' + questions[i].optionB + '</p>';
      
      html += '<p>C. ' + questions[i].optionC + '</p>';
      
      html += '<p>D. ' + questions[i].optionD + '</p>';
      
      html += '<p><b>Correct Answer:</b> ' + questions[i].answer + '</p>';
      
      if (questions[i].explanation !== "") {
        
        html += '<p><b>Explanation:</b> ' + questions[i].explanation + '</p>';
        
      }
      
      html += '</div>';
      
    }
    
  }
  
  html += '<button onclick="questionManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function editQuestions() {
  
  var questions =
    JSON.parse(localStorage.getItem("questionBank")) || [];
  
  console.log("Total Questions:", questions.length);

console.log(questions);

alert("Total Questions in Bank: " + questions.length);
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Questions</h2>';
  
  if (questions.length === 0) {
    
    html += '<p>No questions available.</p>';
    
  } else {
    
    for (var i = 0; i < questions.length; i++) {
      
      html += '<div style="border:1px solid #ddd;padding:20px;margin-bottom:20px;border-radius:12px;">';
      
      html += '<h3>📚 ' + questions[i].course + '</h3>';
      
      html += '<p><b>Academic Session:</b> ' + (questions[i].academicSession || "Not Set") + '</p>';

html += '<p><b>Semester:</b> ' + (questions[i].semester || "Not Set") + '</p>';

html += '<p><b>Examination:</b> ' + (questions[i].examination || "Not Set") + '</p>';
      
      html += '<p>' + questions[i].question + '</p>';
      
      html += '<button onclick="editQuestion(' + i + ')">✏ Edit</button> ';
      
      html += '<button onclick="deleteQuestion(' + i + ')">🗑 Delete</button>';
      
      html += '</div>';
      
    }
    
  }
  
  html += '<button onclick="questionManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function deleteQuestion(id) {
  
  if (!confirm("⚠️ Are you sure you want to delete this question?")) {
  
  return;
  
}
  
  var questionBank =
    JSON.parse(localStorage.getItem("questionBank")) || [];
  
  var newQuestionBank = [];

for (var i = 0; i < questionBank.length; i++) {
  
  if (questionBank[i].id !== id) {
    
    newQuestionBank.push(questionBank[i]);
    
  }
  
}

questionBank = newQuestionBank;
  
  // Save updated data
  localStorage.setItem(
    "questionBank",
    JSON.stringify(questionBank)
  );
  
  // Reload Edit Questions
  searchQuestions();
  
  // Show success message
  setTimeout(function() {
    alert("🗑 Question deleted successfully!");
  }, 100);
  
}

function editQuestion(index) {
  
  var questions =
    JSON.parse(localStorage.getItem("questionBank")) || [];
  
  var q = questions[index];
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>✏ Edit Question</h2>';
  
  html += '<label><b>Question</b></label><br><br>';
  html += '<textarea id="editQuestionText" rows="4">' + q.question + '</textarea><br><br>';
  
  html += '<label><b>Option A</b></label><br><br>';
  html += '<input id="editOptionA" value="' + q.optionA + '"><br><br>';
  
  html += '<label><b>Option B</b></label><br><br>';
  html += '<input id="editOptionB" value="' + q.optionB + '"><br><br>';
  
  html += '<label><b>Option C</b></label><br><br>';
  html += '<input id="editOptionC" value="' + q.optionC + '"><br><br>';
  
  html += '<label><b>Option D</b></label><br><br>';
  html += '<input id="editOptionD" value="' + q.optionD + '"><br><br>';
  
  html += '<label><b>Correct Answer</b></label><br><br>';
  
  html += '<select id="editAnswer">';
  html += '<option value="A"' + (q.answer == "A" ? " selected" : "") + '>A</option>';
  html += '<option value="B"' + (q.answer == "B" ? " selected" : "") + '>B</option>';
  html += '<option value="C"' + (q.answer == "C" ? " selected" : "") + '>C</option>';
  html += '<option value="D"' + (q.answer == "D" ? " selected" : "") + '>D</option>';
  html += '</select><br><br>';
  
  html += '<label><b>Explanation</b></label><br><br>';
  html += '<textarea id="editExplanation" rows="3">' + (q.explanation || "") + '</textarea><br><br>';
  
  html += '<button onclick="updateQuestion(' + index + ')">💾 Update Question</button> ';
  html += '<button onclick="editQuestions()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
}

function updateQuestion(index) {
  
  var questions =
    JSON.parse(localStorage.getItem("questionBank")) || [];
  
  questions[index].question =
    document.getElementById("editQuestionText").value.trim();
  
  questions[index].optionA =
    document.getElementById("editOptionA").value.trim();
  
  questions[index].optionB =
    document.getElementById("editOptionB").value.trim();
  
  questions[index].optionC =
    document.getElementById("editOptionC").value.trim();
  
  questions[index].optionD =
    document.getElementById("editOptionD").value.trim();
  
  questions[index].answer =
    document.getElementById("editAnswer").value;
  
  questions[index].explanation =
    document.getElementById("editExplanation").value.trim();
  
  localStorage.setItem(
    "questionBank",
    JSON.stringify(questions)
  );
  
  alert("✅ Question updated successfully!");
  
  editQuestions();
  
}

function loadQuestionAcademicSessions() {
  
  let sessions =
    JSON.parse(localStorage.getItem("academicSessions")) || [];
  
  let select =
    document.getElementById("questionAcademicSession");
  
  if (!select) return;
  
  select.innerHTML = "";
  
  select.innerHTML +=
    '<option value="">Select Academic Session</option>';
  
  sessions.forEach(function(item) {
    
    select.innerHTML +=
      '<option value="' + item.session + '">' +
      item.session +
      '</option>';
  });
  
  if (select.options.length > 1) {
  select.selectedIndex = 1;
  loadQuestionSemesters();
}
}

function loadQuestionSemesters() {
  
  var select =
    document.getElementById("questionSemester");
  
  if (!select) return;
  
  var semesters =
    JSON.parse(localStorage.getItem("academicSemesters")) || [];
  
  select.innerHTML =
    '<option value="">Select Semester</option>';
  
  for (var i = 0; i < semesters.length; i++) {
    
    select.innerHTML +=
      '<option value="' +
      semesters[i].name +
      '">' +
      semesters[i].name +
      '</option>';
    
  }
  
if (select.options.length > 1) {
  select.selectedIndex = 1;
  loadQuestionExaminations();
}

}

function loadQuestionExaminations() {
  
  var semester =
    document.getElementById("questionSemester").value;
  
  var select =
    document.getElementById("questionExamination");
  
  if (!select) return;
  
  var exams = getExaminations();
  
  select.innerHTML =
    '<option value="">Select Examination</option>';
  
  for (var i = 0; i < exams.length; i++) {
    
    if (exams[i].semester === semester) {
      
      select.innerHTML +=
        '<option value="' +
        exams[i].name +
        '">' +
        exams[i].name +
        '</option>';
      
    }
    
  }
  
}

function bulkQuestionImport() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>📥 Bulk Question Import</h2>';
  
  html += '<label><b>🏛 Institution</b></label><br><br>';
  html += '<select id="bulkInstitution" onchange="loadBulkDepartments()"></select><br><br>';
  
  html += '<label><b>🏢 Department</b></label><br><br>';
  html += '<select id="bulkDepartment" onchange="loadBulkLevels()"></select><br><br>';
  
  html += '<label><b>🎓 Level</b></label><br><br>';
  html += '<select id="bulkLevel" onchange="loadBulkCourses()"></select><br><br>';
  
  html += '<label><b>📚 Course</b></label><br><br>';
  html += '<select id="bulkCourse"></select><br><br>';
  
  html += '<label><b>📅 Academic Session</b></label><br><br>';
  html += '<select id="bulkAcademicSession" onchange="loadBulkSemesters()"></select><br><br>';
  
  html += '<label><b>📚 Semester</b></label><br><br>';
  html += '<select id="bulkSemester" onchange="loadBulkExaminations()"></select><br><br>';
  
  html += '<label><b>📝 Examination</b></label><br><br>';
  html += '<select id="bulkExamination"></select><br><br>';
  
  html += '<label><b>📄 Paste Questions</b></label><br><br>';
  html += '<textarea id="bulkQuestions" rows="20"></textarea><br><br>';
  
  html += '<button onclick="previewBulkQuestions()">👁 Preview</button> ';
  html += '<button onclick="questionManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
  loadBulkInstitutions();
  
  loadBulkAcademicSessions();
  
  loadBulkSemesters();
}

function previewBulkQuestions() {
  
  var institution =
    document.getElementById("bulkInstitution").value;
  
  var department =
    document.getElementById("bulkDepartment").value;
  
  var level =
    document.getElementById("bulkLevel").value;
  
  var course =
    document.getElementById("bulkCourse").value;
  
  var session =
    document.getElementById("bulkAcademicSession").value;
  
  var semester =
    document.getElementById("bulkSemester").value;
  
  var examination =
    document.getElementById("bulkExamination").value;
  
  var text =
    document.getElementById("bulkQuestions").value.trim();
  
  if (text === "") {
    
    alert("Please paste your questions first.");
    
    return;
    
  }
  
  if (
    institution === "" ||
    department === "" ||
    level === "" ||
    course === "" ||
    session === "" ||
    semester === "" ||
    examination === ""
  ) {
    
    alert("Please complete all selections before previewing.");
    
    return;
    
  }
  
  var html = "";
  
  var errors = [];
  
  var duplicateQuestions = [];
  
  var existingQuestions =
    JSON.parse(localStorage.getItem("questionBank")) || [];
  
  var blocks = text.split("Question:");
  
  var totalQuestions = blocks.length - 1;
  
  var duplicateCount = 0;
  
  for (var i = 1; i < blocks.length; i++) {
    
    var questionTitle =
      blocks[i].split("\n")[0].trim();
    
    if (duplicateQuestions.indexOf(questionTitle) !== -1) {
      
      duplicateCount++;
      
      errors.push(
        "❌ Duplicate Question in import: " +
        questionTitle
      );
      
    } else {
      
      duplicateQuestions.push(questionTitle);
      
    }
    
    for (var j = 0; j < existingQuestions.length; j++) {
      
      if (
        existingQuestions[j].question &&
        existingQuestions[j].question.trim().toLowerCase() ===
        questionTitle.toLowerCase()
      ) {
        
        duplicateCount++;
        
        errors.push(
          "❌ Already exists in Question Bank: " +
          questionTitle
        );
        
        break;
        
      }
      
    }
    
  }
  
  if (text.indexOf("Question:") === -1) {
    
    errors.push("❌ No Question found.");
    
  }
  
  if (text.indexOf("A.") === -1) {
    
    errors.push("❌ Option A is missing.");
    
  }
  
  if (text.indexOf("B.") === -1) {
    
    errors.push("❌ Option B is missing.");
    
  }
  
  if (text.indexOf("C.") === -1) {
    
    errors.push("❌ Option C is missing.");
    
  }
  
  if (text.indexOf("D.") === -1) {
    
    errors.push("❌ Option D is missing.");
    
  }
  
  if (text.indexOf("Answer:") === -1) {
    
    errors.push("❌ Answer is missing.");
    
  }
  
  var validQuestions =
    totalQuestions - duplicateCount;
  
  if (validQuestions < 0) {
    
    validQuestions = 0;
    
  }
  
  html += '<div class="card">';
  
  html += '<h2>👁 Bulk Question Preview</h2>';
  
  html += '<hr>';
  
  html += '<h3>📊 Import Statistics</h3>';
  
  html +=
    '<p><b>Total Questions:</b> ' +
    totalQuestions +
    '</p>';
  
  html +=
    '<p><b>Valid Questions:</b> ' +
    validQuestions +
    '</p>';
  
  html +=
    '<p><b>Validation Errors:</b> ' +
    errors.length +
    '</p>';
  
  html +=
    '<p><b>Duplicate Questions:</b> ' +
    duplicateCount +
    '</p>';
  
  html += '<hr><br>';
  
  html += '<h3>📋 Import Summary</h3>';

html += '<p><b>🏛 Institution:</b> ' + institution + '</p>';

html += '<p><b>🏢 Department:</b> ' + department + '</p>';

html += '<p><b>🎓 Level:</b> ' + level + '</p>';

html += '<p><b>📚 Course:</b> ' + course + '</p>';

html += '<p><b>📅 Academic Session:</b> ' + session + '</p>';

html += '<p><b>📖 Semester:</b> ' + semester + '</p>';

html += '<p><b>📝 Examination:</b> ' + examination + '</p>';

html += '<hr>';

html += '<h3>✅ Validation Report</h3>';

if (errors.length === 0) {
  
  html += '<p style="color:green;"><b>Status:</b> ✅ Ready for Import</p>';
  
} else {
  
  html += '<p style="color:red;"><b>Status:</b> ⚠ Validation Errors Found</p>';
  
  html += '<ul>';
  
  for (var i = 0; i < errors.length; i++) {
    
    html += '<li style="color:red;">' + errors[i] + '</li>';
    
  }
  
  html += '</ul>';
  
}

html += '<hr>';

html += '<h3>📄 Preview</h3>';

html += '<div style="max-height:400px;overflow:auto;border:1px solid #ddd;padding:10px;border-radius:8px;">';

var lines = text.split("\n");

for (var i = 0; i < lines.length; i++) {
  
  html += '<p>' + (i + 1) + '. ' + lines[i] + '</p>';
  
}

html += '</div><br>';

if (errors.length === 0) {
  
  html += '<button onclick="importBulkQuestions()">💾 Import Questions</button> ';
  
} else {
  
  html += '<button disabled style="background:#999;color:white;cursor:not-allowed;">❌ Fix Errors Before Import</button> ';
  
}

html += '<button onclick="bulkQuestionImport()">⬅ Back</button>';

html += '</div>';

sessionStorage.setItem("bulkImportData", JSON.stringify({
  
  institution: institution,
  
  department: department,
  
  level: level,
  
  course: course,
  
  academicSession: session,
  
  semester: semester,
  
  examination: examination,
  
  bulkQuestions: text
  
}));

document.getElementById("app").innerHTML = html;

}

function importBulkQuestions() {
  
var importData =
  JSON.parse(sessionStorage.getItem("bulkImportData"));

if (!importData) {
  
  alert("Bulk import data not found.");
  
  return;
  
}

var institution = importData.institution;

var department = importData.department;

var level = importData.level;

var course = importData.course;

var session = importData.academicSession;

var semester = importData.semester;

var examination = importData.examination;

var text = importData.bulkQuestions;
  
  if (text === "") {
    
    alert("No questions found.");
    
    return;
    
  }
  
  var blocks = text.split("Question:");
  
  var questions =
    JSON.parse(localStorage.getItem("questionBank")) || [];
  
  var imported = 0;
  
  for (var i = 1; i < blocks.length; i++) {
    
    var block = blocks[i].trim();
    
    var lines = block.split("\n");
    
    var question = "";
    
    var optionA = "";
    
    var optionB = "";
    
    var optionC = "";
    
    var optionD = "";
    
    var answer = "";
    
    var explanation = "";
    
    for (var j = 0; j < lines.length; j++) {
      
      var line = lines[j].trim();
      
      if (j === 0) {
        
        question = line;
        
      } else if (line.startsWith("A.")) {
        
        optionA = line.substring(2).trim();
        
      } else if (line.startsWith("B.")) {
        
        optionB = line.substring(2).trim();
        
      } else if (line.startsWith("C.")) {
        
        optionC = line.substring(2).trim();
        
      } else if (line.startsWith("D.")) {
        
        optionD = line.substring(2).trim();
        
      } else if (line.startsWith("Answer:")) {
        
        answer = line.replace("Answer:", "").trim();
        
      } else if (line.startsWith("Explanation:")) {
        
        explanation = line.replace("Explanation:", "").trim();
        
      }
      
    }
    
    questions.push({
  
  id: Date.now() + i,
  
  institution: institution,
  
  department: department,
  
  level: level,
  
  course: course,
  
  academicSession: session,
  
  semester: semester,
  
  examination: examination,
  
  question: question,
  
  optionA: optionA,
  
  optionB: optionB,
  
  optionC: optionC,
  
  optionD: optionD,
  
  answer: answer,
  
  explanation: explanation
  
});
    
    imported++;
    
  }
  
  localStorage.setItem(
    "questionBank",
    JSON.stringify(questions)
  );
  
  alert("✅ " + imported + " questions imported successfully.");
  
  questionManager();
  
}

function loadBulkInstitutions() {
  
  var select =
    document.getElementById("bulkInstitution");
  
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

function loadBulkAcademicSessions() {
  
  var sessions =
    JSON.parse(localStorage.getItem("academicSessions")) || [];
  
  var select =
    document.getElementById("bulkAcademicSession");
  
  if (!select) return;
  
  select.innerHTML =
    '<option value="">Select Academic Session</option>';
  
  for (var i = 0; i < sessions.length; i++) {
    
    select.innerHTML +=
      '<option value="' +
      sessions[i].session +
      '">' +
      sessions[i].session +
      '</option>';
    
  }
  
}

function loadBulkDepartments() {
  
  var institution =
    document.getElementById("bulkInstitution").value;
  
  var select =
    document.getElementById("bulkDepartment");
  
  if (!select) return;
  
  var departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Department</option>';
  
  for (var i = 0; i < departments.length; i++) {
    
    if (departments[i].institution === institution) {
      
      select.innerHTML +=
        '<option value="' +
        departments[i].name +
        '">' +
        departments[i].name +
        '</option>';
      
    }
    
  }
  
}

function loadBulkLevels() {
  
  var institution =
    document.getElementById("bulkInstitution").value;
  
  var select =
    document.getElementById("bulkLevel");
  
  if (!select) return;
  
  var levels =
    JSON.parse(localStorage.getItem("levelBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Level</option>';
  
  for (var i = 0; i < levels.length; i++) {
    
    if (levels[i].institution === institution) {
      
      select.innerHTML +=
        '<option value="' +
        levels[i].name +
        '">' +
        levels[i].name +
        '</option>';
      
    }
    
  }
  
}

function loadBulkCourses() {
  
  var institution =
    document.getElementById("bulkInstitution").value;
  
  var department =
    document.getElementById("bulkDepartment").value;
  
  var level =
    document.getElementById("bulkLevel").value;
  
  var select =
    document.getElementById("bulkCourse");
  
  if (!select) return;
  
  var courses =
    JSON.parse(localStorage.getItem("coursetBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Course</option>';
  
  for (var i = 0; i < courses.length; i++) {
    
    if (
      courses[i].institution === institution &&
      courses[i].department === department &&
      courses[i].level === level
    ) {
      
      select.innerHTML +=
        '<option value="' +
        courses[i].name +
        '">' +
        courses[i].name +
        '</option>';
      
    }
    
  }
  
}

function loadBulkExaminations() {
  
  var semester =
    document.getElementById("bulkSemester").value;
  
  var select =
    document.getElementById("bulkExamination");
  
  if (!select) return;
  
  var exams =
    JSON.parse(localStorage.getItem("academicExaminations")) || [];
  
  select.innerHTML =
    '<option value="">Select Examination</option>';
  
  for (var i = 0; i < exams.length; i++) {
    
    if (exams[i].semester === semester) {
      
      select.innerHTML +=
        '<option value="' +
        exams[i].name +
        '">' +
        exams[i].name +
        '</option>';
      
    }
    
  }
  
}

function loadBulkSemesters() {
  
  var select =
    document.getElementById("bulkSemester");
  
  if (!select) return;
  
  var semesters =
    JSON.parse(localStorage.getItem("academicSemesters")) || [];
  
  select.innerHTML =
    '<option value="">Select Semester</option>';
  
  for (var i = 0; i < semesters.length; i++) {
    
    select.innerHTML +=
      '<option value="' +
      semesters[i].name +
      '">' +
      semesters[i].name +
      '</option>';
    
  }
  
}

function searchQuestions() {
  
  var html = "";
  
  html += '<div class="card">';
  
  html += '<h2>🔍 Search Questions</h2>';
  
  html += '<label><b>🏛 Institution</b></label><br><br>';
  html += '<select id="searchInstitution" onchange="loadSearchDepartments()"></select><br><br>';
  
  html += '<label><b>🏢 Department</b></label><br><br>';
  html += '<select id="searchDepartment" onchange="loadSearchLevels()"></select><br><br>';
  
  html += '<label><b>🎓 Level</b></label><br><br>';
  html += '<select id="searchLevel" onchange="loadSearchCourses()"></select><br><br>';
  
  html += '<label><b>📚 Course</b></label><br><br>';
html += '<select id="searchCourse"></select><br><br>';

html += '<label><b>📅 Academic Session</b></label><br><br>';
html += '<select id="searchAcademicSession" onchange="loadSearchSemesters()"></select><br><br>';

html += '<label><b>📖 Semester</b></label><br><br>';
html += '<select id="searchSemester" onchange="loadSearchExaminations()"></select><br><br>';

html += '<label><b>📝 Examination</b></label><br><br>';
html += '<select id="searchExamination"></select><br><br>';

html += '<label><b>🔤 Keyword</b></label><br><br>';
  html += '<input type="text" id="searchKeyword" placeholder="Enter keyword"><br><br>';
  
  html += '<button onclick="performQuestionSearch()">🔍 Search</button> ';
  
  html += '<button onclick="questionManager()">⬅ Back</button>';
  
  html += '</div>';
  
  document.getElementById("app").innerHTML = html;
  
  loadSearchInstitutions();
  
  loadSearchAcademicSessions();
}

function loadSearchInstitutions() {
  
  var select =
    document.getElementById("searchInstitution");
  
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

function loadSearchDepartments() {
  
  var institution =
    document.getElementById("searchInstitution").value;
  
  var select =
    document.getElementById("searchDepartment");
  
  if (!select) return;
  
  var departments =
    JSON.parse(localStorage.getItem("departmentBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Department</option>';
  
  for (var i = 0; i < departments.length; i++) {
    
    if (departments[i].institution === institution) {
      
      select.innerHTML +=
        '<option value="' +
        departments[i].name +
        '">' +
        departments[i].name +
        '</option>';
      
    }
    
  }
  
}

function loadSearchLevels() {
  
  var institution =
    document.getElementById("searchInstitution").value;
  
  var select =
    document.getElementById("searchLevel");
  
  if (!select) return;
  
  var levels =
    JSON.parse(localStorage.getItem("levelBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Level</option>';
  
  for (var i = 0; i < levels.length; i++) {
    
    if (levels[i].institution === institution) {
      
      select.innerHTML +=
        '<option value="' +
        levels[i].name +
        '">' +
        levels[i].name +
        '</option>';
      
    }
    
  }
  
}

function loadSearchCourses() {
  
  var institution =
    document.getElementById("searchInstitution").value;
  
  var department =
    document.getElementById("searchDepartment").value;
  
  var level =
    document.getElementById("searchLevel").value;
  
  var select =
    document.getElementById("searchCourse");
  
  if (!select) return;
  
  var courses =
    JSON.parse(localStorage.getItem("courseBank")) || [];
  
  select.innerHTML =
    '<option value="">Select Course</option>';
  
  for (var i = 0; i < courses.length; i++) {
    
    if (
      coirses[i].institution === institution &&
      courses[i].department === department &&
      courses[i].level === level
    ) {
      
      select.innerHTML +=
        '<option value="' +
        courses[i].name +
        '">' +
        courses[i].name +
        '</option>';
      
    }
    
  }
  
}

function loadSearchAcademicSessions() {
  
  var select =
    document.getElementById("searchAcademicSession");
  
  if (!select) return;
  
  var sessions =
    JSON.parse(localStorage.getItem("academicSessions")) || [];
  
  select.innerHTML =
    '<option value="">Select Academic Session</option>';
  
  for (var i = 0; i < sessions.length; i++) {
    
    select.innerHTML +=
      '<option value="' +
      sessions[i].session +
      '">' +
      sessions[i].session +
      '</option>';
    
  }
  
}

function loadSearchSemesters() {
  
  var select =
    document.getElementById("searchSemester");
  
  if (!select) return;
  
  var semesters =
    JSON.parse(localStorage.getItem("academicSemesters")) || [];
  
  select.innerHTML =
    '<option value="">Select Semester</option>';
  
  for (var i = 0; i < semesters.length; i++) {
    
    select.innerHTML +=
      '<option value="' +
      semesters[i].name +
      '">' +
      semesters[i].name +
      '</option>';
    
  }
  
}

function loadSearchExaminations() {
  
  var semester =
    document.getElementById("searchSemester").value;
  
  var select =
    document.getElementById("searchExamination");
  
  if (!select) return;
  
  var examinations =
    JSON.parse(localStorage.getItem("academicExaminations")) || [];
  
  select.innerHTML =
    '<option value="">Select Examination</option>';
  
  for (var i = 0; i < examinations.length; i++) {
    
    if (examinations[i].semester === semester) {
      
      select.innerHTML +=
        '<option value="' +
        examinations[i].name +
        '">' +
        examinations[i].name +
        '</option>';
      
    }
    
  }
  
}

function performQuestionSearch() {
  
  var institution =
    document.getElementById("searchInstitution").value;
  
  var department =
    document.getElementById("searchDepartment").value;
  
  var level =
    document.getElementById("searchLevel").value;
  
  var course =
    document.getElementById("searchCourse").value;
  
  var session =
    document.getElementById("searchAcademicSession").value;
  
  var semester =
    document.getElementById("searchSemester").value;
  
  var examination =
    document.getElementById("searchExamination").value;
  
  var keyword =
    document.getElementById("searchKeyword").value.toLowerCase();
  
  var questionBank =
    JSON.parse(localStorage.getItem("questionBank")) || [];
  
  var results = [];
  
  for (var i = 0; i < questionBank.length; i++) {
    
    var q = questionBank[i];
    
    if (
      
      (institution === "" || q.institution === institution) &&
      
      (department === "" || q.department === department) &&
      
      (level === "" || q.level === level) &&
      
      (course === "" || q.course === course) &&
      
      (session === "" || q.academicSession === session) &&
      
      (semester === "" || q.semester === semester) &&
      
      (examination === "" || q.examination === examination) &&
      
      (keyword === "" ||
        
        q.question.toLowerCase().indexOf(keyword) !== -1)
      
    ) {
      
      results.push(q);
      
    }
    
  }
  
  var html = "";

html += '<div class="card">';

html += '<h2>🔍 Search Results</h2>';

html += '<p><b>Total Results:</b> ' + results.length + '</p><hr>';

if (results.length === 0) {
  
  html += '<p style="color:red;"><b>No questions found.</b></p>';
  
} else {
  
  for (var i = 0; i < results.length; i++) {
    
    html += '<div style="border:1px solid #ddd;padding:10px;margin-bottom:15px;border-radius:8px;">';
    
    html += '<p><b>Question:</b> ' + results[i].question + '</p>';
    
    html += '<p>A. ' + results[i].optionA + '</p>';
    
    html += '<p>B. ' + results[i].optionB + '</p>';
    
    html += '<p>C. ' + results[i].optionC + '</p>';
    
    html += '<p>D. ' + results[i].optionD + '</p>';
    
    html += '<p><b>Answer:</b> ' + results[i].answer + '</p><br>';

html += '<button onclick="editQuestion(' + questionBank.indexOf(results[i]) + ')">✏ Edit</button> ';

html += '<button onclick="deleteQuestion(' + results[i].id + ')">🗑 Delete</button>';

html += '</div>';
    
  }
  
}

html += '<button onclick="searchQuestions()">⬅ Back to Search</button>';

document.getElementById("app").innerHTML = html;
  
}

