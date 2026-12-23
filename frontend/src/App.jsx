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
  Layers,
  HeartHandshake,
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

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function getPipelineStyle(source = '') {
  const s = source.toLowerCase()
  if (s.includes('seminar')) return { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' }
  if (s.includes('webinar')) return { bg: '#f5f3ff', color: '#6d28d9', border: '#ddd6fe' }
  if (s.includes('college')) return { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' }
  return { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa' }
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
  const bannerColor =
    result?.status === 'new'
      ? 'linear-gradient(135deg, #059669, #10b981)'
      : ringTimer <= 5
      ? 'linear-gradient(135deg, #dc2626, #ef4444)'
      : ringTimer <= 10
      ? 'linear-gradient(135deg, #d97706, #f59e0b)'
      : 'linear-gradient(135deg, #1d4ed8, #2563eb)'

  const pStyle = getPipelineStyle(
    result?.lead?.pipeline_source_display || result?.lead?.pipeline_source || ''
  )

  return (
    <div
      className="min-vh-100 py-4 px-2"
      style={{
        background: 'linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)',
        color: '#0f172a',
      }}
    >
      <div className="container" style={{ maxWidth: '700px' }}>
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-4 text-white shadow-sm"
              style={{
                width: 48,
                height: 48,
                background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              }}
            >
              <PhoneIncoming size={22} />
            </div>
            <div>
              <h5 className="fw-bold mb-0" style={{ letterSpacing: '-0.01em' }}>
                Sales Caller ID
              </h5>
              <small className="text-muted">
                Instant 10–20s Incoming Call Popup
              </small>
            </div>
          </div>

          {result?.lookup_ms !== undefined && (
            <span className="badge rounded-pill bg-white text-dark border px-3 py-2 shadow-sm d-flex align-items-center gap-1 fw-semibold">
              <Zap size={13} className="text-success" />
              {result.lookup_ms} ms
            </span>
          )}
        </div>

        {/* Toast */}
        {toast && (
          <div
            className="alert alert-success border-0 rounded-3 py-2 px-3 d-flex align-items-center gap-2 shadow-sm mb-3"
            style={{ backgroundColor: '#dcfce7', color: '#166534' }}
          >
            <CheckCircle2 size={16} />
            <span className="fw-medium small">{toast}</span>
          </div>
        )}

        {/* Navigation Pills */}
        <div className="bg-white p-1 rounded-4 shadow-sm border d-flex gap-1 mb-3">
          <button
            className={`btn flex-fill rounded-3 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 border-0 ${
              activeTab === 'lookup'
                ? 'btn-primary shadow-sm'
                : 'bg-transparent text-secondary'
            }`}
            onClick={() => setActiveTab('lookup')}
          >
            <PhoneCall size={16} />
            Call Lookup
          </button>
          <button
            className={`btn flex-fill rounded-3 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 border-0 ${
              activeTab === 'leads'
                ? 'btn-primary shadow-sm'
                : 'bg-transparent text-secondary'
            }`}
            onClick={() => setActiveTab('leads')}
          >
            <Users size={16} />
            All Leads
          </button>
        </div>

        {/* Call Lookup Panel */}
        {activeTab === 'lookup' && (
          <div className="card border-0 shadow-sm rounded-4 mb-3">
            <div className="card-body p-3 p-sm-4">
              <label className="form-label small fw-semibold text-muted text-uppercase mb-2">
                Incoming Phone Number
              </label>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  lookupNumber(phoneInput)
                }}
                className="d-flex flex-column flex-sm-row gap-2"
              >
                <input
                  type="text"
                  className="form-control form-control-lg rounded-3 bg-light border-0 px-3"
                  placeholder="e.g. +91 98470 11223"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn-primary btn-lg rounded-3 px-4 fw-semibold text-nowrap d-flex align-items-center justify-content-center gap-2"
                  disabled={loading}
                >
                  <PhoneIncoming size={18} />
                  {loading ? 'Checking...' : 'Simulate Call'}
                </button>
              </form>

              <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-1">
                <small className="text-muted fw-medium me-1">Quick test:</small>
                <button
                  type="button"
                  className="btn btn-sm rounded-pill px-3 fw-medium"
                  style={{
                    backgroundColor: '#eff6ff',
                    color: '#1d4ed8',
                    border: '1px solid #bfdbfe',
                  }}
                  onClick={() => lookupNumber('9847011223')}
                >
                  Rahul · Seminar
                </button>
                <button
                  type="button"
                  className="btn btn-sm rounded-pill px-3 fw-medium"
                  style={{
                    backgroundColor: '#f8fafc',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                  }}
                  onClick={() => lookupNumber('9447144556')}
                >
                  Sneha · Ads
                </button>
                <button
                  type="button"
                  className="btn btn-sm rounded-pill px-3 fw-medium"
                  style={{
                    backgroundColor: '#ecfdf5',
                    color: '#047857',
                    border: '1px solid #a7f3d0',
                  }}
                  onClick={() => lookupNumber(makeRandomUnknownPhone())}
                >
                  + Unknown / New
                </button>
              </div>

              {error && (
                <div className="alert alert-danger border-0 rounded-3 mt-3 mb-0 py-2 small">
                  {error}
                </div>
              )}

              {result && !showPopup && (
                <div className="mt-4 pt-3 border-top d-flex align-items-center justify-content-between gap-2">
                  <div className="d-flex align-items-center gap-2">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center fw-bold small text-white"
                      style={{
                        width: 34,
                        height: 34,
                        backgroundColor:
                          result.status === 'existing' ? '#2563eb' : '#10b981',
                      }}
                    >
                      {result.status === 'existing'
                        ? getInitials(result.lead?.name)
                        : '?'}
                    </div>
                    <div>
                      <div className="fw-semibold small lh-sm">
                        {result.status === 'existing'
                          ? result.lead?.name
                          : result.phone_raw}
                      </div>
                      <small className="text-muted">
                        {result.status === 'existing'
                          ? result.lead?.pipeline_source_display ||
                            result.lead?.pipeline_source
                          : 'New Caller'}
                      </small>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-medium"
                    onClick={() => {
                      setShowPopup(true)
                      startRingTimer()
                    }}
                  >
                    Open Popup
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* All Leads Panel */}
        {activeTab === 'leads' && (
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-3 p-sm-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  fetchAllLeads(leadSearch)
                }}
                className="d-flex gap-2 mb-3"
              >
                <div className="input-group">
                  <span className="input-group-text bg-light border-0 rounded-start-3">
                    <Search size={16} className="text-muted" />
                  </span>
                  <input
                    type="text"
                    className="form-control bg-light border-0 rounded-end-3"
                    placeholder="Search leads by name or phone..."
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                  />
                </div>
                <button className="btn btn-primary rounded-3 px-3" type="submit">
                  Search
                </button>
              </form>

              {leadsLoading ? (
                <p className="text-muted small mb-0 text-center py-3">
                  Loading leads...
                </p>
              ) : allLeads.length === 0 ? (
                <p className="text-muted small mb-0 text-center py-3">
                  No leads found.
                </p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {allLeads.map((lead) => {
                    const st = getPipelineStyle(
                      lead.pipeline_source_display || lead.pipeline_source
                    )
                    return (
                      <div
                        key={lead.id}
                        className="d-flex align-items-center justify-content-between p-2 p-sm-3 rounded-3 border bg-white"
                      >
                        <div className="d-flex align-items-center gap-2 gap-sm-3">
                          <div
                            className="rounded-circle d-flex align-items-center justify-content-center fw-bold small"
                            style={{
                              width: 38,
                              height: 38,
                              backgroundColor: st.bg,
                              color: st.color,
                              border: `1px solid ${st.border}`,
                            }}
                          >
                            {getInitials(lead.name)}
                          </div>
                          <div>
                            <div className="fw-semibold text-dark lh-sm small">
                              {lead.name}
                            </div>
                            <small className="text-muted" style={{ fontSize: '0.75rem' }}>
                              {lead.phone_raw}
                              {lead.location ? ` · ${lead.location}` : ''}
                            </small>
                          </div>
                        </div>

                        <div className="d-flex align-items-center gap-2">
                          <span
                            className="badge rounded-pill px-2 py-1 d-none d-sm-inline"
                            style={{
                              backgroundColor: st.bg,
                              color: st.color,
                              border: `1px solid ${st.border}`,
                            }}
                          >
                            {lead.pipeline_source_display ||
                              lead.pipeline_source}
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary rounded-pill px-2 px-sm-3 d-flex align-items-center gap-1"
                            onClick={() => {
                              setActiveTab('lookup')
                              lookupNumber(
                                lead.phone_normalized || lead.phone_raw
                              )
                            }}
                          >
                            <PhoneCall size={13} /> Call
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* COMPACT MOBILE-FRIENDLY INCOMING CALL POPUP */}
      {showPopup && result && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-2 p-sm-3"
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)',
            zIndex: 1050,
          }}
          onClick={closePopup}
        >
          <div
            className="card border-0 shadow-lg rounded-4 w-100 overflow-hidden"
            style={{ maxWidth: '420px', maxHeight: '82vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Compact Ringing Banner */}
            <div className="px-3 py-2 text-white" style={{ background: bannerColor }}>
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-1">
                  {result.status === 'new' ? (
                    <UserPlus size={15} />
                  ) : (
                    <PhoneIncoming size={15} />
                  )}
                  <span
                    className="fw-bold text-uppercase"
                    style={{ fontSize: '0.72rem', letterSpacing: '0.04em' }}
                  >
                    {result.status === 'new' ? 'NEW CALLER' : 'Incoming Call'}
                  </span>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <span
                    className="badge rounded-pill bg-white text-dark fw-semibold px-2 py-1 d-flex align-items-center gap-1 shadow-sm"
                    style={{ fontSize: '0.7rem' }}
                  >
                    <Clock size={11} />
                    {ringTimer > 0 ? `${ringTimer}s` : 'Ended'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-light rounded-circle p-0 d-flex align-items-center justify-content-center border-0"
                    style={{ width: 24, height: 24 }}
                    onClick={closePopup}
                    aria-label="Close popup"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              <div
                className="rounded-pill mt-2 overflow-hidden"
                style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.28)' }}
              >
                <div
                  className="bg-white h-100 rounded-pill"
                  style={{ width: `${timerPct}%`, transition: 'width 1s linear' }}
                />
              </div>
            </div>

            {/* Compact Popup Body */}
            <div className="card-body p-3">
              {result.status === 'existing' ? (
                <>
                  {/* Caller Identity */}
                  <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                    <div className="d-flex align-items-center gap-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                        style={{
                          width: 42,
                          height: 42,
                          fontSize: '0.9rem',
                          backgroundColor: pStyle.bg,
                          color: pStyle.color,
                          border: `2px solid ${pStyle.border}`,
                        }}
                      >
                        {getInitials(result.lead.name)}
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0 lh-sm text-dark">
                          {result.lead.name}
                        </h6>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {result.lead.phone_raw}
                        </div>
                      </div>
                    </div>

                    {result.lookup_ms !== undefined && (
                      <span
                        className="badge rounded-pill bg-light text-dark border px-2 py-1"
                        style={{ fontSize: '0.68rem' }}
                      >
                        <Zap size={10} className="text-success me-1" />
                        {result.lookup_ms} ms
                      </span>
                    )}
                  </div>

                  {/* Mini Source / Location / Agent */}
                  <div className="row g-1 mb-2">
                    <div className="col-4">
                      <div
                        className="rounded-3 px-2 py-1 h-100"
                        style={{
                          backgroundColor: pStyle.bg,
                          border: `1px solid ${pStyle.border}`,
                        }}
                      >
                        <div
                          className="d-flex align-items-center gap-1"
                          style={{ color: pStyle.color, fontSize: '0.65rem' }}
                        >
                          <Layers size={10} /> Source
                        </div>
                        <div
                          className="fw-bold text-truncate"
                          style={{ color: pStyle.color, fontSize: '0.75rem' }}
                        >
                          {result.lead.pipeline_source_display ||
                            result.lead.pipeline_source}
                        </div>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="rounded-3 px-2 py-1 bg-light border h-100">
                        <div
                          className="text-muted d-flex align-items-center gap-1"
                          style={{ fontSize: '0.65rem' }}
                        >
                          <MapPin size={10} /> Place
                        </div>
                        <div
                          className="fw-semibold text-dark text-truncate"
                          style={{ fontSize: '0.75rem' }}
                        >
                          {result.lead.location || '—'}
                        </div>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="rounded-3 px-2 py-1 bg-light border h-100">
                        <div
                          className="text-muted d-flex align-items-center gap-1"
                          style={{ fontSize: '0.65rem' }}
                        >
                          <UserCheck size={10} /> Agent
                        </div>
                        <div
                          className="fw-semibold text-dark text-truncate"
                          style={{ fontSize: '0.75rem' }}
                        >
                          {result.lead.assigned_agent || '—'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Opener */}
                  <div
                    className="rounded-3 p-2 mb-2 d-flex align-items-start gap-2"
                    style={{
                      backgroundColor: '#eff6ff',
                      borderLeft: '3px solid #2563eb',
                      color: '#1e3a8a',
                      fontSize: '0.78rem',
                      lineHeight: 1.35,
                    }}
                  >
                    <Sparkles size={14} className="flex-shrink-0 mt-1" />
                    <div>
                      <strong>Say:</strong> “Hi {result.lead.name}
                      {result.lead.location ? ` from ${result.lead.location}` : ''}
                      , regarding your{' '}
                      {result.lead.pipeline_source_display ||
                        result.lead.pipeline_source}{' '}
                      enquiry
                      {result.lead.assigned_agent
                        ? ` (with ${result.lead.assigned_agent})`
                        : ''}
                      .”
                    </div>
                  </div>

                  {/* Parents Chips */}
                  {(result.lead.father_name || result.lead.mother_name) && (
                    <div className="d-flex flex-wrap gap-1 mb-2">
                      {result.lead.father_name && (
                        <span
                          className="badge rounded-pill bg-light text-dark border px-2 py-1 fw-normal d-flex align-items-center gap-1"
                          style={{ fontSize: '0.72rem' }}
                        >
                          <HeartHandshake size={11} className="text-muted" />
                          <span className="text-muted">Father:</span>
                          <strong>{result.lead.father_name}</strong>
                        </span>
                      )}
                      {result.lead.mother_name && (
                        <span
                          className="badge rounded-pill bg-light text-dark border px-2 py-1 fw-normal d-flex align-items-center gap-1"
                          style={{ fontSize: '0.72rem' }}
                        >
                          <HeartHandshake size={11} className="text-muted" />
                          <span className="text-muted">Mother:</span>
                          <strong>{result.lead.mother_name}</strong>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Scrollable Compact History */}
                  <div className="mb-2">
                    <div
                      className="fw-semibold text-dark d-flex align-items-center gap-1 mb-1"
                      style={{ fontSize: '0.76rem' }}
                    >
                      <Clock size={12} className="text-muted" /> Recent History
                    </div>
                    {!result.recent_interactions ||
                    result.recent_interactions.length === 0 ? (
                      <div
                        className="rounded-3 bg-light border px-2 py-1 text-muted"
                        style={{ fontSize: '0.74rem' }}
                      >
                        No past call notes yet.
                      </div>
                    ) : (
                      <div
                        className="d-flex flex-column gap-1"
                        style={{ maxHeight: '110px', overflowY: 'auto' }}
                      >
                        {result.recent_interactions.map((note) => (
                          <div
                            key={note.id}
                            className="rounded-3 bg-light border px-2 py-1"
                            style={{ fontSize: '0.74rem' }}
                          >
                            <div className="d-flex justify-content-between align-items-center">
                              <span className="fw-semibold text-dark">
                                {note.agent_name}
                              </span>
                              <span className="text-muted" style={{ fontSize: '0.68rem' }}>
                                {formatDate(note.created_at)}
                              </span>
                            </div>
                            <div className="text-secondary">{note.summary}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quick Post-Call Note */}
                  <form onSubmit={handleSaveNote} className="border-top pt-2">
                    <div
                      className="fw-semibold text-dark d-flex align-items-center gap-1 mb-1"
                      style={{ fontSize: '0.76rem' }}
                    >
                      <MessageSquarePlus size={12} className="text-primary" />
                      Add Note
                    </div>
                    <div className="row g-1 mb-2">
                      <div className="col-4">
                        <input
                          type="text"
                          className="form-control form-control-sm rounded-3 bg-light border-0"
                          placeholder="Agent"
                          value={noteAgent}
                          onChange={(e) => setNoteAgent(e.target.value)}
                        />
                      </div>
                      <div className="col-8">
                        <input
                          type="text"
                          className="form-control form-control-sm rounded-3 bg-light border-0"
                          placeholder="What did you discuss?"
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm rounded-pill px-3 fw-semibold"
                        disabled={noteSaving}
                      >
                        {noteSaving ? 'Saving...' : 'Save Note'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm rounded-pill px-3 ms-auto d-flex align-items-center gap-1"
                        onClick={closePopup}
                      >
                        <PhoneOff size={12} /> Dismiss
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <>
                  {/* Compact NEW CALLER View */}
                  <div className="d-flex align-items-center gap-2 mb-2 pb-2 border-bottom">
                    <div
                      className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                      style={{
                        width: 44,
                        height: 44,
                        fontSize: '0.75rem',
                        backgroundColor: '#ecfdf5',
                        color: '#059669',
                        border: '2px solid #a7f3d0',
                      }}
                    >
                      NEW
                    </div>
                    <div>
                      <h6 className="fw-bold mb-0">{result.phone_raw}</h6>
                      <small className="text-muted" style={{ fontSize: '0.74rem' }}>
                        First-time caller — save details below.
                      </small>
                    </div>
                  </div>

                  <form onSubmit={handleSaveNewLead}>
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label mb-0 fw-medium" style={{ fontSize: '0.73rem' }}>
                          Full Name *
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm rounded-3 bg-light border-0"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label mb-0 fw-medium" style={{ fontSize: '0.73rem' }}>
                          Location
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm rounded-3 bg-light border-0"
                          value={newLocation}
                          onChange={(e) => setNewLocation(e.target.value)}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label mb-0 fw-medium" style={{ fontSize: '0.73rem' }}>
                          Father&apos;s Name
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm rounded-3 bg-light border-0"
                          value={newFatherName}
                          onChange={(e) => setNewFatherName(e.target.value)}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label mb-0 fw-medium" style={{ fontSize: '0.73rem' }}>
                          Mother&apos;s Name
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm rounded-3 bg-light border-0"
                          value={newMotherName}
                          onChange={(e) => setNewMotherName(e.target.value)}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label mb-0 fw-medium" style={{ fontSize: '0.73rem' }}>
                          Source
                        </label>
                        <select
                          className="form-select form-select-sm rounded-3 bg-light border-0"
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
                        <label className="form-label mb-0 fw-medium" style={{ fontSize: '0.73rem' }}>
                          Handled By
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm rounded-3 bg-light border-0"
                          value={newAgent}
                          onChange={(e) => setNewAgent(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-2 mt-3">
                      <button
                        type="submit"
                        className="btn btn-success btn-sm rounded-pill px-3 fw-semibold"
                        disabled={leadSaving}
                      >
                        {leadSaving ? 'Saving...' : 'Save Lead'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm rounded-pill px-3 ms-auto"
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