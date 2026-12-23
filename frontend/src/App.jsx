import { useEffect, useRef, useState } from 'react'
import {
  PhoneIncoming,
  PhoneCall,
  PhoneOff,
  UserPlus,
  Search,
  Users,
  Clock,
  MapPin,
  UserCheck,
  Sparkles,
  X,
  CheckCircle2,
  MessageSquarePlus,
  Zap,
} from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api'
const RING_SECONDS = 20

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function makeRandomUnknownPhone() {
  const prefix = ['91', '92', '93', '95', '99'][Math.floor(Math.random() * 5)]
  let rest = ''
  for (let i = 0; i < 8; i++) rest += Math.floor(Math.random() * 10)
  return prefix + rest
}

export default function App() {
  const [activeTab, setActiveTab] = useState('lookup')

  const [phoneInput, setPhoneInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const [showPopup, setShowPopup] = useState(false)
  const [ringTimer, setRingTimer] = useState(RING_SECONDS)
  const timerRef = useRef(null)

  const [allLeads, setAllLeads] = useState([])
  const [leadsLoading, setLeadsLoading] = useState(false)
  const [leadSearch, setLeadSearch] = useState('')

  const [noteAgent, setNoteAgent] = useState('Priya')
  const [noteText, setNoteText] = useState('')
  const [noteSaving, setNoteSaving] = useState(false)

  const [newName, setNewName] = useState('')
  const [newLocation, setNewLocation] = useState('')
  const [newFatherName, setNewFatherName] = useState('')
  const [newMotherName, setNewMotherName] = useState('')
  const [newPipeline, setNewPipeline] = useState('ads')
  const [newAgent, setNewAgent] = useState('Priya')
  const [leadSaving, setLeadSaving] = useState(false)

  const [toast, setToast] = useState('')

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  function stopRingTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  function startRingTimer() {
    stopRingTimer()
    setRingTimer(RING_SECONDS)
    timerRef.current = setInterval(() => {
      setRingTimer((prev) => {
        if (prev <= 1) {
          stopRingTimer()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  function closePopup() {
    stopRingTimer()
    setShowPopup(false)
  }

  useEffect(() => {
    return () => stopRingTimer()
  }, [])

  async function lookupNumber(rawPhone) {
    const cleaned = (rawPhone ?? phoneInput).trim()
    if (!cleaned) {
      setError('Please enter a phone number.')
      return
    }
    setPhoneInput(cleaned)
    setError('')
    setLoading(true)
    try {
      const res = await fetch(
        `${API_BASE}/lookup/?phone=${encodeURIComponent(cleaned)}`
      )
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Lookup failed.')
        return
      }
      setResult(data)
      setShowPopup(true)
      startRingTimer()
    } catch {
      setError('Could not reach the server. Wait a few seconds and try again.')
    } finally {
      setLoading(false)
    }
  }

  async function fetchAllLeads(query = '') {
    setLeadsLoading(true)
    try {
      const url = query.trim()
        ? `${API_BASE}/leads/all/?q=${encodeURIComponent(query.trim())}`
        : `${API_BASE}/leads/all/`
      const res = await fetch(url)
      const data = await res.json()
      setAllLeads(Array.isArray(data) ? data : data.results || [])
    } catch {
      setError('Failed to load leads.')
    } finally {
      setLeadsLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'leads') {
      fetchAllLeads(leadSearch)
    }
  }, [activeTab])

  async function handleSaveNote(e) {
    e.preventDefault()
    if (!noteText.trim() || !result?.lead?.id) return
    setNoteSaving(true)
    try {
      const res = await fetch(`${API_BASE}/interactions/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead: result.lead.id,
          agent_name: noteAgent.trim() || 'Agent',
          summary: noteText.trim(),
        }),
      })
      if (!res.ok) {
        showToast('Could not save note.')
        return
      }
      const saved = await res.json()
      setResult((prev) => ({
        ...prev,
        recent_interactions: [saved, ...(prev.recent_interactions || [])].slice(0, 5),
      }))
      setNoteText('')
      showToast('Call note saved!')
    } catch {
      showToast('Network error while saving note.')
    } finally {
      setNoteSaving(false)
    }
  }

  async function handleSaveNewLead(e) {
    e.preventDefault()
    if (!newName.trim() || !result?.phone_raw) return
    setLeadSaving(true)
    try {
      const res = await fetch(`${API_BASE}/leads/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          phone_raw: result.phone_raw,
          location: newLocation.trim(),
          father_name: newFatherName.trim(),
          mother_name: newMotherName.trim(),
          pipeline_source: newPipeline,
          assigned_agent: newAgent.trim() || 'Priya',
        }),
      })
      if (!res.ok) {
        showToast('Could not save new lead.')
        return
      }
      setNewName('')
      setNewLocation('')
      setNewFatherName('')
      setNewMotherName('')
      showToast('New lead saved!')
      await lookupNumber(result.phone_raw)
    } catch {
      showToast('Network error while saving lead.')
    } finally {
      setLeadSaving(false)
    }
  }

  const timerPct = Math.round((ringTimer / RING_SECONDS) * 100)
  const timerUrgent = ringTimer <= 5

  return (
    <div className="min-vh-100 py-4" style={{ backgroundColor: '#f1f5f9' }}>
      <div className="container" style={{ maxWidth: '720px' }}>
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-3 bg-primary text-white shadow-sm"
              style={{ width: 44, height: 44 }}
            >
              <PhoneIncoming size={22} />
            </div>
            <div>
              <h5 className="fw-bold mb-0 text-dark">Sales Caller ID</h5>
              <small className="text-muted">
                Instant 10–20s Incoming Call Popup
              </small>
            </div>
          </div>

          {result?.lookup_ms !== undefined && (
            <span className="badge bg-white text-dark border px-3 py-2 shadow-sm d-flex align-items-center gap-1">
              <Zap size={13} className="text-success" />
              {result.lookup_ms} ms lookup
            </span>
          )}
        </div>

        {/* Toast */}
        {toast && (
          <div className="alert alert-success py-2 px-3 d-flex align-items-center gap-2 shadow-sm">
            <CheckCircle2 size={16} />
            <span>{toast}</span>
          </div>
        )}

        {/* Tabs */}
        <ul className="nav nav-pills nav-fill bg-white p-1 rounded-3 shadow-sm mb-3">
          <li className="nav-item">
            <button
              className={`nav-link d-flex align-items-center justify-content-center gap-2 fw-semibold ${
                activeTab === 'lookup' ? 'active' : 'text-secondary'
              }`}
              onClick={() => setActiveTab('lookup')}
            >
              <PhoneCall size={16} />
              Call Lookup
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link d-flex align-items-center justify-content-center gap-2 fw-semibold ${
                activeTab === 'leads' ? 'active' : 'text-secondary'
              }`}
              onClick={() => setActiveTab('leads')}
            >
              <Users size={16} />
              All Leads
            </button>
          </li>
        </ul>

        {/* Call Lookup Tab */}
        {activeTab === 'lookup' && (
          <div className="card border-0 shadow-sm rounded-3 mb-3">
            <div className="card-body p-3 p-md-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  lookupNumber(phoneInput)
                }}
                className="d-flex gap-2"
              >
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Enter caller phone number..."
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn-primary btn-lg px-4 fw-semibold text-nowrap"
                  disabled={loading}
                >
                  {loading ? 'Checking...' : 'Simulate Call'}
                </button>
              </form>

              <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
                <small className="text-muted me-1">Quick test:</small>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => lookupNumber('9847011223')}
                >
                  Rahul (With History)
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => lookupNumber('9447144556')}
                >
                  Sneha (Minimal)
                </button>
                <button
                  type="button"
                  className="btn btn-outline-success btn-sm"
                  onClick={() => lookupNumber(makeRandomUnknownPhone())}
                >
                  Unknown / New
                </button>
              </div>

              {error && (
                <div className="alert alert-danger mt-3 mb-0 py-2 small">
                  {error}
                </div>
              )}

              {/* Re-open popup shortcut if user closed it */}
              {result && !showPopup && (
                <div className="mt-3 pt-3 border-top d-flex align-items-center justify-content-between">
                  <small className="text-muted">
                    Last call checked:{' '}
                    <strong className="text-dark">
                      {result.status === 'existing'
                        ? result.lead?.name
                        : result.phone_raw}
                    </strong>
                  </small>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => {
                      setShowPopup(true)
                      startRingTimer()
                    }}
                  >
                    Show Popup Again
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* All Leads Tab */}
        {activeTab === 'leads' && (
          <div className="card border-0 shadow-sm rounded-3">
            <div className="card-body p-3 p-md-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  fetchAllLeads(leadSearch)
                }}
                className="input-group mb-3"
              >
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by name or phone..."
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                />
                <button className="btn btn-outline-primary" type="submit">
                  <Search size={16} />
                </button>
              </form>

              {leadsLoading ? (
                <p className="text-muted small mb-0">Loading leads...</p>
              ) : allLeads.length === 0 ? (
                <p className="text-muted small mb-0">No leads found.</p>
              ) : (
                <div className="list-group list-group-flush">
                  {allLeads.map((lead) => (
                    <button
                      key={lead.id}
                      type="button"
                      className="list-group-item list-group-item-action d-flex align-items-center justify-content-between px-2 py-3"
                      onClick={() => {
                        setActiveTab('lookup')
                        lookupNumber(lead.phone_normalized || lead.phone_raw)
                      }}
                    >
                      <div>
                        <div className="fw-semibold text-dark">{lead.name}</div>
                        <small className="text-muted">
                          {lead.phone_raw}
                          {lead.location ? ` · ${lead.location}` : ''}
                        </small>
                      </div>
                      <span className="badge bg-primary-subtle text-primary">
                        {lead.pipeline_source_display || lead.pipeline_source}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* INCOMING CALL POPUP OVERLAY (10-20s Ringing Window) */}
      {showPopup && result && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.7)',
            zIndex: 1050,
            overflowY: 'auto',
          }}
          onClick={closePopup}
        >
          <div
            className="card border-0 shadow-lg rounded-4 w-100 overflow-hidden"
            style={{ maxWidth: '520px', maxHeight: '92vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ringing Banner + Countdown Bar */}
            <div
              className={`px-4 py-3 text-white ${
                result.status === 'new'
                  ? 'bg-success'
                  : timerUrgent
                  ? 'bg-danger'
                  : 'bg-primary'
              }`}
            >
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2">
                  {result.status === 'new' ? (
                    <UserPlus size={18} />
                  ) : (
                    <PhoneIncoming size={18} />
                  )}
                  <span className="fw-semibold small text-uppercase">
                    {result.status === 'new'
                      ? 'Incoming Call · NEW CALLER'
                      : 'Incoming Call · Existing Lead'}
                  </span>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-white text-dark fw-semibold px-2 py-1 d-flex align-items-center gap-1">
                    <Clock size={12} />
                    {ringTimer > 0 ? `Ringing ${ringTimer}s` : 'Missed / Ended'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-light rounded-circle p-1 d-flex align-items-center justify-content-center"
                    onClick={closePopup}
                    aria-label="Close popup"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* 20s Progress Bar */}
              <div
                className="progress mt-2"
                style={{ height: '5px', backgroundColor: 'rgba(255,255,255,0.3)' }}
              >
                <div
                  className="progress-bar bg-white"
                  style={{ width: `${timerPct}%`, transition: 'width 1s linear' }}
                />
              </div>
            </div>

            {/* Popup Body */}
            <div className="card-body p-4">
              {result.status === 'existing' ? (
                <>
                  {/* Caller Header */}
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                    <div className="d-flex align-items-center gap-2">
                      <span className="badge bg-primary px-2 py-1">
                        {result.lead.pipeline_source_display ||
                          result.lead.pipeline_source}
                      </span>
                      <span className="text-muted small">
                        {result.lead.phone_raw}
                      </span>
                    </div>
                    {result.lookup_ms !== undefined && (
                      <span className="badge bg-light text-dark border small">
                        <Zap size={11} className="text-success me-1" />
                        {result.lookup_ms} ms
                      </span>
                    )}
                  </div>

                  <h4 className="fw-bold text-dark mb-1">{result.lead.name}</h4>
                  <div className="d-flex flex-wrap gap-3 text-muted small mb-3">
                    {result.lead.location && (
                      <span className="d-flex align-items-center gap-1">
                        <MapPin size={14} /> {result.lead.location}
                      </span>
                    )}
                    {result.lead.assigned_agent && (
                      <span className="d-flex align-items-center gap-1">
                        <UserCheck size={14} /> Handled by:{' '}
                        <strong className="text-dark">
                          {result.lead.assigned_agent}
                        </strong>
                      </span>
                    )}
                  </div>

                  {/* Quick Opener */}
                  <div className="p-3 rounded-3 bg-primary-subtle text-primary-emphasis small mb-3 d-flex align-items-start gap-2">
                    <Sparkles size={16} className="flex-shrink-0 mt-1" />
                    <div>
                      <strong>Quick Opener:</strong> Greet as{' '}
                      {result.lead.name}
                      {result.lead.location ? ` from ${result.lead.location}` : ''}
                      {' — '}came via{' '}
                      {result.lead.pipeline_source_display ||
                        result.lead.pipeline_source}
                      {result.lead.assigned_agent
                        ? `, previously handled by ${result.lead.assigned_agent}.`
                        : '.'}
                    </div>
                  </div>

                  {/* Parents Info */}
                  {(result.lead.father_name || result.lead.mother_name) && (
                    <div className="row g-2 mb-3">
                      {result.lead.father_name && (
                        <div className="col-6">
                          <div className="border rounded-2 px-3 py-2 small bg-light">
                            <span className="text-muted">Father: </span>
                            <strong className="text-dark">
                              {result.lead.father_name}
                            </strong>
                          </div>
                        </div>
                      )}
                      {result.lead.mother_name && (
                        <div className="col-6">
                          <div className="border rounded-2 px-3 py-2 small bg-light">
                            <span className="text-muted">Mother: </span>
                            <strong className="text-dark">
                              {result.lead.mother_name}
                            </strong>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Recent Call History */}
                  <div className="mb-3">
                    <h6 className="fw-semibold small text-dark d-flex align-items-center gap-1 mb-2">
                      <Clock size={14} /> Recent Call History
                    </h6>
                    {!result.recent_interactions ||
                    result.recent_interactions.length === 0 ? (
                      <p className="text-muted small mb-0">
                        No past call notes yet.
                      </p>
                    ) : (
                      <div className="list-group">
                        {result.recent_interactions.map((note) => (
                          <div
                            key={note.id}
                            className="list-group-item px-3 py-2 small"
                          >
                            <div className="d-flex justify-content-between mb-1">
                              <strong className="text-dark">
                                {note.agent_name}
                              </strong>
                              <span className="text-muted">
                                {formatDate(note.created_at)}
                              </span>
                            </div>
                            <div className="text-secondary">{note.summary}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add Post-Call Note */}
                  <form onSubmit={handleSaveNote} className="border-top pt-3">
                    <div className="fw-semibold small text-dark d-flex align-items-center gap-1 mb-2">
                      <MessageSquarePlus size={14} /> Add Post-Call Note
                    </div>
                    <div className="row g-2 mb-2">
                      <div className="col-4">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Agent"
                          value={noteAgent}
                          onChange={(e) => setNoteAgent(e.target.value)}
                        />
                      </div>
                      <div className="col-8">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="What did you discuss?"
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm px-3"
                        disabled={noteSaving}
                      >
                        {noteSaving ? 'Saving...' : 'Save Call Note'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm ms-auto d-flex align-items-center gap-1"
                        onClick={closePopup}
                      >
                        <PhoneOff size={14} /> Dismiss
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <>
                  {/* NEW CALLER VIEW */}
                  <div className="text-center mb-3">
                    <span className="badge bg-success-subtle text-success fs-6 px-3 py-2 mb-2">
                      NEW CALLER
                    </span>
                    <h5 className="fw-bold mb-1">{result.phone_raw}</h5>
                    <p className="text-muted small mb-0">
                      Not in database yet — save details after the call.
                    </p>
                  </div>

                  <form onSubmit={handleSaveNewLead}>
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label small mb-1">Name *</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small mb-1">Location</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={newLocation}
                          onChange={(e) => setNewLocation(e.target.value)}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small mb-1">
                          Father&apos;s Name
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={newFatherName}
                          onChange={(e) => setNewFatherName(e.target.value)}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small mb-1">
                          Mother&apos;s Name
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={newMotherName}
                          onChange={(e) => setNewMotherName(e.target.value)}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small mb-1">
                          Source / Pipeline
                        </label>
                        <select
                          className="form-select form-select-sm"
                          value={newPipeline}
                          onChange={(e) => setNewPipeline(e.target.value)}
                        >
                          <option value="seminar">Seminar</option>
                          <option value="webinar">Webinar</option>
                          <option value="college">College Data</option>
                          <option value="ads">Ads</option>
                        </select>
                      </div>
                      <div className="col-6">
                        <label className="form-label small mb-1">
                          Handled By
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={newAgent}
                          onChange={(e) => setNewAgent(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="d-flex gap-2 mt-3">
                      <button
                        type="submit"
                        className="btn btn-success btn-sm px-3 fw-semibold"
                        disabled={leadSaving}
                      >
                        {leadSaving ? 'Saving...' : 'Save as New Lead'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm ms-auto"
                        onClick={closePopup}
                      >
                        Close
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}