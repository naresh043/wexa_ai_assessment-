import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'https://wexa-assessment-api.onrender.com/api';

async function getJson(path) {
  const response = await fetch(`${API_URL}${path}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Unable to load this part of the career graph.');
  return data;
}

function pluralise(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

export default function App() {
  const [roles, setRoles] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [activeView, setActiveView] = useState('explore');
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('career-atlas-user')); } catch { return null; }
  });
  const [authMode, setAuthMode] = useState(null);
  const personId = user?.personId || 'person-maya';

  useEffect(() => {
    Promise.all([getJson('/roles'), getJson(`/people/${personId}/recommendations`)])
      .then(([roleData, recommendationData]) => {
        setRoles(roleData.roles);
        setRecommendations(recommendationData.recommendations);
        setSelectedRole(roleData.roles.find((role) => role.id === 'role-fullstack') || roleData.roles[0] || null);
        setStatus(roleData.roles.length ? 'ready' : 'empty');
      })
      .catch((requestError) => {
        setError(requestError.message || 'Unable to reach Career Atlas.');
        setStatus('error');
      });
  }, [personId]);

  function completeAuthentication(authData) {
    setUser(authData.user);
    localStorage.setItem('career-atlas-user', JSON.stringify(authData.user));
    localStorage.setItem('career-atlas-token', authData.token);
    setAuthMode(null);
    setActiveView('fit');
  }

  function signOut() {
    localStorage.removeItem('career-atlas-user');
    localStorage.removeItem('career-atlas-token');
    setUser(null);
  }

  return (
    <main>
      <header className="topbar">
        <span className="brand">Career Atlas<span>.</span></span>
        <nav aria-label="Main navigation" className="main-nav">
          <button className={activeView === 'explore' ? 'nav-link active' : 'nav-link'} onClick={() => setActiveView('explore')}>Explore roles</button>
          <button className={activeView === 'fit' ? 'nav-link active' : 'nav-link'} onClick={() => setActiveView('fit')}>Career fit</button>
          {user ? <button className="account-button" onClick={signOut}>Hi, {user.name.split(' ')[0]} · Sign out</button> : <><button className="nav-link" onClick={() => setAuthMode('login')}>Log in</button><button className="signup-button" onClick={() => setAuthMode('signup')}>Create account</button></>}
        </nav>
      </header>

      <section className="hero">
        <p className="eyebrow">GRAPH-POWERED CAREER EXPLORER</p>
        <h1>Your career,<br /><em>connected.</em></h1>
        <p className="lede">Follow the links between skills, companies and learning resources to find a role worth growing into.</p>
      </section>

      {status === 'loading' && <LoadingState />}
      {status === 'error' && <div className="state error"><strong>We could not load the graph.</strong><br />{error}</div>}
      {status === 'empty' && <p className="state">No roles are available yet. Run the seed script to get started.</p>}

      {status === 'ready' && activeView === 'explore' && (
        <section className="layout" aria-label="Career role explorer">
          <div>
            <div className="section-heading"><div><p className="eyebrow">ROLE EXPLORER</p><h2>Pick a direction</h2></div><span className="count-badge">{roles.length} roles</span></div>
            <div className="role-list">
              {roles.map((role) => (
                <button className={selectedRole?.id === role.id ? 'role-card selected' : 'role-card'} key={role.id} onClick={() => setSelectedRole(role)} aria-pressed={selectedRole?.id === role.id}>
                  <span className="role-level">{role.level}</span>
                  <strong>{role.title}</strong>
                  <small>{pluralise(role.skillCount, 'skill')} <i /> {pluralise(role.companyCount, 'company')}</small>
                  <b className="card-arrow" aria-hidden="true">↗</b>
                </button>
              ))}
            </div>
          </div>
          <aside className="detail-panel">
            {selectedRole ? <RoleDetail role={selectedRole} /> : <p>Select a role to explore its graph connections.</p>}
          </aside>
        </section>
      )}

      {status === 'ready' && activeView === 'fit' && <CareerFit recommendations={recommendations} user={user} />}
      {authMode && <AuthModal mode={authMode} onClose={() => setAuthMode(null)} onAuthenticated={completeAuthentication} onSwitch={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} />}
    </main>
  );
}

function LoadingState() {
  return <div className="skeleton-grid" aria-label="Loading career data"><div /><div /><div /></div>;
}

function RoleDetail({ role }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setDetails(null);
    setError('');
    getJson(`/roles/${role.id}`)
      .then(({ role: fetchedRole }) => setDetails(fetchedRole))
      .catch((requestError) => setError(requestError.message));
  }, [role.id]);

  if (error) return <p className="state error">{error}</p>;
  if (!details) return <p className="state">Loading role connections…</p>;

  const featuredSkill = details.skills[0];
  const featuredResource = details.resources.find((resource) => resource.id) || null;
  const featuredCompany = details.companies[0];

  return <>
    <p className="eyebrow">{details.level}</p>
    <h2>{details.title}</h2>
    <p className="detail-summary">{details.summary}</p>

    <h3>Connection map</h3>
    <GraphCanvas details={details} />
    <p className="graph-caption">A connected path through the graph—not a table lookup.</p>

    <h3>Required skills</h3><div className="tags">{details.skills.map((skill) => <span key={skill.id}>{skill.name}</span>)}</div>
    <h3>Hiring companies</h3><div className="tags">{details.companies.map((company) => <span key={company.id}>{company.name}</span>)}</div>
    <h3>Learning resources</h3>
    <ul className="resource-list">{details.resources.map((resource) => <li key={resource.id}><a href={resource.url} target="_blank" rel="noreferrer">{resource.title} <span aria-hidden="true">↗</span></a><small>{resource.type}</small></li>)}</ul>
  </>;
}

function CareerFit({ recommendations, user }) {
  return <section className="fit-view" aria-label="Career fit recommendations">
    <div className="fit-intro">
      <div><p className="eyebrow">CAREER FIT FOR {user?.name || 'MAYA PATEL'}</p><h2>What could you grow into?</h2><p>Your current skills travel through the graph to reveal matching roles and the next skills to learn.</p></div>
      <div className="profile-card"><span className="avatar">{(user?.name || 'Maya Patel').split(' ').map((word) => word[0]).join('').slice(0, 2)}</span><div><strong>{user?.name || 'Maya Patel'}</strong><small>{user ? 'Your personalised career profile' : 'Demo career profile'}</small></div></div>
    </div>
    <div className="query-note"><span>↗</span><p><strong>Live graph query</strong><br />Person → HAS_SKILL → Skill ← REQUIRES ← Role</p></div>
    {recommendations.length ? <div className="recommendation-grid">{recommendations.map((role) => <RecommendationCard key={role.id} role={role} />)}</div> : <p className="state">No matching roles are available for Maya yet.</p>}
  </section>;
}

function RecommendationCard({ role }) {
  return <article className="recommendation-card">
    <div className="match-score"><strong>{role.matchScore}%</strong><span>match</span></div>
    <p className="eyebrow">{role.level}</p>
    <h3>{role.title}</h3>
    <p>{role.summary}</p>
    <div className="fit-skills"><small>YOU ALREADY HAVE</small><div className="tags positive">{role.matchedSkills.map((skill) => <span key={skill}>✓ {skill}</span>)}</div></div>
    <div className="fit-skills"><small>GROW NEXT</small><div className="tags missing">{role.missingSkills.map((skill) => <span key={skill}>+ {skill}</span>)}</div></div>
  </article>;
}

function GraphCanvas({ details }) {
  const nodes = [
    ...details.resources.slice(0, 2).map((item, index) => ({ id: item.id, label: item.title, relation: 'TAUGHT BY', type: 'resource', x: index ? 68 : 32, y: 14 })),
    ...details.companies.slice(0, 2).map((item, index) => ({ id: item.id, label: item.name, relation: 'HIRES FOR', type: 'company', x: index ? 86 : 14, y: 39 })),
    ...details.skills.slice(0, 3).map((item, index) => ({ id: item.id, label: item.name, relation: 'REQUIRES', type: 'skill', x: [18, 50, 82][index], y: [76, 89, 76][index] })),
  ];
  return <div className="graph-canvas" aria-label="Interactive relationship graph">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" /></marker></defs>
      {nodes.map((node) => <g key={node.id}><line x1="50" y1="52" x2={node.x} y2={node.y} markerEnd="url(#arrow)" /><text x={(50 + node.x) / 2} y={(52 + node.y) / 2 - 2}>{node.relation}</text></g>)}
    </svg>
    {nodes.map((node) => <div className={`network-node ${node.type}`} style={{ left: `${node.x}%`, top: `${node.y}%` }} key={node.id}><span>{node.type === 'company' ? '▦' : node.type === 'skill' ? '◆' : '↗'}</span><b>{node.label}</b></div>)}
    <div className="network-node center" style={{ left: '50%', top: '52%' }}><span>◉</span><b>{details.title}</b><small>ROLE</small></div>
  </div>;
}

function AuthModal({ mode, onClose, onAuthenticated, onSwitch }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', skillIds: ['skill-js', 'skill-react', 'skill-node'] });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const skillOptions = [['skill-js', 'JavaScript'], ['skill-react', 'React'], ['skill-node', 'Node.js'], ['skill-express', 'Express'], ['skill-ts', 'TypeScript'], ['skill-cypher', 'Cypher']];
  const isSignup = mode === 'signup';

  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  function toggleSkill(skillId) { update('skillIds', form.skillIds.includes(skillId) ? form.skillIds.filter((id) => id !== skillId) : [...form.skillIds, skillId]); }
  async function submit(event) {
    event.preventDefault(); setError(''); setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/auth/${isSignup ? 'signup' : 'login'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(isSignup ? form : { email: form.email, password: form.password }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.message); onAuthenticated(data);
    } catch (requestError) { setError(requestError.message || 'Unable to authenticate right now.'); } finally { setSubmitting(false); }
  }
  return <div className="modal-backdrop" role="presentation"><section className="auth-modal" role="dialog" aria-modal="true" aria-label={isSignup ? 'Create account' : 'Log in'}><button className="close-button" onClick={onClose}>×</button><p className="eyebrow">CAREER ATLAS ACCOUNT</p><h2>{isSignup ? 'Build your path.' : 'Welcome back.'}</h2><p>{isSignup ? 'Choose a few skills so we can personalise your career graph.' : 'Log in to see your personalised career fit.'}</p><form onSubmit={submit}>{isSignup && <label>Name<input value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Your name" required /></label>}<label>Email<input value={form.email} onChange={(event) => update('email', event.target.value)} type="email" placeholder="you@example.com" required /></label><label>Password<input value={form.password} onChange={(event) => update('password', event.target.value)} type="password" minLength="8" placeholder="At least 8 characters" required /></label>{isSignup && <fieldset><legend>Your current skills</legend><div className="skill-picker">{skillOptions.map(([id, name]) => <button type="button" className={form.skillIds.includes(id) ? 'picked' : ''} onClick={() => toggleSkill(id)} key={id}>{form.skillIds.includes(id) ? '✓ ' : '+ '}{name}</button>)}</div></fieldset>}{error && <p className="form-error">{error}</p>}<button className="submit-button" disabled={submitting}>{submitting ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}</button></form><p className="switch-auth">{isSignup ? 'Already have an account?' : 'New to Career Atlas?'} <button onClick={onSwitch}>{isSignup ? 'Log in' : 'Create account'}</button></p></section></div>;
}
