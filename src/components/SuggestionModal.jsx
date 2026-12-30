import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import {
  addDoc,
  collection,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore'
import { formatFirebaseAuthError } from '../firebase/authErrors'
import {
  auth,
  db,
  googleProvider,
  SUBMISSIONS_COLLECTION,
} from '../firebase/config'
import {
  CheckCircleIcon,
  CloseIcon,
  GoogleIcon,
  LogOutIcon,
  MessageSquareIcon,
} from './Icons'
import './SuggestionModal.css'

const CATEGORIES = [
  'Campus Welfare',
  'Academics',
  'Hostel & Mess',
  'Infrastructure',
  'Clubs & Events',
  'Transportation',
  'Other',
]

const STATUS_LABELS = {
  pending: 'Pending',
  reviewing: 'In Review',
  resolved: 'Resolved',
}

const INITIAL_FORM = {
  type: 'suggestion',
  name: '',
  department: '',
  ktuId: '',
  phone: '',
  category: 'Campus Welfare',
  subject: '',
  message: '',
}

function getTimestampMs(ts) {
  if (!ts) return 0
  if (typeof ts.toMillis === 'function') return ts.toMillis()
  if (typeof ts.toDate === 'function') return ts.toDate().getTime()
  return new Date(ts).getTime() || 0
}

function formatSubmissionDate(ts) {
  if (!ts) return 'Just now'
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts)
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function SuggestionModal({ isOpen, onClose, user }) {
  const [authMode, setAuthMode] = useState('login')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authConfirmPassword, setAuthConfirmPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState('')

  const [activeTab, setActiveTab] = useState('new')
  const [form, setForm] = useState(INITIAL_FORM)
  const [submitBusy, setSubmitBusy] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submittedId, setSubmittedId] = useState('')

  const [historyItems, setHistoryItems] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')

  useEffect(() => {
    if (!isOpen) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    if (user?.displayName) {
      setForm((prev) => (prev.name ? prev : { ...prev, name: user.displayName }))
    }
  }, [user])

  useEffect(() => {
    if (!isOpen || !user?.uid) {
      setHistoryItems([])
      return undefined
    }

    setHistoryLoading(true)
    setHistoryError('')
    const q = query(
      collection(db, SUBMISSIONS_COLLECTION),
      where('uid', '==', user.uid),
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt))
        setHistoryItems(docs)
        setHistoryLoading(false)
      },
      (err) => {
        setHistoryError(
          err?.code === 'permission-denied'
            ? 'Unable to load previous submissions. Please update Firestore Rules in Firebase Console to allow users to read their own entries.'
            : err?.message || 'Unable to load previous submissions.',
        )
        setHistoryLoading(false)
      },
    )

    return () => unsubscribe()
  }, [isOpen, user?.uid])

  if (!isOpen) return null

  const resetAuthFields = (nextMode) => {
    setAuthMode(nextMode)
    setAuthError('')
    setAuthPassword('')
    setAuthConfirmPassword('')
  }

  const handleGoogleSignIn = async () => {
    setAuthError('')
    setAuthBusy(true)
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err))
    } finally {
      setAuthBusy(false)
    }
  }

  const handleEmailAuth = async (e) => {
    e.preventDefault()
    setAuthError('')

    if (authMode === 'signup') {
      if (!authName.trim()) {
        setAuthError('Please enter your full name.')
        return
      }
      if (authPassword.length < 6) {
        setAuthError('Password must be at least 6 characters.')
        return
      }
      if (authPassword !== authConfirmPassword) {
        setAuthError('Passwords do not match.')
        return
      }
    }

    setAuthBusy(true)
    try {
      if (authMode === 'signup') {
        const cred = await createUserWithEmailAndPassword(
          auth,
          authEmail.trim(),
          authPassword,
        )
        if (authName.trim()) {
          await updateProfile(cred.user, { displayName: authName.trim() })
        }
      } else {
        await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword)
      }
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err))
    } finally {
      setAuthBusy(false)
    }
  }

  const handleSignOut = async () => {
    setSubmitError('')
    setSubmittedId('')
    setActiveTab('new')
    await signOut(auth)
  }

  const handleFieldChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmitEntry = async (e) => {
    e.preventDefault()
    setSubmitError('')

    if (!form.name.trim() || !form.department.trim() || !form.ktuId.trim()) {
      setSubmitError('Please fill in your Name, Department/Class, and KTU ID.')
      return
    }
    if (!form.subject.trim() || !form.message.trim()) {
      setSubmitError('Please enter a subject and your suggestion or complaint details.')
      return
    }

    setSubmitBusy(true)
    try {
      const docRef = await addDoc(collection(db, SUBMISSIONS_COLLECTION), {
        type: form.type,
        name: form.name.trim(),
        department: form.department.trim(),
        ktuId: form.ktuId.trim().toUpperCase(),
        phone: form.phone.trim(),
        category: form.category,
        subject: form.subject.trim(),
        message: form.message.trim(),
        status: 'pending',
        uid: user.uid,
        userEmail: user.email || '',
        createdAt: serverTimestamp(),
      })
      setSubmittedId(docRef.id)
      setForm({
        ...INITIAL_FORM,
        name: user.displayName || form.name.trim(),
        department: form.department.trim(),
        ktuId: form.ktuId.trim().toUpperCase(),
        phone: form.phone.trim(),
      })
    } catch (err) {
      setSubmitError(
        err?.code === 'permission-denied'
          ? 'Firestore write permission denied. Please make sure the Firestore security rules allow authenticated submissions.'
          : err?.message || 'Unable to submit right now. Please try again.',
      )
    } finally {
      setSubmitBusy(false)
    }
  }

  const handleResetSubmission = () => {
    setSubmittedId('')
    setSubmitError('')
    setActiveTab('new')
  }

  return (
    <div
      className="sugg-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="sugg-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sugg-modal-title"
      >
        <header className="sugg-header">
          <div className="sugg-header-left">
            <span className="sugg-header-icon" aria-hidden="true">
              <MessageSquareIcon size={18} />
            </span>
            <div>
              <span className="sugg-eyebrow">Student Voice Desk</span>
              <h2 id="sugg-modal-title" className="sugg-title">
                Suggestions &amp; Complaints
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="sugg-close-btn"
            aria-label="Close suggestion and complaint window"
            onClick={onClose}
          >
            <CloseIcon size={18} />
          </button>
        </header>

        <div className="sugg-body">
          {!user ? (
            <div className="sugg-auth-box">
              <p className="sugg-auth-notice">
                Sign in is required before opening the suggestion or complaint form so
                your submission is verified with the Union Desk.
              </p>

              <div className="sugg-auth-tabs" role="tablist" aria-label="Authentication mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'login'}
                  className={`sugg-tab-btn ${authMode === 'login' ? 'is-active' : ''}`}
                  onClick={() => resetAuthFields('login')}
                >
                  Log In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'signup'}
                  className={`sugg-tab-btn ${authMode === 'signup' ? 'is-active' : ''}`}
                  onClick={() => resetAuthFields('signup')}
                >
                  Sign Up
                </button>
              </div>

              <button
                type="button"
                className="sugg-google-btn"
                onClick={handleGoogleSignIn}
                disabled={authBusy}
              >
                <GoogleIcon size={18} />
                <span>Continue with Google</span>
              </button>

              <div className="sugg-or-divider">
                <span>or use email &amp; password</span>
              </div>

              <form className="sugg-form" onSubmit={handleEmailAuth}>
                {authMode === 'signup' && (
                  <label className="sugg-field">
                    <span>Full Name</span>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                    />
                  </label>
                )}

                <label className="sugg-field">
                  <span>Email Address</span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@cet.ac.in or Gmail"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                  />
                </label>

                <label className="sugg-field">
                  <span>Password</span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete={
                      authMode === 'signup' ? 'new-password' : 'current-password'
                    }
                    placeholder="Minimum 6 characters"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                  />
                </label>

                {authMode === 'signup' && (
                  <label className="sugg-field">
                    <span>Confirm Password</span>
                    <input
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={authConfirmPassword}
                      onChange={(e) => setAuthConfirmPassword(e.target.value)}
                    />
                  </label>
                )}

                {authError && (
                  <p className="sugg-alert is-error" role="alert">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn-primary sugg-submit-btn"
                  disabled={authBusy}
                >
                  {authBusy
                    ? 'Please wait...'
                    : authMode === 'signup'
                      ? 'Create Account & Continue'
                      : 'Log In & Continue'}
                </button>
              </form>

              <div className="sugg-auth-switch">
                {authMode === 'login' ? (
                  <>
                    <span>New student here?</span>
                    <button
                      type="button"
                      className="sugg-switch-btn"
                      onClick={() => resetAuthFields('signup')}
                    >
                      Sign Up
                    </button>
                  </>
                ) : (
                  <>
                    <span>Already have an account?</span>
                    <button
                      type="button"
                      className="sugg-switch-btn"
                      onClick={() => resetAuthFields('login')}
                    >
                      Log In
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="sugg-form-wrap">
              <div className="sugg-user-bar">
                <div className="sugg-user-meta">
                  <span className="sugg-user-label">Signed in as</span>
                  <strong className="sugg-user-name">
                    {user.displayName || user.email}
                  </strong>
                  {user.displayName && user.email && (
                    <span className="sugg-user-email">{user.email}</span>
                  )}
                </div>

                <div className="sugg-user-actions">
                  <button
                    type="button"
                    className={`sugg-history-btn ${activeTab === 'history' ? 'is-active' : ''}`}
                    onClick={() => {
                      setSubmittedId('')
                      setActiveTab((prev) => (prev === 'history' ? 'new' : 'history'))
                    }}
                  >
                    {activeTab === 'history'
                      ? 'New Entry'
                      : `Previous (${historyItems.length})`}
                  </button>
                  <button
                    type="button"
                    className="sugg-signout-btn"
                    onClick={handleSignOut}
                  >
                    <LogOutIcon size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {activeTab === 'history' ? (
                <div className="sugg-history-panel">
                  <div className="sugg-history-head">
                    <div>
                      <h3>Previous Complaints &amp; Suggestions</h3>
                      <p>
                        Live status updates from the College Union Admin Desk.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="sugg-switch-btn"
                      onClick={handleResetSubmission}
                    >
                      + New Submission
                    </button>
                  </div>

                  {historyError && (
                    <p className="sugg-alert is-error" role="alert">
                      {historyError}
                    </p>
                  )}

                  {historyLoading ? (
                    <div className="sugg-history-empty">
                      Loading your previous submissions...
                    </div>
                  ) : historyItems.length === 0 ? (
                    <div className="sugg-history-empty">
                      <p>You have not submitted any complaints or suggestions yet.</p>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleResetSubmission}
                      >
                        Submit Your First Entry
                      </button>
                    </div>
                  ) : (
                    <div className="sugg-history-list">
                      {historyItems.map((item) => (
                        <article key={item.id} className="sugg-history-card">
                          <div className="sugg-history-card-top">
                            <div className="sugg-history-badges">
                              <span
                                className={`sugg-h-type ${
                                  item.type === 'complaint'
                                    ? 'is-complaint'
                                    : 'is-suggestion'
                                }`}
                              >
                                {item.type === 'complaint'
                                  ? 'Complaint'
                                  : 'Suggestion'}
                              </span>
                              <span className="sugg-h-category">
                                {item.category}
                              </span>
                            </div>
                            <span
                              className={`sugg-h-status status-${item.status || 'pending'}`}
                            >
                              {STATUS_LABELS[item.status] || 'Pending'}
                            </span>
                          </div>

                          <h4 className="sugg-history-subject">{item.subject}</h4>
                          <p className="sugg-history-msg">{item.message}</p>

                          {item.adminNote ? (
                            <div className="sugg-admin-reply">
                              <strong>Admin Remark:</strong> {item.adminNote}
                            </div>
                          ) : (
                            <div className="sugg-admin-reply is-empty">
                              <strong>Admin Remark:</strong> No remark added yet.
                            </div>
                          )}

                          <div className="sugg-history-foot">
                            <span>{formatSubmissionDate(item.createdAt)}</span>
                            <span>
                              Ref: <code>{item.id}</code>
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              ) : submittedId ? (
                <div className="sugg-success">
                  <div className="sugg-success-icon" aria-hidden="true">
                    <CheckCircleIcon size={28} />
                  </div>
                  <h3>Submission Received</h3>
                  <p>
                    Thank you. Your entry has been logged for review by the Aazadi CET
                    College Union 2026–27 Executive Council.
                  </p>
                  <div className="sugg-ref-pill">
                    Reference ID: <code>{submittedId}</code>
                  </div>
                  <div className="sugg-success-actions">
                    <button
                      type="button"
                      className="btn btn-outline-maroon"
                      onClick={() => {
                        setSubmittedId('')
                        setActiveTab('history')
                      }}
                    >
                      Track Status
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-maroon"
                      onClick={handleResetSubmission}
                    >
                      Submit Another
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={onClose}
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form className="sugg-form" onSubmit={handleSubmitEntry}>
                  <div className="sugg-field">
                    <span>Submission Type</span>
                    <div
                      className="sugg-type-toggle"
                      role="radiogroup"
                      aria-label="Submission type"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={form.type === 'suggestion'}
                        className={`sugg-type-btn ${form.type === 'suggestion' ? 'is-active' : ''}`}
                        onClick={() =>
                          setForm((prev) => ({ ...prev, type: 'suggestion' }))
                        }
                      >
                        Suggestion
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={form.type === 'complaint'}
                        className={`sugg-type-btn ${form.type === 'complaint' ? 'is-active' : ''}`}
                        onClick={() =>
                          setForm((prev) => ({ ...prev, type: 'complaint' }))
                        }
                      >
                        Complaint
                      </button>
                    </div>
                  </div>

                  <div className="sugg-grid-2">
                    <label className="sugg-field">
                      <span>Full Name *</span>
                      <input
                        type="text"
                        required
                        placeholder="Your name"
                        value={form.name}
                        onChange={handleFieldChange('name')}
                      />
                    </label>

                    <label className="sugg-field">
                      <span>Department &amp; Class *</span>
                      <input
                        type="text"
                        required
                        placeholder="e.g. S5 CSE / M1 AI"
                        value={form.department}
                        onChange={handleFieldChange('department')}
                      />
                    </label>
                  </div>

                  <div className="sugg-grid-2">
                    <label className="sugg-field">
                      <span>KTU ID / Roll No. *</span>
                      <input
                        type="text"
                        required
                        placeholder="e.g. TVE24CS022"
                        value={form.ktuId}
                        onChange={handleFieldChange('ktuId')}
                      />
                    </label>

                    <label className="sugg-field">
                      <span>Phone (Optional)</span>
                      <input
                        type="tel"
                        placeholder="e.g. +91 9876543210"
                        value={form.phone}
                        onChange={handleFieldChange('phone')}
                      />
                    </label>
                  </div>

                  <div className="sugg-grid-2">
                    <label className="sugg-field">
                      <span>Category</span>
                      <select
                        value={form.category}
                        onChange={handleFieldChange('category')}
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="sugg-field">
                      <span>Subject *</span>
                      <input
                        type="text"
                        required
                        placeholder="Brief title"
                        value={form.subject}
                        onChange={handleFieldChange('subject')}
                      />
                    </label>
                  </div>

                  <label className="sugg-field">
                    <span>
                      {form.type === 'complaint'
                        ? 'Complaint Details *'
                        : 'Suggestion Details *'}
                    </span>
                    <textarea
                      required
                      rows={4}
                      placeholder={
                        form.type === 'complaint'
                          ? 'Describe the issue clearly, including location or context...'
                          : 'Share your idea or suggestion for campus improvement...'
                      }
                      value={form.message}
                      onChange={handleFieldChange('message')}
                    />
                  </label>

                  {submitError && (
                    <p className="sugg-alert is-error" role="alert">
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary sugg-submit-btn"
                    disabled={submitBusy}
                  >
                    {submitBusy
                      ? 'Submitting...'
                      : form.type === 'complaint'
                        ? 'Submit Complaint'
                        : 'Submit Suggestion'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
