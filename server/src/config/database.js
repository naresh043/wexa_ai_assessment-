import neo4j from 'neo4j-driver';
import 'dotenv/config';

const { COGNODB_URI, COGNODB_USERNAME, COGNODB_PASSWORD } = process.env;

export const isDatabaseConfigured = Boolean(
  COGNODB_URI && COGNODB_USERNAME && COGNODB_PASSWORD,
);

export const driver = isDatabaseConfigured
  ? neo4j.driver(
      COGNODB_URI,
      neo4j.auth.basic(COGNODB_USERNAME, COGNODB_PASSWORD),
    )
  : null;

export async function verifyDatabaseConnection() {
  if (!driver) {
    throw new Error('Database credentials are not configured. Add them to server/.env.');
  }

  await driver.verifyConnectivity();
}
