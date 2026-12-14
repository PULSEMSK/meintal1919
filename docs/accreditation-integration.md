# MEIN TAL 1919 — accreditation integration contract

Status: enabled on the landing page since 07.5 (accreditationReady: true in integrations.js).

Entry point: https://t.me/meintal_accreditation_bot?start=accreditation
The existing bot must retain all registration, subscription and broadcast features. The accreditation flow must be a separate route/state and must not modify existing registration records.

Applicant: /start accreditation -> notice and consent to processing for accreditation -> applicant type (media, photographer, blogger, other) -> full name -> outlet or affiliation (optional for independent applicants) -> public portfolio / publication link -> purpose / coverage plan -> optional contact email -> preview -> confirm or edit. Use the verified Telegram sender/chat ID from the authenticated webhook update, not a user-supplied ID. Provide /cancel and /status; a duplicate submission should not create a second active application.

Store one record per applicant per event in a private data store with a unique key (event, telegram_user_id). Keep a distinct application ID, creation time, questionnaire fields, status, moderator and audit history. The form should not request passports, dates of birth or payment details. Processing notice and retention terms must be provided by the organizer before accepting submissions.

Staff inbox: new applications, filter by status, full application card, approve, reject, request clarification, send personal reply. Administrator authorization must be server-side, with explicit allowlist or authenticated role. Applicant receives status/replies via the same bot. Track outbound success/failure; retries must not duplicate notifications. Separate operational messages from marketing subscriptions.

Release gate: verify the existing production webhook, preserve old commands, test in a controlled environment with test applicant and staff accounts, confirm duplicate protection, privacy, approval/rejection, replies, cancellation and retry behavior. Only then enable accreditationReady on the landing page. No token or personally identifying submission belongs in the public site repo.
