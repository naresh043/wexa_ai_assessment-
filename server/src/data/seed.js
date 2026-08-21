import 'dotenv/config';
import { driver, verifyDatabaseConnection } from '../config/database.js';

const skills = [
  // Programming
  ["skill-js", "JavaScript", "Programming"],
  ["skill-ts", "TypeScript", "Programming"],
  ["skill-python", "Python", "Programming"],
  ["skill-java", "Java", "Programming"],
  ["skill-cpp", "C++", "Programming"],

  // Frontend
  ["skill-react", "React", "Frontend"],
  ["skill-nextjs", "Next.js", "Frontend"],
  ["skill-html", "HTML5", "Frontend"],
  ["skill-css", "CSS3", "Frontend"],
  ["skill-tailwind", "Tailwind CSS", "Frontend"],
  ["skill-redux", "Redux Toolkit", "Frontend"],

  // Backend
  ["skill-node", "Node.js", "Backend"],
  ["skill-express", "Express.js", "Backend"],
  ["skill-rest", "REST APIs", "Backend"],
  ["skill-auth", "Authentication & Authorization", "Backend"],
  ["skill-mongodb", "MongoDB", "Database"],
  ["skill-sql", "SQL", "Database"],

  // Data
  ["skill-cypher", "Cypher", "Data"],
  ["skill-graphs", "Graph Data Modeling", "Data"],
  ["skill-neo4j", "Neo4j", "Data"],
  ["skill-data-modeling", "Data Modeling", "Data"],
  ["skill-pandas", "Pandas", "Data"],
  ["skill-data-analysis", "Data Analysis", "Data"],

  // DevOps
  ["skill-git", "Git", "Collaboration"],
  ["skill-github", "GitHub", "Collaboration"],
  ["skill-docker", "Docker", "DevOps"],
  ["skill-aws", "AWS", "Cloud"],
  ["skill-ci-cd", "CI/CD", "DevOps"],
  ["skill-linux", "Linux", "DevOps"],

  // Design
  ["skill-figma", "Figma", "Design"],
  ["skill-uiux", "UI/UX Design", "Design"],

  // Soft skills
  ["skill-communication", "Communication", "Soft Skills"],
  ["skill-problem-solving", "Problem Solving", "Soft Skills"],
].map(([id, name, category]) => ({ id, name, category }));

const roles = [
  {
    id: "role-frontend",
    title: "Frontend Developer",
    level: "Entry-level",
    summary:
      "Build responsive and interactive user interfaces using modern frontend technologies.",
  },
  {
    id: "role-react",
    title: "React Developer",
    level: "Entry-level",
    summary:
      "Develop scalable React applications with reusable components and modern state management.",
  },
  {
    id: "role-fullstack",
    title: "Full-Stack Developer",
    level: "Mid-level",
    summary:
      "Build complete web applications from React interfaces to reliable backend APIs.",
  },
  {
    id: "role-backend",
    title: "Backend Developer",
    level: "Mid-level",
    summary:
      "Design APIs, authentication systems, and scalable backend services.",
  },
  {
    id: "role-data",
    title: "Data Engineer",
    level: "Mid-level",
    summary:
      "Build reliable data pipelines and systems for processing and analyzing information.",
  },
  {
    id: "role-data-analyst",
    title: "Data Analyst",
    level: "Entry-level",
    summary:
      "Transform business data into useful insights using analysis and visualization.",
  },
  {
    id: "role-graph",
    title: "Graph Database Developer",
    level: "Specialist",
    summary:
      "Model connected data and build applications powered by graph databases.",
  },
  {
    id: "role-product",
    title: "Product Engineer",
    level: "Mid-level",
    summary:
      "Combine engineering and product thinking to solve customer problems.",
  },
  {
    id: "role-devops",
    title: "DevOps Engineer",
    level: "Mid-level",
    summary:
      "Automate deployments, infrastructure, and software delivery pipelines.",
  },
  {
    id: "role-cloud",
    title: "Cloud Engineer",
    level: "Mid-level",
    summary: "Design and maintain scalable cloud infrastructure and services.",
  },
];

