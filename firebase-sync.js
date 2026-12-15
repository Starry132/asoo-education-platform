/* =========================================
   ASOO EDUCATION PLATFORM
   FIREBASE CLOUD SYNC BRIDGE
========================================= */

const firebaseConfig = {
  apiKey: "AIzaSyAyoT3cNoqQESeMUzQotgk5xcghjPA46m8",
  authDomain: "https://firebaseapp.com",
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
  "levelBank",
  "courseBank",
  "academicSessions",
  "academicSemesters",
  "officeBank",
  "staffBank",
  "studentAccounts",
  "applicantBank",
  "documentBank",
  "questionBank",
  "libraryBank",
  "cbtResults",
  "officeMemos",
  "feeBank",
  "clearanceBank",
  "premiumBank"
];

(function() {
  if (!asooDb) {
    console.error("Firebase failed to load! Check your script links.");
    return;
  }

  console.log("SUCCESS: Firebase Firestore is connected!");
  const origSetItem = localStorage.setItem.bind(localStorage);

  localStorage.setItem = function(key, value) {
    origSetItem(key, value);
    if (SYNC_KEYS.includes(key)) {
      asooDb.collection("asoo_platform_data").doc(key).set({
        data: value,
        updatedAt: new Date().toISOString()
      }).then(function() {
        console.log("Synced to cloud:", key);
      }).catch(function(err) {
        console.warn("Firebase sync warning (" + key + "):", err.message);
      });
    }
  };

  SYNC_KEYS.forEach(function(key) {
    asooDb.collection("asoo_platform_data").doc(key).onSnapshot(function(doc) {
      if (doc.exists && doc.data().data) {
        const cloudVal = doc.data().data;
        if (localStorage.getItem(key) !== cloudVal) {
          origSetItem(key, cloudVal);
        }
      } else if (localStorage.getItem(key)) {
        asooDb.collection("asoo_platform_data").doc(key).set({
          data: localStorage.getItem(key),
          updatedAt: new Date().toISOString()
        }).catch(function(err) {
          console.warn("Initial upload warning (" + key + "):", err.message);
        });
      }
    });
  });
})();
