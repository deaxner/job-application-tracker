# Job Application Tracker

Chrome extension for tracking job applications without losing follow-ups, notes, or momentum.

## Features

- Save the current job listing from the active browser tab
- Track application status: `saved`, `applied`, `interview`, `offer`, `rejected`
- Store notes per job
- Set reminders for follow-ups
- Manage everything from an extension dashboard
- Local-first storage with Chrome `storage.local`

## Structure

- `manifest.json`: Chrome extension manifest
- `src/popup.html`: quick-save popup UI
- `src/dashboard.html`: full tracking dashboard
- `src/popup.js`: popup interaction logic
- `src/dashboard.js`: dashboard rendering and editing
- `src/storage.js`: shared storage and reminder helpers
- `src/background.js`: alarms and notifications
- `src/styles.css`: shared styling

## Install Locally

1. Open `chrome://extensions`
2. Enable `Developer mode`
3. Click `Load unpacked`
4. Select this repository folder

## Usage

1. Open a job post in Chrome
2. Click the extension
3. Review the prefilled title/company
4. Add notes or a reminder
5. Save the job
6. Open the tracker dashboard to update status and follow-ups

## Data Model

Each saved application stores:

- `id`
- `title`
- `company`
- `url`
- `source`
- `status`
- `notes`
- `reminderAt`
- `createdAt`
- `updatedAt`

## Notes

- This MVP stores data locally in the browser profile
- No backend is required
- Reminder notifications use Chrome alarms and notifications

