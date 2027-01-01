/** true in the iOS and Android app (scripts/build_app.mjs), false on the website */
export const APP = !!process.env.NEXT_PUBLIC_APP;
/** Where the server is. Empty on the website: the same origin */
export const SERVER = process.env.NEXT_PUBLIC_SERVER ?? "";
