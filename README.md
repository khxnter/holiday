# Thailand holiday checklist

A web page that shows a checklist kept in a Google Sheet, hosted on GitHub Pages.

- `index.html` is the whole page. It reads the sheet directly.
- `apps-script/Code.gs` runs in Google and saves changes made on the page back to the sheet.

The sheet must stay shared as **Anyone with the link: Viewer**. The page is public, so don't put passport or card numbers in the sheet.

## Turn on saving

Until this is done, the page is view only and you tick items in the sheet.

1. In the Google Sheet, choose **Extensions > Apps Script**. Replace everything in `Code.gs` with `apps-script/Code.gs` and save.
2. Open **Project Settings** (the gear icon). Under **Script properties**, add a property called `PASSCODE` with a long passcode you haven't used elsewhere.
3. Choose **Deploy > New deployment**, click the gear icon and pick **Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**, then deploy and approve access. The passcode is what stops other people from making changes.
4. Copy the web app URL into `SAVE_URL` near the top of the script in `index.html`, then commit and push.

The page asks for the passcode the first time you change something on each device. Never put the passcode in this repo.

After changing `Code.gs`, paste it in again and use **Deploy > Manage deployments > Edit > New version** to keep the same URL.

## Editing the sheet

You can add, edit and move rows in the sheet. Keep the columns in the same order and leave the hidden ID column alone. Kieran and Jon each have their own tick column.
