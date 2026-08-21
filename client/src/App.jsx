import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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

  useEffect(() => {
    Promise.all([getJson('/roles'), getJson('/people/person-maya/recommendations')])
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
  }, []);

  return (
    <main>
      <header className="topbar">
        <span className="brand">Career Atlas<span>.</span></span>
        <nav aria-label="Main navigation">
          <button className={activeView === 'explore' ? 'nav-link active' : 'nav-link'} onClick={() => setActiveView('explore')}>Explore roles</button>
          <button className={activeView === 'fit' ? 'nav-link active' : 'nav-link'} onClick={() => setActiveView('fit')}>Career fit</button>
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

      {status === 'ready' && activeView === 'fit' && <CareerFit recommendations={recommendations} />}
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
    <div className="connection-map" aria-label="Graph relationships for the selected role">
      {featuredCompany && <><span className="graph-node company-node">{featuredCompany.name}</span><span className="relationship">HIRES FOR ↓</span></>}
      <span className="graph-node role-node">{details.title}</span>
      {featuredSkill && <><span className="relationship">REQUIRES ↓</span><span className="graph-node skill-node">{featuredSkill.name}</span></>}
      {featuredResource && <><span className="relationship">TAUGHT BY ↓</span><span className="graph-node resource-node">{featuredResource.title}</span></>}
    </div>
    <p className="graph-caption">A connected path through the graph—not a table lookup.</p>

    <h3>Required skills</h3><div className="tags">{details.skills.map((skill) => <span key={skill.id}>{skill.name}</span>)}</div>
    <h3>Hiring companies</h3><div className="tags">{details.companies.map((company) => <span key={company.id}>{company.name}</span>)}</div>
    <h3>Learning resources</h3>
    <ul className="resource-list">{details.resources.map((resource) => <li key={resource.id}><a href={resource.url} target="_blank" rel="noreferrer">{resource.title} <span aria-hidden="true">↗</span></a><small>{resource.type}</small></li>)}</ul>
  </>;
}

function CareerFit({ recommendations }) {
  return <section className="fit-view" aria-label="Career fit recommendations">
    <div className="fit-intro">
      <div><p className="eyebrow">CAREER FIT FOR MAYA PATEL</p><h2>What could you grow into?</h2><p>Your current skills travel through the graph to reveal matching roles and the next skills to learn.</p></div>
      <div className="profile-card"><span className="avatar">MP</span><div><strong>Maya Patel</strong><small>Aspiring graph application developer</small></div></div>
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
