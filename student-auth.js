/* ===========================
   STUDENT AUTHENTICATION
=========================== */

function registerStudent() {


  var student = {

    fullName:
      document.getElementById("regName").value.trim(),

    email:
      document.getElementById("regEmail").value.trim(),

    phone:
      document.getElementById("regPhone").value.trim(),

    institutionId:
  document.getElementById("regInstitution").value,
  
  departmentId:
  document.getElementById("regDepartment").value,
  
  levelId:
  document.getElementById("regLevel").value,
  
  institution:
  document.getElementById("regInstitution").value,
  
  department:
  document.getElementById("regDepartment").value,
  
  level:
  document.getElementById("regLevel").value,

    parentName:
      document.getElementById("regParentName").value.trim(),

    parentPhone:
      document.getElementById("regParentPhone").value.trim(),

    parentEmail:
      document.getElementById("regParentEmail").value.trim(),

    password:
      document.getElementById("regPassword").value

  };

  var confirm =
    document.getElementById("regConfirmPassword").value;

  if (
    student.fullName === "" ||
    student.email === "" ||
    student.password === "" ||
    confirm === ""
  ) {

    alert("Please complete all required fields.");
    return;

  }

  if (student.password !== confirm) {

    alert("Passwords do not match.");
    return;

  }

  var exists = accounts.find(function(acc){

    return acc.email === student.email;

  });

  if (exists){

    alert("Email already registered.");
    return;

  }

  accounts.push(student);

  localStorage.setItem(
    "studentAccounts",
    JSON.stringify(accounts)
  );

  alert("Registration Successful!");

  window.location.href = "login.html";

}

function loginStudent(){

  var email =
    document.getElementById("loginEmail").value.trim();

  var password =
    document.getElementById("loginPassword").value;

  var accounts =
  JSON.parse(localStorage.getItem("studentAccounts")) || [];

var studentBank =
  JSON.parse(localStorage.getItem("studentBank")) || [];

/* Check Self Registered Students */

var account = accounts.find(function(acc) {
  
  return acc.email === email &&
    acc.password === password;
  
});

/* Check Admitted Students */

if (!account) {
  
  account = studentBank.find(function(student) {
    
    return student.email === email &&
      student.password === password;
    
  });
  
}

  if (!account) {
  
  alert(
    "Login Failed\n\n" +
    "Email: " + email +
    "\nPassword: " + password +
    "\n\nNo matching student was found."
  );
  
  return;
  
}

  localStorage.setItem(
  "loggedInStudent",
  JSON.stringify(account)
);

if (account.mustChangePassword === true) {
  
  window.location.href = "change-password.html";
  
} else {
  
  window.location.href = "index.html";
  
}

}

function logoutStudent(){

  localStorage.removeItem("loggedInStudent");

  window.location.href="login.html";

}

/* =========================================
   FIRST LOGIN PASSWORD CHANGE
========================================= */

function changeStudentPassword() {
  
  let newPassword =
    document.getElementById("newPassword").value.trim();
  
  let confirmPassword =
    document.getElementById("confirmPassword").value.trim();
  
  if (newPassword === "" || confirmPassword === "") {
    
    alert("⚠ Please complete both password fields.");
    
    return;
    
  }
  
  if (newPassword !== confirmPassword) {
    
    alert("⚠ Passwords do not match.");
    
    return;
    
  }
  
  let student =
    JSON.parse(localStorage.getItem("loggedInStudent"));
  
  if (!student) {
  
  alert("⚠ Please login first.");
  
  window.location.href = "student-login.html";
  
  return;
  
}
  
  let studentBank =
    JSON.parse(localStorage.getItem("studentBank")) || [];
  
  for (let i = 0; i < studentBank.length; i++) {
    
    if (studentBank[i].studentId === student.studentId) {
      
      studentBank[i].password = newPassword;
      
      studentBank[i].mustChangePassword = false;
      
      student = studentBank[i];
      
      break;
      
    }
    
  }
  
  localStorage.setItem(
    "studentBank",
    JSON.stringify(studentBank)
  );
  
  localStorage.setItem(
    "loggedInStudent",
    JSON.stringify(student)
  );
  
  alert("✅ Password Changed Successfully.");
  
  window.location.href = "index.html";
  
}