const express = require('express');
const { google } = require('googleapis');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();  // Load environment variables from .env

const app = express();
const port = 3000;

const SCOPES = ['https://www.googleapis.com/auth/drive'];
const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI, MONDAY_API_KEY } = process.env;

const oauth2Client = new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI
);

// Redirect user to Google's OAuth 2.0 consent page
app.get('/auth/google', (req, res) => {
    const authUrl = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: SCOPES,
    });
    res.redirect(authUrl);
});

// OAuth2 callback handler
app.get('/oauth2callback', (req, res) => {
    const code = req.query.code;
    oauth2Client.getToken(code, (err, tokens) => {
        if (err) return res.send('Error while trying to retrieve access token');
        oauth2Client.setCredentials(tokens);
        fs.writeFileSync('token.json', JSON.stringify(tokens));  // Save token for later use
        res.send('Authentication successful! You can now close this window.');
    });
});

// A sample route to list files from Google Drive
app.get('/list-files', async (req, res) => {
    const drive = google.drive({ version: 'v3', auth: oauth2Client });
    try {
        const response = await drive.files.list({
            pageSize: 10,
            fields: 'files(id, name)',
        });
        res.json(response.data.files);
    } catch (err) {
        res.status(500).send('Error retrieving files');
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});