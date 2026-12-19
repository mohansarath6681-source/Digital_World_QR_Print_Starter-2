DIGITAL WORLD QR PRINT — STARTER PROJECT

WHAT THIS DOES
- Customer opens the website and submits a PDF/JPG/PNG print request.
- Customer sees the supplied PhonePe QR and can enter UTR / attach payment screenshot.
- Orders and uploaded files are saved to Google Sheets and Google Drive.
- Admin can view orders, open documents, and update status.

IMPORTANT
- This is a starter version. Payment is NOT automatically verified. Check PhonePe transaction in your PhonePe Business/merchant app before marking payment accepted.
- Default admin password: ChangeMe@123. Change it before sharing the public link.
- Files are limited to 12 MB each in this starter version.
- Page count and rates are entered by the customer; verify them before printing.
- Google Apps Script quotas and file permissions apply.

INSTALL (Windows 10)
1. Sign in to the Google account that will own the shop's files.
2. Open https://script.google.com and choose New project.
3. Replace Code.gs with the contents of Code.gs from this ZIP.
4. Click + next to Files, choose HTML, name it Index, and paste Index.html.
5. Save the project.
6. In the function dropdown choose setup and click Run. Approve Google's permissions.
7. In Code.gs, run setAdminPassword once only if you want to set a new password:
   setAdminPassword('YourNewStrongPassword')
   Replace the sample with a password of your choice. Do not share it.
8. Deploy > New deployment > Select type (gear) > Web app.
9. Execute as: Me. Who has access: Anyone. Click Deploy and authorize if asked.
10. Copy the Web app URL. Open it on a phone to test a customer order.
11. Open Admin Panel on the website and sign in with your new password.

PHONEPE
The supplied PhonePe QR image is included in the customer page. Before going live, scan it with a second phone and verify that it opens the correct recipient. Do not assume payment succeeded based only on a screenshot.

DATA
Orders spreadsheet and uploaded files are created in the Google account's Drive by setup().
