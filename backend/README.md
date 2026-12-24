# Backend

Run from this folder:

`npm run migrate`

`npm start`

Default local URL: `http://127.0.0.1:8080`

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12 characters or more) to get an admin account: the server creates it on start-up, and
changing the password there and restarting changes it in the database too. No admin account is built in.

Outside production an empty database also gets a commuter demo account:

`demo@ezzgo.local`

`DemoPass123!`

Forgot password emails are sent through SMTP via `nodemailer`.
Set `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`, and `MAIL_FROM_NAME` in `.env`.
