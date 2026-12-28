import {
  Client,
  Account,
  Teams,
  TablesDB,
  ID,
  Query,
  Permission,
  Role
} from 'appwrite';

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT;
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const databaseId = import.meta.env.VITE_APPWRITE_DATABASE_ID;

export const configured = Boolean(
  endpoint && projectId && databaseId && !databaseId.includes('YOUR_')
);

export const client = new Client()
  .setEndpoint(endpoint || 'https://fra.cloud.appwrite.io/v1')
  .setProject(projectId || '');

export const account = new Account(client);
export const teams = new Teams(client);
export const tablesDB = new TablesDB(client);

export const adminTeamId = '6b32806600296a83d7c7';

export const ids = {
  database: databaseId,
  profiles: import.meta.env.VITE_APPWRITE_PROFILES_TABLE_ID || 'profiles',
  articles: import.meta.env.VITE_APPWRITE_ARTICLES_TABLE_ID || 'articles',
  jobs: import.meta.env.VITE_APPWRITE_JOBS_TABLE_ID || 'jobs',
  services: import.meta.env.VITE_APPWRITE_SERVICES_TABLE_ID || 'services',
  contact: import.meta.env.VITE_APPWRITE_CONTACT_TABLE_ID || 'contact_messages',
  newsletter: import.meta.env.VITE_APPWRITE_NEWSLETTER_TABLE_ID || 'newsletter_subscribers',
};

export { ID, Query, Permission, Role };

export async function getCurrentUser() {
  try {
    return await account.get();
  } catch {
    return null;
  }
}

export async function isAdmin(user) {
  if (!user) return false;

  try {
    const result = await teams.listMemberships({
      teamId: adminTeamId
    });

    return result.memberships.some(
      membership =>
        membership.userId === user.$id &&
        membership.confirm === true
    );
  } catch (error) {
    console.warn('Admin membership check failed:', error.message);
    return false;
  }
}

export async function listPublished(tableId, limit = 12) {
  if (!configured) return [];

  try {
    const result = await tablesDB.listRows({
      databaseId: ids.database,
      tableId,
      queries: [
        Query.equal('status', ['published']),
        Query.orderDesc('created_at'),
        Query.limit(limit)
      ]
    });

    return result.rows || [];
  } catch (error) {
    console.warn('Could not load public rows:', error.message);
    return [];
  }
}