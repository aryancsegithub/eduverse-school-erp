# EDUVERSE — Android Privacy & Permissions

## 1. Minimal Permissions Declared (`AndroidManifest.xml`)
- `android.permission.INTERNET`: Required to communicate with the EDUVERSE HTTPS backend.
- No unnecessary camera, microphone, contacts, or location permissions are requested in `AndroidManifest.xml`.

## 2. Google Play Families & Child-Data Assessment
- Because EDUVERSE serves school students (including Kids Studio for ages 3–8 under institutional & parental authorization), **Google Play Families Policy** and **Target Audience** declarations must be reviewed by the legal/account owner before submission.
- **No third-party ad SDKs** are included.
- **Account & Data Deletion**: Institutional admins and users can manage/delete accounts or request deletion via school administration; dedicated self-serve deletion workflow should be confirmed during Play Console Data Safety review.
