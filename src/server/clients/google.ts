import 'dotenv/config';
const { OAuth2Client } = require('google-auth-library');
const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URL } = process.env;

/** LUODAAN GOOGLEN OAUTH2CLIENT */
export const createOauth2Client = () => {
  // VARMISTETAAN YMPÄRISTÖMUUTTUJAT
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URL) {
    throw new Error('Virhe ympäristömuuttujien kansssa');
  }
  // LUODAAN OAUTH2CLIENT
  return new OAuth2Client(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URL);
};
