import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { remindersFromSchedule, type Reminder } from "../../../src/engine/summary";
import type { Schedule } from "../../../src/engine/types";

// Daily local reminders for the user's own schedule (D-034). Local only: nothing is sent to a server.
// Permission is requested only when the user taps "Remind me daily", never on launch.
const KEY = "reminders-v1";
export const remindersSupported = Platform.OS === "ios" || Platform.OS === "android";

if (remindersSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

const signature = (rs: Reminder[]) => JSON.stringify(rs.map((r) => [r.hour, r.minute, r.title]));
interface Stored { ids: string[]; signature: string }

export async function reminderStatus(schedule: Schedule): Promise<"off" | "on" | "outdated"> {
  try {
    const s = await AsyncStorage.getItem(KEY);
    if (!s) return "off";
    const stored: Stored = JSON.parse(s);
    if (!stored.ids.length) return "off";
    return stored.signature === signature(remindersFromSchedule(schedule)) ? "on" : "outdated";
  } catch { return "off"; }
}

export async function turnOffReminders(): Promise<void> {
  try {
    const s = await AsyncStorage.getItem(KEY);
    const stored: Stored | null = s ? JSON.parse(s) : null;
    for (const id of stored?.ids ?? []) await Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined);
  } finally {
    await AsyncStorage.removeItem(KEY).catch(() => undefined);
  }
}

/** Ask for permission (if needed) and schedule one daily reminder per schedule slot, replacing earlier ones. */
export async function turnOnReminders(schedule: Schedule): Promise<{ ok: true; count: number } | { ok: false; reason: string }> {
  if (!remindersSupported) return { ok: false, reason: "Reminders work in the iPhone app." };
  const reminders = remindersFromSchedule(schedule);
  if (!reminders.length) return { ok: false, reason: "There's nothing in your schedule yet." };
  let perm = await Notifications.getPermissionsAsync();
  if (!perm.granted && perm.canAskAgain) perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return { ok: false, reason: "Notifications are off for Supplement Stack. You can turn them on in the Settings app." };
  await turnOffReminders();
  const ids: string[] = [];
  for (const r of reminders) {
    ids.push(await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: r.hour, minute: r.minute },
    }));
  }
  await AsyncStorage.setItem(KEY, JSON.stringify({ ids, signature: signature(reminders) } satisfies Stored));
  return { ok: true, count: ids.length };
}
