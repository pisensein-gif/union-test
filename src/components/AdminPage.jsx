import { useEffect, useMemo, useState } from 'react'
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { formatFirebaseAuthError } from '../firebase/authErrors'
import {
  ADMINS_COLLECTION,
  auth,
  db,
  googleProvider,
  SUBMISSIONS_COLLECTION,
} from '../firebase/config'
import {
  ArrowRightIcon,
  CloseIcon,
  GoogleIcon,
  LogOutIcon,
  SearchIcon,
  ShieldIcon,
} from './Icons'
import './AdminPage.css'

const STATUS_LABELS = {
  pending: 'Pending',
  reviewing: 'In Review',
  resolved: 'Resolved',
}

function formatTimestamp(ts) {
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

export function AdminPage({ user, authReady }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)
  const [loginError, setLoginError] = useState('')

  const [adminChecked, setAdminChecked] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  const [submissions, setSubmissions] = useState([])
  const [loadingList, setLoadingList] = useState(false)
  const [listError, setListError] = useState('')

  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [selectedId, setSelectedId] = useState('')
  const [updatingId, setUpdatingId] = useState('')
  const [noteDrafts, setNoteDrafts] = useState({})
  const [saveFeedback, setSaveFeedback] = useState('')

  useEffect(() => {
    let active = true
    if (!user) {
      setIsAdmin(false)
      setAdminChecked(true)
      return undefined
    }

    const normalized = (user.email || '').trim().toLowerCase()
    if (!normalized) {
      setIsAdmin(false)
      setAdminChecked(true)
      return undefined
    }

    setAdminChecked(false)
    getDoc(doc(db, ADMINS_COLLECTION, normalized))
      .then((snap) => {
        if (!active) return
        const data = snap.data()
        setIsAdmin(snap.exists() && data?.active !== false)
        setAdminChecked(true)
      })
      .catch(() => {
        if (!active) return
        setIsAdmin(false)
        setAdminChecked(true)
      })

    return () => {
      active = false
    }
  }, [user])

  useEffect(() => {
    if (!user || !isAdmin) {
      setSubmissions([])
      return undefined
    }

    setLoadingList(true)
    setListError('')
    const q = query(
      collection(db, SUBMISSIONS_COLLECTION),
      orderBy('createdAt', 'desc'),
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        setSubmissions(items)
        setLoadingList(false)
      },
      (err) => {
        setListError(
          err?.code === 'permission-denied'
            ? 'Firestore permission denied for reading submissions. Deploy the firestore.rules file in Firebase Console.'
            : err?.message || 'Failed to load submissions.',
        )
        setLoadingList(false)
      },
    )

    return () => unsubscribe()
  }, [user, isAdmin])

  const selectedItem = useMemo(
    () => submissions.find((item) => item.id === selectedId) || null,
    [submissions, selectedId],
  )

  useEffect(() => {
    if (!selectedId) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedId('')
        setSaveFeedback('')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [selectedId])

  const stats = useMemo(() => {
    const total = submissions.length
    const complaints = submissions.filter((s) => s.type === 'complaint').length
    const suggestions = submissions.filter((s) => s.type === 'suggestion').length
    const pending = submissions.filter((s) => s.status === 'pending').length
    const resolved = submissions.filter((s) => s.status === 'resolved').length
    return { total, complaints, suggestions, pending, resolved }
  }, [submissions])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return submissions.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (!q) return true
      const haystack = [
        item.name,
        item.department,
        item.ktuId,
        item.userEmail,
        item.category,
        item.subject,
        item.message,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [submissions, typeFilter, statusFilter, searchQuery])

  const handleAdminLogin = async (e) => {
    e.preventDefault()
    setLoginError('')
    setLoginBusy(true)
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch (err) {
      setLoginError(formatFirebaseAuthError(err))
    } finally {
      setLoginBusy(false)
    }
  }

  const handleGoogleLogin = async () => {
    setLoginError('')
    setLoginBusy(true)
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      setLoginError(formatFirebaseAuthError(err))
    } finally {
      setLoginBusy(false)
    }
  }

  const openDetailModal = (item) => {
    setSaveFeedback('')
    setSelectedId(item.id)
  }

  const closeDetailModal = () => {
    setSelectedId('')
    setSaveFeedback('')
  }

  const handleStatusChange = async (item, nextStatus) => {
    setUpdatingId(item.id)
    setSaveFeedback('')
    try {
      const remark = (noteDrafts[item.id] ?? item.adminNote ?? '').trim()
      await updateDoc(doc(db, SUBMISSIONS_COLLECTION, item.id), {
        status: nextStatus,
        adminNote: remark,
        updatedAt: serverTimestamp(),
        updatedBy: user?.email || '',
      })
      setSaveFeedback(`Status updated to "${STATUS_LABELS[nextStatus]}".`)
    } catch (err) {
      setListError(err?.message || 'Unable to update status.')
    } finally {
      setUpdatingId('')
    }
  }

  const handleSaveNote = async (item) => {
    setUpdatingId(item.id)
    setSaveFeedback('')
    try {
      await updateDoc(doc(db, SUBMISSIONS_COLLECTION, item.id), {
        adminNote: (noteDrafts[item.id] ?? item.adminNote ?? '').trim(),
        updatedAt: serverTimestamp(),
        updatedBy: user?.email || '',
      })
      setSaveFeedback('Remark saved and visible to the student.')
    } catch (err) {
      setListError(err?.message || 'Unable to save response remark.')
    } finally {
      setUpdatingId('')
    }
  }

  if (!authReady || (user && !adminChecked)) {
    return (
      <section className="section">
        <div className="container">
          <div className="admin-card admin-center-card">
            <p className="admin-muted">Checking authentication status...</p>
          </div>
        </div>
      </section>
    )
  }

  if (!user) {
    return (
      <section className="section">
        <div className="container">
          <div className="admin-card admin-login-card">
            <div className="admin-login-head">
              <span className="admin-shield-badge" aria-hidden="true">
                <ShieldIcon size={20} />
              </span>
              <h2>Admin Sign In</h2>
              <p>
                Sign in with an authorized College Union administrator account to
                view and manage student complaints and suggestions.
              </p>
            </div>

            <button
              type="button"
              className="sugg-google-btn"
              onClick={handleGoogleLogin}
              disabled={loginBusy}
            >
              <GoogleIcon size={18} />
              <span>Sign in with Google</span>
            </button>

            <div className="sugg-or-divider">
              <span>or with admin email</span>
            </div>

            <form className="sugg-form" onSubmit={handleAdminLogin}>
              <label className="sugg-field">
                <span>Admin Email</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="studentsunion@cet.ac.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              <label className="sugg-field">
                <span>Password</span>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>

              {loginError && (
                <p className="sugg-alert is-error" role="alert">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                className="btn btn-primary sugg-submit-btn"
                disabled={loginBusy}
              >
                {loginBusy ? 'Signing In...' : 'Sign In to Admin Portal'}
              </button>
            </form>
          </div>
        </div>
      </section>
    )
  }

  if (!isAdmin) {
    return (
      <section className="section">
        <div className="container">
          <div className="admin-card admin-center-card">
            <span className="admin-shield-badge" aria-hidden="true">
              <ShieldIcon size={20} />
            </span>
            <h2>Access Restricted</h2>
            <p className="admin-muted">
              Signed in as <strong>{user.email}</strong>, which is not authorized to
              access the Union Admin Portal.
            </p>
            <button
              type="button"
              className="btn btn-outline-maroon"
              onClick={() => signOut(auth)}
            >
              <LogOutIcon size={16} />
              <span>Sign Out &amp; Switch Account</span>
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <div className="container">
        <div className="admin-topbar">
          <div>
            <span className="admin-topbar-label">Signed in as Administrator</span>
            <strong className="admin-topbar-email">{user.email}</strong>
          </div>
          <button
            type="button"
            className="btn btn-outline-maroon"
            onClick={() => signOut(auth)}
          >
            <LogOutIcon size={16} />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <span>Total Entries</span>
            <strong>{stats.total}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Complaints</span>
            <strong>{stats.complaints}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Suggestions</span>
            <strong>{stats.suggestions}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Pending</span>
            <strong>{stats.pending}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Resolved</span>
            <strong>{stats.resolved}</strong>
          </div>
        </div>

        <div className="admin-toolbar">
          <div className="admin-filter-group" role="group" aria-label="Filter by type">
            {[
              { id: 'all', label: 'All' },
              { id: 'complaint', label: 'Complaints' },
              { id: 'suggestion', label: 'Suggestions' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`admin-pill-btn ${typeFilter === opt.id ? 'is-active' : ''}`}
                onClick={() => setTypeFilter(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="admin-filter-group" role="group" aria-label="Filter by status">
            {[
              { id: 'all', label: 'All Status' },
              { id: 'pending', label: 'Pending' },
              { id: 'reviewing', label: 'In Review' },
              { id: 'resolved', label: 'Resolved' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`admin-pill-btn ${statusFilter === opt.id ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="admin-search-wrap">
            <SearchIcon size={16} />
            <input
              type="search"
              placeholder="Search name, KTU ID, dept, subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {listError && (
          <p className="sugg-alert is-error admin-list-alert" role="alert">
            {listError}
          </p>
        )}

        {loadingList ? (
          <div className="admin-card admin-center-card">
            <p className="admin-muted">Loading submissions...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-card admin-center-card">
            <p className="admin-muted">
              {submissions.length === 0
                ? 'No complaints or suggestions have been submitted yet.'
                : 'No submissions match your current filters.'}
            </p>
          </div>
        ) : (
          <div className="admin-submissions-grid">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                className="admin-summary-card"
                onClick={() => openDetailModal(item)}
              >
                <div className="admin-sub-badges">
                  <span
                    className={`admin-type-badge ${
                      item.type === 'complaint' ? 'is-complaint' : 'is-suggestion'
                    }`}
                  >
                    {item.type === 'complaint' ? 'Complaint' : 'Suggestion'}
                  </span>
                  <span className="admin-category-badge">{item.category}</span>
                  <span className={`admin-status-badge status-${item.status}`}>
                    {STATUS_LABELS[item.status] || item.status}
                  </span>
                </div>

                <time className="admin-sub-time">
                  {formatTimestamp(item.createdAt)}
                </time>

                <h3 className="admin-summary-subject">{item.subject}</h3>

                <span className="admin-summary-open">
                  <span>Open details &amp; actions</span>
                  <ArrowRightIcon size={14} />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedItem && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDetailModal()
          }}
        >
          <div
            className="admin-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-detail-title"
          >
            <header className="admin-modal-header">
              <div className="admin-modal-badges">
                <span
                  className={`admin-type-badge ${
                    selectedItem.type === 'complaint'
                      ? 'is-complaint'
                      : 'is-suggestion'
                  }`}
                >
                  {selectedItem.type === 'complaint' ? 'Complaint' : 'Suggestion'}
                </span>
                <span className="admin-category-badge">
                  {selectedItem.category}
                </span>
                <span
                  className={`admin-status-badge status-${selectedItem.status}`}
                >
                  {STATUS_LABELS[selectedItem.status] || selectedItem.status}
                </span>
              </div>

              <button
                type="button"
                className="sugg-close-btn"
                aria-label="Close submission details"
                onClick={closeDetailModal}
              >
                <CloseIcon size={18} />
              </button>
            </header>

            <div className="admin-modal-body">
              <div className="admin-modal-meta-top">
                <time className="admin-sub-time">
                  Submitted {formatTimestamp(selectedItem.createdAt)}
                </time>
                <span className="admin-modal-ref">
                  Ref: <code>{selectedItem.id}</code>
                </span>
              </div>

              <h3 id="admin-detail-title" className="admin-modal-subject">
                {selectedItem.subject}
              </h3>

              <div className="admin-modal-message-box">
                <p className="admin-sub-message">{selectedItem.message}</p>
              </div>

              <div className="admin-modal-student-grid">
                <div>
                  <span>Student Name</span>
                  <strong>{selectedItem.name}</strong>
                </div>
                <div>
                  <span>Department &amp; Class</span>
                  <strong>{selectedItem.department}</strong>
                </div>
                <div>
                  <span>KTU ID</span>
                  <strong>{selectedItem.ktuId}</strong>
                </div>
                <div>
                  <span>Email</span>
                  <strong>{selectedItem.userEmail || '—'}</strong>
                </div>
                {selectedItem.phone && (
                  <div>
                    <span>Phone</span>
                    <strong>{selectedItem.phone}</strong>
                  </div>
                )}
              </div>

              <div className="admin-modal-controls">
                <div className="admin-sub-actions">
                  <span className="admin-actions-label">Update Status:</span>
                  {['pending', 'reviewing', 'resolved'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={
                        updatingId === selectedItem.id ||
                        selectedItem.status === st
                      }
                      className={`admin-status-btn ${
                        selectedItem.status === st ? 'is-current' : ''
                      }`}
                      onClick={() => handleStatusChange(selectedItem, st)}
                    >
                      {STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>

                <label className="admin-modal-remark-field">
                  <span>Admin Remark (shown to student)</span>
                  <textarea
                    rows={3}
                    className="admin-note-textarea"
                    placeholder="Write an official response or remark for the student..."
                    value={
                      noteDrafts[selectedItem.id] ??
                      selectedItem.adminNote ??
                      ''
                    }
                    onChange={(e) =>
                      setNoteDrafts((prev) => ({
                        ...prev,
                        [selectedItem.id]: e.target.value,
                      }))
                    }
                  />
                </label>

                <div className="admin-modal-footer-actions">
                  {saveFeedback && (
                    <span className="admin-save-feedback">{saveFeedback}</span>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={updatingId === selectedItem.id}
                    onClick={() => handleSaveNote(selectedItem)}
                  >
                    {updatingId === selectedItem.id
                      ? 'Saving...'
                      : 'Save Remark'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
