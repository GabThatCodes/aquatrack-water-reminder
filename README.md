# AquaTrack — Static Smart Water Intake Reminder

A student-friendly water-habit tracker built with **HTML, CSS, and JavaScript**. It can be hosted free using GitHub Pages.

## Included features
- Participant profile: participant ID, name, age, grade level, optional sex, personal daily goal, and study dates.
- Quick water logging (150, 250, 350, 500 ml) and custom amounts.
- Daily progress, recent entries, seven-day activity chart, and history.
- Personal habit streak based on logging at least once on a day. A missed day resets the consecutive-day count; it is not a health score.
- Optional daily tasks and milestone badges.
- Customizable reminder start/end times and interval.
- Browser notifications when permission is granted and the page is open.
- CSV export and JSON backup/import for records stored in the current browser.
- Responsive layout for phones, tablets, and computers.

## Important limitations for a research deployment
This is a **static client-side website**. It has no server, database, secure login, or shared admin dashboard.
- Each student's data is saved in that student's browser using `localStorage`. It does not automatically reach the researcher.
- A CSV export is created on the participant's device. Participants would need to submit it through a school-approved secure collection method.
- Do not use a shared public computer for participant records. Clearing browser data can erase them.
- No password field is provided because a password stored in browser JavaScript/local storage would not provide secure authentication.
- Browser reminders run while the page remains open. Browsers may suspend timers in background tabs; reminders are not guaranteed when the site is closed or the device sleeps.
- A true central admin dashboard, cross-student ranking, secure accounts, and dependable background push notifications require a backend or an approved data-collection platform.
- Do not publish identifiable participant exports in a public GitHub repository. Follow school research ethics, privacy rules, and required parent/guardian consent and student assent procedures.

## Run locally
1. Download and extract the ZIP.
2. Open `index.html` in a modern browser (Chrome, Edge, Firefox, or Safari).
3. Open **My profile** and enter the participant details.
4. Set a personal goal appropriate to the participant and approved research protocol.
5. Open **Reminders**, allow browser notifications, set the schedule, and save.
6. Use **Log water** to record actual intake. Check **Tasks & rewards** and **My history** for progress.
7. Use **Research export** to download a CSV or JSON backup.

For the most consistent notification behavior and browser permission prompts, run the site through GitHub Pages or a local development server rather than opening it as a `file://` page.

## Publish using GitHub Pages
1. Sign in at https://github.com/.
2. Click **New repository**. Give it a name such as `aquatrack-water-reminder`.
3. Choose **Public** if you want GitHub Pages on the free plan, then create the repository.
4. Extract this ZIP on your computer.
5. In the repository, click **Add file → Upload files**.
6. Upload `index.html`, the `assets` folder, and `README.md` (upload the files/folder contents; keep `assets/style.css` and `assets/app.js` in the `assets` folder).
7. Commit the upload to the `main` branch.
8. Open **Settings → Pages**.
9. Under **Build and deployment**, choose **Deploy from a branch**.
10. Select branch **main** and folder **/(root)**, then click **Save**.
11. Wait for GitHub to publish the site. The Pages panel will show the public website URL, usually `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.
12. Open that URL on a phone and computer to test the site.

## Updating the website
Edit the files locally, then upload the changed files to the same repository and commit. GitHub Pages will publish the update.

## Health and safety note
The goal is a personal tracking preference, not a universal medical requirement. Hydration needs differ by age, activity, climate, and health. Participants should not force fluids to meet a score or compete to drink the most. Follow school-approved research guidance and consult a qualified health professional for individual fluid recommendations.
