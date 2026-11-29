# ProductPointers Admin

Standalone Next.js app for ProductPointers staff. It uses the existing ProductPointers backend.

## Local development

1. Run `npm ci`.
2. Copy `.env.example` to `.env.local`. Set `ADMIN_API_BASE_URL` to the local backend and `WEB_APP_BASE_URL` to the local public frontend.
3. Run `npm run dev` and open `/admin/sign-in`.

Run `npm run lint`, `npm run build`, and `npm run typecheck` before a release.

## Deployment

Set the server-side variables in `.env.example` for the matching environment. On the public frontend, set `ADMIN_WEB_APP_BASE_URL` to this app's origin. Verify staff sign-in, invitation and password-reset links, roles, interview rehearsal, and the public sign-up and interview flows before routing staff here. The public frontend forwards legacy `/admin/*` pages to this app. Staff sign in on the new host to establish their session cookie.

Candidate interview links, partner sign-up, and checkout use the public frontend. The backend continues generating links from its existing `WEB_APP_BASE_URL`.
