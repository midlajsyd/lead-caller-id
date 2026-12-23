import { useState, useEffect } from 'react'
import {
  PhoneIncoming,
  UserPlus,
  MapPin,
  User,
  Clock,
  MessageSquarePlus,
  Sparkles,
  CheckCircle2,
  Users,
  Search,
} from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api'

const PIPELINE_COLORS = {
  seminar: 'bg-primary',
  webinar: 'bg-info text-dark',
  college: 'bg-success',
  ads: 'bg-warning text-dark',
  other: 'bg-secondary',
}

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function App() {
  const [activeTab, setActiveTab] = useState('lookup')

  const [phoneInput, setPhoneInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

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

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const fetchAllLeads = async (query = '') => {
    setLeadsLoading(true)
    try {
      const url = query.trim()
        ? `${API_BASE}/leads/all/?q=${encodeURIComponent(query.trim())}`
        : `${API_BASE}/leads/all/`
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setAllLeads(data)
      }
    } catch {
      setError('Cannot connect to server. Please try again in a moment.')
    } finally {
      setLeadsLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'leads') {
      fetchAllLeads(leadSearch)
    }
  }, [activeTab])

  const lookupPhone = async (number) => {
    const query = (number ?? phoneInput).trim()
    if (!query) return
    setActiveTab('lookup')
    setPhoneInput(query)
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await fetch(`${API_BASE}/lookup/?phone=${encodeURIComponent(query)}`)
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not look up number.')
      } else {
        setResult(data)
      }
    } catch {
      setError('Cannot connect to server. Please try again in a moment.')
    } finally {
      setLoading(false)
    }
  }

  const simulateNewCaller = async () => {
    setActiveTab('lookup')
    setLoading(true)
    setError('')
    setResult(null)
    try {
      for (let i = 0; i < 5; i++) {
        const randomNum = `9${Math.floor(100000000 + Math.random() * 900000000)}`
        const res = await fetch(`${API_BASE}/lookup/?phone=${randomNum}`)
        const data = await res.json()
        if (res.ok && data.status === 'new') {
          setPhoneInput(randomNum)
          setResult(data)
          return
        }
      }
      setError('Could not generate an unused number. Try again.')
    } catch {
      setError('Cannot connect to server. Please try again in a moment.')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveNote = async (e) => {
    e.preventDefault()
    if (!noteText.trim() || !result?.lead) return
    setNoteSaving(true)
    try {
      const res = await fetch(`${API_BASE}/interactions/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead: result.lead.id,
          agent_name: noteAgent.trim() || 'Sales Rep',
          summary: noteText.trim(),
        }),
      })
      if (res.ok) {
        setNoteText('')
        showToast('Call note saved!')
        lookupPhone(result.lead.phone_normalized)
      }
    } finally {
      setNoteSaving(false)
    }
  }

  const handleSaveNewLead = async (e) => {
    e.preventDefault()
    if (!newName.trim() || !result?.phone) return
    setLeadSaving(true)
    try {
      const res = await fetch(`${API_BASE}/leads/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          phone_raw: result.phone,
          location: newLocation.trim(),
          father_name: newFatherName.trim(),
          mother_name: newMotherName.trim(),
          pipeline_source: newPipeline,
          assigned_agent: newAgent.trim(),
        }),
      })
      if (res.ok) {
        setNewName('')
        setNewLocation('')
        setNewFatherName('')
        setNewMotherName('')
        showToast('New lead saved to database!')
        lookupPhone(result.phone)
        fetchAllLeads(leadSearch)
      } else {
        const errData = await res.json()
        setError(JSON.stringify(errData))
      }
    } finally {
      setLeadSaving(false)
    }
  }

  const openerLine = result?.lead
    ? `Greet as ${result.lead.name}${result.lead.location ? ` from ${result.lead.location}` : ''} — came via ${result.lead.pipeline_source_display}${result.lead.assigned_agent ? `, previously handled by ${result.lead.assigned_agent}` : ''}.`
    : ''

  return (
    <div className="container py-5" style={{ maxWidth: 720 }}>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex align-items-center gap-2">
          <div className="bg-primary text-white rounded-3 p-2 d-flex">
            <PhoneIncoming size={22} />
          </div>
          <div>
            <h1 className="h5 mb-0 fw-bold">Sales Caller ID</h1>
            <small className="text-secondary">Instant Lead Context Before You Answer</small>
          </div>
        </div>
        {activeTab === 'lookup' && result?.lookup_ms !== undefined && (
          <span className="badge bg-white text-secondary border px-2 py-1">
            {result.lookup_ms} ms lookup
          </span>
        )}
      </div>

      {/* Tabs */}
      <ul className="nav nav-pills mb-4 bg-white p-1 rounded-3 shadow-sm">
        <li className="nav-item flex-fill">
          <button
            className={`nav-link w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold ${activeTab === 'lookup' ? 'active' : 'text-secondary'}`}
            onClick={() => setActiveTab('lookup')}
          >
            <PhoneIncoming size={16} /> Call Lookup
          </button>
        </li>
        <li className="nav-item flex-fill">
          <button
            className={`nav-link w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold ${activeTab === 'leads' ? 'active' : 'text-secondary'}`}
            onClick={() => setActiveTab('leads')}
          >
            <Users size={16} /> All Leads
          </button>
        </li>
      </ul>

      {toast && (
        <div className="alert alert-success d-flex align-items-center gap-2 py-2 px-3 small">
          <CheckCircle2 size={16} />
          {toast}
        </div>
      )}

      {error && <div className="alert alert-danger small">{error}</div>}

      {/* ALL LEADS TAB */}
      {activeTab === 'leads' && (
        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                fetchAllLeads(leadSearch)
              }}
              className="input-group mb-3"
            >
              <span className="input-group-text bg-white">
                <Search size={16} className="text-secondary" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search by name or phone number..."
                value={leadSearch}
                onChange={(e) => {
                  setLeadSearch(e.target.value)
                  fetchAllLeads(e.target.value)
                }}
              />
            </form>

            <div className="d-flex justify-content-between align-items-center mb-2">
              <small className="text-secondary fw-semibold">
                {leadsLoading ? 'Loading...' : `${allLeads.length} lead(s) found`}
              </small>
              <small className="text-secondary">Click any lead to open caller card</small>
            </div>

            {allLeads.length === 0 && !leadsLoading ? (
              <p className="text-secondary small mb-0 py-3 text-center">No matching leads found.</p>
            ) : (
              <div className="list-group list-group-flush border rounded-3">
                {allLeads.map((lead) => (
                  <button
                    key={lead.id}
                    type="button"
                    className="list-group-item list-group-item-action px-3 py-3 d-flex justify-content-between align-items-center gap-2"
                    onClick={() => lookupPhone(lead.phone_normalized)}
                  >
                    <div>
                      <div className="fw-semibold">{lead.name}</div>
                      <small className="text-secondary">
                        {lead.phone_raw}
                        {lead.location ? ` • ${lead.location}` : ''}
                        {lead.assigned_agent ? ` • Agent: ${lead.assigned_agent}` : ''}
                      </small>
                    </div>
                    <span className={`badge ${PIPELINE_COLORS[lead.pipeline_source] || 'bg-secondary'}`}>
                      {lead.pipeline_source_display}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CALL LOOKUP TAB */}
      {activeTab === 'lookup' && (
        <>
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  lookupPhone()
                }}
                className="input-group input-group-lg mb-3"
              >
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter phone number (e.g. +91 98470 11223)"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                />
                <button className="btn btn-primary fw-semibold px-4" type="submit" disabled={loading}>
                  {loading ? 'Checking...' : 'Simulate Call'}
                </button>
              </form>

              <div className="d-flex flex-wrap align-items-center gap-2">
                <small className="text-secondary me-1">Quick test:</small>
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => lookupPhone('9847011223')}>
                  Rahul (With History)
                </button>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => lookupPhone('9447144556')}>
                  Sneha (Minimal)
                </button>
                <button type="button" className="btn btn-sm btn-outline-success" onClick={simulateNewCaller}>
                  Unknown / New
                </button>
              </div>
            </div>
          </div>

          {result?.status === 'new' && (
            <div className="card border-0 shadow-sm border-start border-4 border-success">
              <div className="card-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div>
                    <span className="badge bg-success mb-2">NEW CALLER</span>
                    <h2 className="h4 fw-bold mb-0">{result.phone}</h2>
                    <small className="text-secondary">Not found in the enquiries database.</small>
                  </div>
                  <UserPlus size={36} className="text-success opacity-75" />
                </div>

                <hr />
                <h3 className="h6 fw-semibold mb-3">Save as New Lead</h3>
                <form onSubmit={handleSaveNewLead} className="row g-2">
                  <div className="col-md-6">
                    <input
                      className="form-control"
                      placeholder="Full name *"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <input
                      className="form-control"
                      placeholder="Location (e.g. Kochi)"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <input
                      className="form-control"
                      placeholder="Father's name"
                      value={newFatherName}
                      onChange={(e) => setNewFatherName(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <input
                      className="form-control"
                      placeholder="Mother's name"
                      value={newMotherName}
                      onChange={(e) => setNewMotherName(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <select className="form-select" value={newPipeline} onChange={(e) => setNewPipeline(e.target.value)}>
                      <option value="seminar">Seminar</option>
                      <option value="webinar">Webinar</option>
                      <option value="college">College Data</option>
                      <option value="ads">Ads</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <input
                      className="form-control"
                      placeholder="Assigned agent"
                      value={newAgent}
                      onChange={(e) => setNewAgent(e.target.value)}
                    />
                  </div>
                  <div className="col-12 mt-2">
                    <button className="btn btn-success w-100 fw-semibold" disabled={leadSaving}>
                      {leadSaving ? 'Saving...' : 'Save New Lead'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {result?.status === 'existing' && result.lead && (
            <div className="card border-0 shadow-sm border-start border-4 border-primary">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <span className={`badge ${PIPELINE_COLORS[result.lead.pipeline_source] || 'bg-secondary'}`}>
                        {result.lead.pipeline_source_display}
                      </span>
                      <small className="text-secondary">{result.lead.phone_raw}</small>
                    </div>
                    <h2 className="h4 fw-bold mb-1">{result.lead.name}</h2>
                    <div className="d-flex flex-wrap gap-3 small text-secondary">
                      {result.lead.location && (
                        <span className="d-inline-flex align-items-center gap-1">
                          <MapPin size={14} /> {result.lead.location}
                        </span>
                      )}
                      {result.lead.assigned_agent && (
                        <span className="d-inline-flex align-items-center gap-1">
                          <User size={14} /> Handled by: <strong>{result.lead.assigned_agent}</strong>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-primary-subtle text-primary-emphasis rounded-3 p-3 mb-3 small d-flex align-items-start gap-2">
                  <Sparkles size={16} className="mt-1 flex-shrink-0" />
                  <div>
                    <strong>Quick Opener:</strong> {openerLine}
                  </div>
                </div>

                {(result.lead.father_name || result.lead.mother_name) && (
                  <div className="row g-2 mb-3 small text-secondary">
                    {result.lead.father_name && (
                      <div className="col-sm-6">
                        <div className="border rounded-2 px-3 py-2 bg-light">
                          Father: <strong className="text-dark">{result.lead.father_name}</strong>
                        </div>
                      </div>
                    )}
                    {result.lead.mother_name && (
                      <div className="col-sm-6">
                        <div className="border rounded-2 px-3 py-2 bg-light">
                          Mother: <strong className="text-dark">{result.lead.mother_name}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <h3 className="h6 fw-semibold mt-4 mb-2 d-flex align-items-center gap-1">
                  <Clock size={15} /> Recent Call History
                </h3>
                {result.recent_interactions.length === 0 ? (
                  <p className="text-secondary small mb-3">No previous call notes recorded yet.</p>
                ) : (
                  <div className="list-group list-group-flush mb-3 border rounded-3">
                    {result.recent_interactions.map((item) => (
                      <div key={item.id} className="list-group-item px-3 py-2">
                        <div className="d-flex justify-content-between small text-secondary mb-1">
                          <strong>{item.agent_name}</strong>
                          <span>{formatDate(item.created_at)}</span>
                        </div>
                        <div className="small">{item.summary}</div>
                      </div>
                    ))}
                  </div>
                )}

                <hr />
                <h3 className="h6 fw-semibold mb-2 d-flex align-items-center gap-1">
                  <MessageSquarePlus size={15} /> Add Post-Call Note
                </h3>
                <form onSubmit={handleSaveNote} className="row g-2">
                  <div className="col-sm-4">
                    <input
                      className="form-control form-control-sm"
                      placeholder="Your name"
                      value={noteAgent}
                      onChange={(e) => setNoteAgent(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-sm-8">
                    <input
                      className="form-control form-control-sm"
                      placeholder="What did you discuss?"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <button className="btn btn-sm btn-primary fw-semibold px-3" disabled={noteSaving}>
                      {noteSaving ? 'Saving...' : 'Save Call Note'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}