import { initializeApp, getApp, type FirebaseApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDBOkaJF3YIuqgMRS124a8czWfzn01b6xk",
  authDomain: "bellwise-app.firebaseapp.com",
  databaseURL: "https://bellwise-app-default-rtdb.firebaseio.com",
  projectId: "bellwise-app",
  storageBucket: "bellwise-app.appspot.com",
  messagingSenderId: "397365624838",
  appId: "1:397365624838:web:12c140c870a0c6498b3c6a",
};


let app: FirebaseApp;
try {
  app = getApp('bellwise');
} catch (e) {
  app = initializeApp(firebaseConfig, 'bellwise');
}

const db = getDatabase(app);

export { db };
