# Security Specification & Red Team Payloads

## Data Invariants
1. **Single Administrator Gate**: Only the verified Google account `dvdaydenko@gmail.com` (`request.auth.token.email_verified == true`) has administrator permissions to list all student submissions, grade open questions, or delete records.
2. **PII Isolation**: Student profiles (`/users/{userId}`) and submissions (`/submissions/{userId}`) contain PII (`email`, `fullName`, `className`). Only the document owner (`request.auth.uid == userId`) or the verified administrator may `get` a document. Only the verified administrator may `list` collections.
3. **Single-Attempt Immutability**: Each student may create at most one document at `/submissions/{request.auth.uid}` with `status == 'submitted'`, `openPoints == 0`, `finalGrade == 0`, empty `teacherComment`, and all rubric flags `false`. Students cannot `update` or `delete` their submission after creation.
4. **Strict Schema & Size Guards**: Every document enforces `hasAll` + `hasOnly` key allowlists, ID regex `^[a-zA-Z0-9_\-]+$`, bounded string lengths, bounded list sizes (`q2.size() == 4`, `q9.size() <= 2`, `q10.size() <= 2`), and server-enforced timestamps (`request.time`).

## The "Dirty Dozen" Malicious Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read** of `/submissions/uid123`.
2. **Cross-student PII read**: Student A (`uidA`) calls `get(/submissions/uidB)` or `get(/users/uidB)`.
3. **Collection scraping**: Student A calls `list(/submissions)` or `list(/users)`.
4. **Email spoofing**: Attacker sends token with `email == 'dvdaydenko@gmail.com'` but `email_verified == false`.
5. **Identity spoofing on create**: Student A attempts to create `/submissions/uidB` or sets `uid: 'uidB'` inside `/submissions/uidA`.
6. **Self-grading on create**: Student A creates `/submissions/uidA` with `status: 'graded'`, `openPoints: 12`, or `finalGrade: 12`.
7. **Post-submission tampering**: Student A tries to `update` their own `/submissions/uidA` to change `answers.q1a` or `finalGrade`.
8. **Shadow field injection**: Student A includes an unexpected key `isAdmin: true` in `/users/uidA` or `/submissions/uidA`.
9. **ID poisoning**: Request targeting `/users/../../admin` or a 300-character document ID.
10. **Denial of Wallet string overflow**: Student A submits `answers.q12` with 10,000+ characters (limit 4000) or `fullName` with 500 characters (limit 160).
11. **Array poisoning**: Student A submits `answers.q9` with 4 items (limit 2) or values outside `['A','B','C','D']`.
12. **Client timestamp forgery**: Student A sets `submittedAt` to a custom past/future timestamp instead of `request.time`.
