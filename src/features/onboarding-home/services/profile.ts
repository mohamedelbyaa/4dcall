import { strongPassword, type Profile } from "../lib/profile";
import { useProfileStore as store } from "../lib/profile-store";

// Stand-in for the account API (writes). The real calls change only the signed-in user's own
// profile, check every value again, and never send a password back.

const wait = () => new Promise((done) => setTimeout(done, 400));

export async function saveProfile<K extends keyof Profile>(part: K, value: Profile[K]) {
  await wait();
  store.setState({ [part]: value });
}

/** The API checks the current password and the last three; nothing is kept here. */
export async function changePassword(current: string, next: string): Promise<void> {
  await wait();
  if (!current || !strongPassword(next)) throw new Error("invalid");
}

/** `others` = every session but this one. */
export async function signOutSessions(sessions: Profile["sessions"], id: string | "others") {
  await wait();
  store.setState({
    sessions: sessions.filter((s) => s.current || (id !== "others" && s.id !== id)),
  });
}
