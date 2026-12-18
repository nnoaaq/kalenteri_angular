import 'dotenv/config';
import { Router } from 'express';
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { createDynamoDBClient } from '../clients/dynamodb';
import { createOauth2Client } from '../clients/google';
import co from '@angular/common/locales/co';

const AWS_DYNAMODB_TABLE_NAME = process.env['AWS_DYNAMODB_TABLE_NAME'];

export const authRouter = Router();

authRouter.get('/session', async (req, res) => {
  try {
    // SISÄÄNKIRJAUTUMISEN TILA
    let isAuthenticated = false;
    // ETSITÄÄN SESSIONID KEKSEISTÄ
    const sessionId = req.cookies?.['sessionId'];
    if (sessionId) {
      // TARKISTETAAN TIETOKANNASTA ONKO SESSION OLEMASSA JA VOIMASSA
      const database = createDynamoDBClient();
      const result = await database.send(
        new GetCommand({
          TableName: AWS_DYNAMODB_TABLE_NAME,
          Key: {
            sessionId: sessionId,
          },
        }),
      );
      const databaseSession = result.Item;
      if (databaseSession) {
        const expiresAt = databaseSession['expiresAt'];
        if (expiresAt) {
          if (expiresAt >= Math.floor(Date.now() / 1000)) {
            isAuthenticated = true;
          }
        }
      }
    }
    return res.status(200).json({ isAuthenticated });
  } catch (error) {
    return res.status(400).json({
      error: error,
    });
  }
});
authRouter.post('/url', async (req, res) => {
  try {
    // TARKISTETAAN YMPÄRISTÖMUUTTUJAT
    if (!AWS_DYNAMODB_TABLE_NAME) throw new Error('Virhe ympäristömuuttujien kanssa');
    // LUODAAN OAUTH2CLIENT
    const oauth2Client = createOauth2Client();
    // ANNETTAVAT OIKEUDET _SCOPES_
    // https://www.googleapis.com/auth/calendar.events --- View and edit events on all your calendars.
    // https://www.googleapis.com/auth/calendar.calendarlist.readonly --- See the list of Google calendars you're subscribed to.
    const scopes = [
      'https://www.googleapis.com/auth/calendar.events',
      'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
    ];
    // LUODAAN KIRJAUTUMISLINKKI
    const url = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
    });
    // PALAUTETAAN LINKKI
    return res.status(200).json({ url });
  } catch (error) {
    return res.status(400).json({
      error: error,
    });
  }
});
authRouter.get('/callback', async (req, res) => {
  try {
    // TARKISTETAAN YMPÄRISTÖMUUTTUJAT
    if (!AWS_DYNAMODB_TABLE_NAME) throw new Error('Virhe ympäristömuuttujien kanssa');
    // QUERY-PARAMETREISTÄ CODE JOKA "VAIHDETAAN" ACCESS_TOKENIKSI
    const { code } = req.query;
    console.log(code);
    if (!code) throw new Error('Kriittinen koodi kadonnut matkalla.');
    // LUODAAN DYNAMODBCLIENT
    const database = createDynamoDBClient();
    // LUODAAN OAUTH2CLIENT
    const oauth2Client = createOauth2Client();
    //  SUORITETAAN VAIHTO
    const { tokens } = await oauth2Client.getToken(code);
    // TALLENNETAAN TOKENIT TIETOKANTAAN
    const sessionId = crypto.randomUUID();
    await database.send(
      new PutCommand({
        TableName: AWS_DYNAMODB_TABLE_NAME,
        Item: {
          sessionId: sessionId,
          expiresAt: Math.floor(Date.now() / 1000) + 60 * 55, // 55 min nykyhetkestä, GOOGLEN TOKENI VOIMASSA 1H ELI OTETAAN VARMAN PÄÄLLE
          tokens: tokens,
        },
      }),
    );
    res.cookie('sessionId', sessionId, {
      sameSite: 'lax',
      secure: true,
      httpOnly: true,
      maxAge: 55 * 50 * 1000, // 55 min
    });
    return res.redirect('/');
  } catch (error) {
    return res.status(400).json({
      error: error,
    });
  }
});
