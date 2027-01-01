/* =========================================
   ASOO EDUCATION PLATFORM
   FIREBASE CLOUD SYNC BRIDGE (1MB-SAFE + FULL SYNC KEYS)
========================================= */

const firebaseConfig = {
  apiKey: "AIzaSyAyoT3cNoqQESeMUzQotgk5xcghjPA46m8",
  authDomain: "asoo-education-platform" + "." + "firebaseapp" + "." + "com",
  projectId: "asoo-education-platform",
  storageBucket: "asoo-education-platform.firebasestorage.app",
  messagingSenderId: "662173269893",
  appId: "1:662173269893:web:3210b87592d0acada3ceec",
  measurementId: "G-QVWLKG0LCR"
};

if (typeof firebase !== "undefined" && !firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const asooDb = typeof firebase !== "undefined" ? firebase.firestore() : null;

const SYNC_KEYS = [
  "schools",
  "institutionBank",
  "institutionProfiles",
  "departmentBank",
  "programmeBank",
  "levelBank",
  "courseBank",
  "academicSessions",
  "academicSemesters",
  "officeBank",
  "staffBank",
  "studentAccounts",
  "studentProfiles",
  "applicantBank",
  "documentBank",
  "questionBank",
  "libraryBank",
  "cbtResults",
  "practiceResults",
  "officeMemos",
  "feeBank",
  "schoolBankAccounts",
  "clearanceBank",
  "premiumBank",
  "asoo_premium_gate_enabled",
  "scheduledExamBank",
  "easyCbtBank"
];

function compactSyncPayload(key, rawValue) {
  if (typeof rawValue !== "string") return rawValue;
  if (rawValue.length <= 850000) return rawValue;
  
  try {
    let arr = JSON.parse(rawValue);
    if (!Array.isArray(arr)) return rawValue;
    
    if (key === "applicantBank") {
      for (let i = 0; i < arr.length; i++) {
        if (arr[i] && Array.isArray(arr[i].documents)) {
          arr[i].documents.forEach(function(d) { if (d) d.dataUrl = ""; });
        }
        if (JSON.stringify(arr).length <= 850000) break;
      }
      return JSON.stringify(arr);
    }
    
    if (key === "studentAccounts") {
      for (let i = 0; i < arr.length; i++) {
        if (arr[i]) {
          delete arr[i].documents;
          if (JSON.stringify(arr).length > 850000) {
            arr[i].photo = "";
            arr[i].passport = "";
          }
        }
        if (JSON.stringify(arr).length <= 850000) break;
      }
      return JSON.stringify(arr);
    }
  } catch (e) {}
  
  return rawValue;
}

(function() {
  if (!asooDb) return;
  const origSetItem = localStorage.setItem.bind(localStorage);
  const recentWrites = {};
  
  localStorage.setItem = function(key, value) {
    let safeValue = SYNC_KEYS.includes(key) ? compactSyncPayload(key, value) : value;
    origSetItem(key, safeValue);
    
    if (SYNC_KEYS.includes(key)) {
      recentWrites[key] = Date.now();
      asooDb.collection("asoo_platform_data").doc(key).set({
        data: safeValue,
        updatedAt: new Date().toISOString()
      }).catch(function(err) {
        console.warn("Firebase sync warning (" + key + "):", err.message);
      });
    }
  };
  
  SYNC_KEYS.forEach(function(key) {
    asooDb.collection("asoo_platform_data").doc(key).onSnapshot(function(doc) {
      if (doc.exists && doc.data().data) {
        // Ignore stale snapshot echo within 4 seconds of a local write
        if (recentWrites[key] && (Date.now() - recentWrites[key] < 4000)) return;
        const cloudVal = doc.data().data;
        if (localStorage.getItem(key) !== cloudVal) {
          origSetItem(key, cloudVal);
        }
      } else if (localStorage.getItem(key)) {
        let initialVal = compactSyncPayload(key, localStorage.getItem(key));
        asooDb.collection("asoo_platform_data").doc(key).set({
          data: initialVal,
          updatedAt: new Date().toISOString()
        }).catch(function() {});
      }
    });
  });
})();