const companies = [
  {
    id: "company-wexa",
    name: "Wexa AI",
    industry: "Artificial Intelligence",
  },
  {
    id: "company-arc",
    name: "Arc Systems",
    industry: "Developer Tools",
  },
  {
    id: "company-loom",
    name: "Loom Labs",
    industry: "Analytics",
  },
  {
    id: "company-nova",
    name: "Nova Technologies",
    industry: "SaaS",
  },
  {
    id: "company-cloudworks",
    name: "CloudWorks",
    industry: "Cloud Computing",
  },
  {
    id: "company-databridge",
    name: "DataBridge",
    industry: "Data Engineering",
  },
  {
    id: "company-techflow",
    name: "TechFlow Solutions",
    industry: "Software Development",
  },
];

const resources = [
  {
    id: "resource-react",
    title: "React Learn",
    type: "Course",
    url: "https://react.dev/learn",
  },
  {
    id: "resource-node",
    title: "Node.js Learn",
    type: "Guide",
    url: "https://nodejs.org/en/learn",
  },
  {
    id: "resource-graph",
    title: "Graph Data Modeling",
    type: "Course",
    url: "https://neo4j.com/developer/graph-data-modeling/",
  },
  {
    id: "resource-cypher",
    title: "Cypher Query Language",
    type: "Reference",
    url: "https://neo4j.com/docs/cypher-manual/current/",
  },
  {
    id: "resource-typescript",
    title: "TypeScript Handbook",
    type: "Documentation",
    url: "https://www.typescriptlang.org/docs/",
  },
  {
    id: "resource-docker",
    title: "Docker Get Started",
    type: "Guide",
    url: "https://docs.docker.com/get-started/",
  },
  {
    id: "resource-git",
    title: "Git Documentation",
    type: "Documentation",
    url: "https://git-scm.com/doc",
  },
  {
    id: "resource-aws",
    title: "AWS Cloud Fundamentals",
    type: "Course",
    url: "https://aws.amazon.com/training/",
  },
  {
    id: "resource-python",
    title: "Python Tutorial",
    type: "Course",
    url: "https://docs.python.org/3/tutorial/",
  },
  {
    id: "resource-sql",
    title: "SQL Tutorial",
    type: "Course",
    url: "https://www.w3schools.com/sql/",
  },
];

const roleSkills = [
  // Frontend Developer
  ["role-frontend", "skill-html"],
  ["role-frontend", "skill-css"],
  ["role-frontend", "skill-js"],
  ["role-frontend", "skill-react"],
  ["role-frontend", "skill-git"],
  ["role-frontend", "skill-github"],
  ["role-frontend", "skill-tailwind"],
  ["role-frontend", "skill-figma"],

  // React Developer
  ["role-react", "skill-js"],
  ["role-react", "skill-ts"],
  ["role-react", "skill-react"],
  ["role-react", "skill-redux"],
  ["role-react", "skill-rest"],
  ["role-react", "skill-git"],
  ["role-react", "skill-github"],
  ["role-react", "skill-tailwind"],

  // Full Stack
  ["role-fullstack", "skill-js"],
  ["role-fullstack", "skill-ts"],
  ["role-fullstack", "skill-react"],
  ["role-fullstack", "skill-redux"],
  ["role-fullstack", "skill-node"],
  ["role-fullstack", "skill-express"],
  ["role-fullstack", "skill-rest"],
  ["role-fullstack", "skill-mongodb"],
  ["role-fullstack", "skill-git"],
  ["role-fullstack", "skill-docker"],

  // Backend
  ["role-backend", "skill-js"],
  ["role-backend", "skill-node"],
  ["role-backend", "skill-express"],
  ["role-backend", "skill-rest"],
  ["role-backend", "skill-auth"],
  ["role-backend", "skill-mongodb"],
  ["role-backend", "skill-sql"],
  ["role-backend", "skill-docker"],
  ["role-backend", "skill-git"],

  // Data Engineer
  ["role-data", "skill-python"],
  ["role-data", "skill-sql"],
  ["role-data", "skill-pandas"],
  ["role-data", "skill-data-modeling"],
  ["role-data", "skill-docker"],
  ["role-data", "skill-aws"],
  ["role-data", "skill-git"],

  // Data Analyst
  ["role-data-analyst", "skill-python"],
  ["role-data-analyst", "skill-sql"],
  ["role-data-analyst", "skill-pandas"],
  ["role-data-analyst", "skill-data-analysis"],
  ["role-data-analyst", "skill-problem-solving"],
  ["role-data-analyst", "skill-communication"],

  // Graph Database Developer
  ["role-graph", "skill-js"],
  ["role-graph", "skill-node"],
  ["role-graph", "skill-cypher"],
  ["role-graph", "skill-graphs"],
  ["role-graph", "skill-neo4j"],
  ["role-graph", "skill-data-modeling"],
  ["role-graph", "skill-docker"],
  ["role-graph", "skill-git"],

  // Product Engineer
  ["role-product", "skill-js"],
  ["role-product", "skill-react"],
  ["role-product", "skill-node"],
  ["role-product", "skill-rest"],
  ["role-product", "skill-figma"],
  ["role-product", "skill-uiux"],
  ["role-product", "skill-git"],
  ["role-product", "skill-communication"],

  // DevOps
  ["role-devops", "skill-linux"],
  ["role-devops", "skill-docker"],
  ["role-devops", "skill-aws"],
  ["role-devops", "skill-ci-cd"],
  ["role-devops", "skill-git"],
  ["role-devops", "skill-github"],

  // Cloud Engineer
  ["role-cloud", "skill-aws"],
  ["role-cloud", "skill-docker"],
  ["role-cloud", "skill-ci-cd"],
  ["role-cloud", "skill-linux"],
  ["role-cloud", "skill-git"],
].map(([roleId, skillId]) => ({ roleId, skillId }));

