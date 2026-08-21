import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function App() {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/roles`)
      .then(async (response) => {
        if (!response.ok) throw new Error((await response.json()).message);
        return response.json();
      })
      .then(({ roles: fetchedRoles }) => {
        setRoles(fetchedRoles);
        setStatus(fetchedRoles.length ? 'ready' : 'empty');
      })
      .catch((requestError) => {
        setError(requestError.message || 'Unable to reach Career Atlas.');
        setStatus('error');
      });
  }, []);

  return (
    <main>
      <section className="hero">
        <p className="eyebrow">CAREER ATLAS</p>
        <h1>Find your next career connection.</h1>
        <p className="lede">Explore the skills, companies and learning resources that shape a role.</p>
      </section>

      {status === 'loading' && <p className="state">Loading career connections…</p>}
      {status === 'error' && <div className="state error"><strong>We could not load the graph.</strong><br />{error}</div>}
      {status === 'empty' && <p className="state">No roles are available yet. Run the seed script to get started.</p>}

      {status === 'ready' && (
        <section className="layout" aria-label="Career roles">
          <div className="role-list">
            {roles.map((role) => (
              <button className="role-card" key={role.id} onClick={() => setSelectedRole(role)}>
                <span>{role.level}</span>
                <strong>{role.title}</strong>
                <small>{role.skillCount} skills · {role.companyCount} companies</small>
              </button>
            ))}
          </div>
          <aside className="detail-panel">
            {selectedRole ? <RoleDetail role={selectedRole} /> : <p>Select a role to explore its graph connections.</p>}
          </aside>
        </section>
      )}
    </main>
  );
}

function RoleDetail({ role }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setDetails(null);
    setError('');
    fetch(`${API_URL}/roles/${role.id}`)
      .then(async (response) => {
        if (!response.ok) throw new Error((await response.json()).message);
        return response.json();
      })
      .then(({ role: fetchedRole }) => setDetails(fetchedRole))
      .catch((requestError) => setError(requestError.message));
  }, [role.id]);

  if (error) return <p className="state error">{error}</p>;
  if (!details) return <p className="state">Loading role details…</p>;

  return <>
    <p className="eyebrow">{details.level}</p>
    <h2>{details.title}</h2>
    <p>{details.summary}</p>
    <h3>Required skills</h3><div className="tags">{details.skills.map((skill) => <span key={skill.id}>{skill.name}</span>)}</div>
    <h3>Hiring companies</h3><div className="tags">{details.companies.map((company) => <span key={company.id}>{company.name}</span>)}</div>
    <h3>Learning resources</h3><ul>{details.resources.map((resource) => <li key={resource.id}>{resource.title}</li>)}</ul>
  </>;
}
