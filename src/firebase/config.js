import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyDcrBFK7vYP0TXv14xquecHVjq4BPlNsTs',
  authDomain: 'studentsunioncet.firebaseapp.com',
  projectId: 'studentsunioncet',
  storageBucket: 'studentsunioncet.firebasestorage.app',
  messagingSenderId: '494041252133',
  appId: '1:494041252133:web:27407444c167a3ff925acc',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })
export const db = getFirestore(app)

export const SUBMISSIONS_COLLECTION = 'union_submissions'
export const ADMINS_COLLECTION = 'admins'
