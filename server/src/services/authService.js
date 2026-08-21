import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { driver } from '../config/database.js';

const jwtSecret = process.env.JWT_SECRET || 'career-atlas-development-only-secret';

function unavailable() {
  if (driver) return;
  const error = new Error('The database is not configured yet.');
  error.statusCode = 503;
  throw error;
}

function tokenFor(user) {
  return jwt.sign({ userId: user.id, personId: user.personId }, jwtSecret, { expiresIn: '7d' });
}

export async function signUp({ name, email, password, skillIds }) {
  unavailable();
  const session = driver.session({ defaultAccessMode: 'WRITE' });
  const normalizedEmail = email.trim().toLowerCase();
  const userId = `user-${randomUUID()}`;
  const personId = `person-${randomUUID()}`;

  try {
    const existing = await session.run('MATCH (user:User {email: $email}) RETURN user LIMIT 1', { email: normalizedEmail });
    if (existing.records.length) {
      const error = new Error('An account already exists for this email address.');
      error.statusCode = 409;
      throw error;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await session.executeWrite(async (tx) => {
      await tx.run(
        `CREATE (user:User {id: $userId, email: $email, passwordHash: $passwordHash, createdAt: datetime()})
         CREATE (user)-[:OWNS_PROFILE]->(person:Person {id: $personId, name: $name, headline: 'Career explorer'})`,
        { userId, personId, name: name.trim(), email: normalizedEmail, passwordHash },
      );
      await tx.run(
        `UNWIND $skillIds AS skillId
         MATCH (person:Person {id: $personId}), (skill:Skill {id: skillId})
         MERGE (person)-[:HAS_SKILL]->(skill)`,
        { personId, skillIds },
      );
    });

    const user = { id: userId, personId, name: name.trim(), email: normalizedEmail };
    return { token: tokenFor(user), user };
  } finally {
    await session.close();
  }
}

export async function signIn({ email, password }) {
  unavailable();
  const session = driver.session({ defaultAccessMode: 'READ' });
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const result = await session.run(
      `MATCH (user:User {email: $email})-[:OWNS_PROFILE]->(person:Person)
       RETURN user.id AS id, user.email AS email, user.passwordHash AS passwordHash,
              person.id AS personId, person.name AS name`,
      { email: normalizedEmail },
    );
    if (!result.records.length || !(await bcrypt.compare(password, result.records[0].get('passwordHash')))) {
      const error = new Error('Incorrect email or password.');
      error.statusCode = 401;
      throw error;
    }
    const record = result.records[0];
    const user = { id: record.get('id'), personId: record.get('personId'), name: record.get('name'), email: record.get('email') };
    return { token: tokenFor(user), user };
  } finally {
    await session.close();
  }
}