const hiring = [
  ["company-wexa", "role-graph"],
  ["company-wexa", "role-fullstack"],
  ["company-wexa", "role-react"],

  ["company-arc", "role-fullstack"],
  ["company-arc", "role-product"],
  ["company-arc", "role-backend"],

  ["company-loom", "role-data"],
  ["company-loom", "role-data-analyst"],

  ["company-nova", "role-frontend"],
  ["company-nova", "role-react"],
  ["company-nova", "role-fullstack"],

  ["company-cloudworks", "role-devops"],
  ["company-cloudworks", "role-cloud"],

  ["company-databridge", "role-data"],
  ["company-databridge", "role-data-analyst"],
  ["company-databridge", "role-graph"],

  ["company-techflow", "role-backend"],
  ["company-techflow", "role-fullstack"],
].map(([companyId, roleId]) => ({ companyId, roleId }));

const teaching = [
  ["resource-react", "skill-react"],
  ["resource-react", "skill-ts"],
  ["resource-react", "skill-redux"],

  ["resource-node", "skill-node"],
  ["resource-node", "skill-express"],
  ["resource-node", "skill-rest"],

  ["resource-graph", "skill-graphs"],
  ["resource-graph", "skill-cypher"],
  ["resource-graph", "skill-data-modeling"],

  ["resource-cypher", "skill-cypher"],
  ["resource-cypher", "skill-neo4j"],

  ["resource-typescript", "skill-ts"],

  ["resource-docker", "skill-docker"],

  ["resource-git", "skill-git"],
  ["resource-git", "skill-github"],

  ["resource-aws", "skill-aws"],

  ["resource-python", "skill-python"],
  ["resource-python", "skill-pandas"],

  ["resource-sql", "skill-sql"],
].map(([resourceId, skillId]) => ({ resourceId, skillId }));

const person = {
  id: "person-maya",
  name: "Maya Patel",
  headline: "Aspiring full-stack and graph application developer",
};

const personSkills = [
  "skill-js",
  "skill-react",
  "skill-node",
  "skill-express",
  "skill-git",
  "skill-github",
].map((skillId) => ({
  personId: person.id,
  skillId,
}));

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
      await tx.run('UNWIND $items AS item MATCH (role:Role {id: item.roleId}), (skill:Skill {id: item.skillId}) MERGE (role)-[:REQUIRES]->(skill)', { items: roleSkills });
      await tx.run('UNWIND $items AS item MATCH (company:Company {id: item.companyId}), (role:Role {id: item.roleId}) MERGE (company)-[:HIRES_FOR]->(role)', { items: hiring });
      await tx.run('UNWIND $items AS item MATCH (resource:Resource {id: item.resourceId}), (skill:Skill {id: item.skillId}) MERGE (resource)-[:TEACHES]->(skill)', { items: teaching });
      await tx.run('UNWIND $items AS item MATCH (person:Person {id: item.personId}), (skill:Skill {id: item.skillId}) MERGE (person)-[:HAS_SKILL]->(skill)', { items: personSkills });
    });
    console.log(`Seed complete: ${skills.length} skills, ${roles.length} roles, ${companies.length} companies, and ${resources.length} resources loaded.`);
  } finally {
    await session.close();
    await driver.close();
  }
}

runSeed().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exitCode = 1;
});
