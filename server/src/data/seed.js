import 'dotenv/config';
import { driver, verifyDatabaseConnection } from '../config/database.js';

const skills = [
  ['skill-js', 'JavaScript', 'Programming'],
  ['skill-ts', 'TypeScript', 'Programming'],
  ['skill-react', 'React', 'Frontend'],
  ['skill-node', 'Node.js', 'Backend'],
  ['skill-express', 'Express', 'Backend'],
  ['skill-cypher', 'Cypher', 'Data'],
  ['skill-graphs', 'Graph Data Modeling', 'Data'],
  ['skill-sql', 'SQL', 'Data'],
  ['skill-python', 'Python', 'Programming'],
  ['skill-docker', 'Docker', 'DevOps'],
  ['skill-git', 'Git', 'Collaboration'],
  ['skill-figma', 'Figma', 'Design'],
].map(([id, name, category]) => ({ id, name, category }));

const roles = [
  { id: 'role-fullstack', title: 'Full-Stack Developer', level: 'Mid-level', summary: 'Build polished product features from React interfaces to reliable APIs.' },
  { id: 'role-data', title: 'Data Engineer', level: 'Mid-level', summary: 'Design dependable data systems that make information easy to use.' },
  { id: 'role-graph', title: 'Graph Database Developer', level: 'Specialist', summary: 'Model connected data and build applications powered by graph traversals.' },
  { id: 'role-product', title: 'Product Engineer', level: 'Mid-level', summary: 'Combine engineering judgment and product thinking to solve customer problems.' },
];

const companies = [
  { id: 'company-wexa', name: 'Wexa AI', industry: 'Artificial Intelligence' },
  { id: 'company-arc', name: 'Arc Systems', industry: 'Developer Tools' },
  { id: 'company-loom', name: 'Loom Labs', industry: 'Analytics' },
];

const resources = [
  { id: 'resource-react', title: 'React Patterns for Product Teams', type: 'Course', url: 'https://react.dev/learn' },
  { id: 'resource-node', title: 'Node.js Architecture Guide', type: 'Guide', url: 'https://nodejs.org/en/learn' },
  { id: 'resource-graph', title: 'Graph Modeling Fundamentals', type: 'Course', url: 'https://neo4j.com/developer/graph-data-modeling/' },
  { id: 'resource-cypher', title: 'Cypher Query Language', type: 'Reference', url: 'https://neo4j.com/docs/cypher-manual/current/' },
];

const roleSkills = [
  ['role-fullstack', 'skill-js'], ['role-fullstack', 'skill-ts'], ['role-fullstack', 'skill-react'], ['role-fullstack', 'skill-node'], ['role-fullstack', 'skill-express'], ['role-fullstack', 'skill-git'],
  ['role-data', 'skill-python'], ['role-data', 'skill-sql'], ['role-data', 'skill-docker'], ['role-data', 'skill-git'],
  ['role-graph', 'skill-js'], ['role-graph', 'skill-node'], ['role-graph', 'skill-cypher'], ['role-graph', 'skill-graphs'], ['role-graph', 'skill-docker'],
  ['role-product', 'skill-react'], ['role-product', 'skill-node'], ['role-product', 'skill-figma'], ['role-product', 'skill-git'],
].map(([roleId, skillId]) => ({ roleId, skillId }));

const hiring = [
  ['company-wexa', 'role-graph'], ['company-wexa', 'role-fullstack'], ['company-arc', 'role-fullstack'], ['company-arc', 'role-product'], ['company-loom', 'role-data'],
].map(([companyId, roleId]) => ({ companyId, roleId }));

const teaching = [
  ['resource-react', 'skill-react'], ['resource-react', 'skill-ts'], ['resource-node', 'skill-node'], ['resource-node', 'skill-express'],
  ['resource-graph', 'skill-graphs'], ['resource-graph', 'skill-cypher'], ['resource-cypher', 'skill-cypher'],
].map(([resourceId, skillId]) => ({ resourceId, skillId }));

const person = { id: 'person-maya', name: 'Maya Patel', headline: 'Aspiring graph application developer' };
const personSkills = ['skill-js', 'skill-react', 'skill-node', 'skill-express', 'skill-git'].map((skillId) => ({ personId: person.id, skillId }));

async function runSeed() {
  await verifyDatabaseConnection();
  const session = driver.session({ defaultAccessMode: 'WRITE' });

  try {
    await session.executeWrite(async (tx) => {
      await tx.run('UNWIND $items AS item MERGE (n:Skill {id: item.id}) SET n += item', { items: skills });
      await tx.run('UNWIND $items AS item MERGE (n:Role {id: item.id}) SET n += item', { items: roles });
      await tx.run('UNWIND $items AS item MERGE (n:Company {id: item.id}) SET n += item', { items: companies });
      await tx.run('UNWIND $items AS item MERGE (n:Resource {id: item.id}) SET n += item', { items: resources });
      await tx.run('MERGE (person:Person {id: $person.id}) SET person += $person', { person });
      await tx.run(
        'UNWIND $items AS item MATCH (role:Role {id: item.roleId}), (skill:Skill {id: item.skillId}) MERGE (role)-[:REQUIRES]->(skill)',
        { items: roleSkills },
      );
      await tx.run(
        'UNWIND $items AS item MATCH (company:Company {id: item.companyId}), (role:Role {id: item.roleId}) MERGE (company)-[:HIRES_FOR]->(role)',
        { items: hiring },
      );
      await tx.run(
        'UNWIND $items AS item MATCH (resource:Resource {id: item.resourceId}), (skill:Skill {id: item.skillId}) MERGE (resource)-[:TEACHES]->(skill)',
        { items: teaching },
      );
      await tx.run(
        'UNWIND $items AS item MATCH (person:Person {id: item.personId}), (skill:Skill {id: item.skillId}) MERGE (person)-[:HAS_SKILL]->(skill)',
        { items: personSkills },
      );
    });
    console.log('Seed complete: Career Atlas graph is ready.');
  } finally {
    await session.close();
    await driver.close();
  }
}

runSeed().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exitCode = 1;
});
