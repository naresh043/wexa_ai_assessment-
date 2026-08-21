import { driver } from '../config/database.js';

function requireDriver() {
  if (!driver) {
    const error = new Error('The database is not configured yet.');
    error.statusCode = 503;
    throw error;
  }
}

function recordToRole(record) {
  const role = record.get('role').properties;
  return {
    ...role,
    skillCount: record.get('skillCount').toNumber(),
    companyCount: record.get('companyCount').toNumber(),
  };
}

export async function getRoles() {
  requireDriver();
  const session = driver.session({ defaultAccessMode: 'READ' });

  try {
    const result = await session.run(
      `MATCH (role:Role)
       OPTIONAL MATCH (role)-[:REQUIRES]->(skill:Skill)
       OPTIONAL MATCH (company:Company)-[:HIRES_FOR]->(role)
       RETURN role, count(DISTINCT skill) AS skillCount, count(DISTINCT company) AS companyCount
       ORDER BY role.title`,
    );
    return result.records.map(recordToRole);
  } finally {
    await session.close();
  }
}

export async function getRoleDetails(roleId) {
  requireDriver();
  const session = driver.session({ defaultAccessMode: 'READ' });

  try {
    const result = await session.run(
      `MATCH (role:Role {id: $roleId})
       OPTIONAL MATCH (role)-[:REQUIRES]->(skill:Skill)
       OPTIONAL MATCH (company:Company)-[:HIRES_FOR]->(role)
       OPTIONAL MATCH (resource:Resource)-[:TEACHES]->(skill)
       RETURN role,
              collect(DISTINCT skill { .id, .name, .category }) AS skills,
              collect(DISTINCT company { .id, .name, .industry }) AS companies,
              collect(DISTINCT resource { .id, .title, .url, .type }) AS resources`,
      { roleId },
    );

    if (result.records.length === 0) return null;
    const record = result.records[0];
    return {
      ...record.get('role').properties,
      skills: record.get('skills').filter(Boolean),
      companies: record.get('companies').filter(Boolean),
      resources: record.get('resources').filter(Boolean),
    };
  } finally {
    await session.close();
  }
}

// Two-hop graph traversal: Person -> HAS_SKILL -> Skill <- REQUIRES <- Role.
export async function getRecommendations(personId) {
  requireDriver();
  const session = driver.session({ defaultAccessMode: 'READ' });

  try {
    const result = await session.run(
      `MATCH (person:Person {id: $personId})-[:HAS_SKILL]->(owned:Skill)<-[:REQUIRES]-(role:Role)
       WITH role, collect(DISTINCT owned.name) AS matchedSkills
       MATCH (role)-[:REQUIRES]->(required:Skill)
       WITH role, matchedSkills, collect(DISTINCT required.name) AS requiredSkills
       WITH role, matchedSkills, requiredSkills,
            [skill IN requiredSkills WHERE NOT skill IN matchedSkills] AS missingSkills
       RETURN role { .id, .title, .summary, .level } AS role, matchedSkills, missingSkills,
              toFloat(size(matchedSkills)) / size(requiredSkills) AS matchScore
       ORDER BY matchScore DESC, size(missingSkills) ASC
       LIMIT 6`,
      { personId },
    );

    return result.records.map((record) => ({
      ...record.get('role'),
      matchedSkills: record.get('matchedSkills'),
      missingSkills: record.get('missingSkills'),
      matchScore: Math.round(record.get('matchScore') * 100),
    }));
  } finally {
    await session.close();
  }
}
