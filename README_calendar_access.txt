EIL PSU LEAVE PLANNER - VERCEL ACCESS-CODE SETUP

USER FLOW
1. On first opening, the Calendar Access screen asks for a code.
2. The server checks the code and returns only that site's holiday data.
3. After login, the header dropdown lists all site names.
4. Selecting another site opens a native browser prompt for that site's code.
5. If the code is wrong or belongs to a different site, the dropdown returns to the current site and an alert says:
   "Not authorized to access this calendar."
6. Only the authorized site's private JSON file is read and returned.

FILES
- index.html: original planner UI plus access flow; the planner UI itself is unchanged
- sites.json: public site names only; no calendar IDs, holiday data, or access codes
- api/calendar.js: server-side access-code verification
- private-calendars/*.json: per-site holiday files; direct web access is blocked by vercel.json
- .env.example: example format for the secret configuration

VERCEL ENVIRONMENT VARIABLE
Create one Environment Variable:
  CALENDAR_ACCESS_CONFIG

Its value must be a JSON array. Example:
[
  {
    "code": "YOUR_PRIVATE_EI_CODE",
    "siteId": "ei-bhawan-101",
    "siteName": "EI Bhawan (101)",
    "file": "ei-bhawan-101.json"
  },
  {
    "code": "YOUR_PRIVATE_FRIEND_CODE",
    "siteId": "friend-site",
    "siteName": "Friend's Site (replace name)",
    "file": "friend-site.json"
  }
]

Paste the JSON as the value in Vercel > Project > Settings > Environment Variables.
Select Production (and Preview if required), save, then redeploy.
Do not put real codes in GitHub or in the HTML.

LOCAL DEVELOPMENT
1. Install Node.js.
2. Install Vercel CLI: npm install -g vercel
3. Copy .env.example to .env.local and replace the sample values with a valid JSON array.
4. Run: vercel dev

ADDING A SITE
1. Add only the display name to sites.json:
   { "name": "New Site Name" }
2. Add private-calendars/new-site-id.json:
   {
     "year": 2027,
     "siteId": "new-site-id",
     "siteName": "New Site Name",
     "holidays": {
       "2027-01-26": { "type": "CH", "name": "Republic Day" }
     }
   }
3. Add another object to CALENDAR_ACCESS_CONFIG in Vercel with a unique code, siteId, siteName and file.
4. Redeploy.

SECURITY NOTES
- Site names are public because they must appear in the dropdown.
- Calendar IDs, filenames and access codes are stored together in the Vercel environment variable, not in the frontend or public site list.
- The browser receives a site's internal ID and holiday data only after successful authorization.
- The private JSON files are blocked from direct URL access by vercel.json.
- This is shared-code access control, not individual user accounts. Anyone who has a site's code can access that site's calendar.
