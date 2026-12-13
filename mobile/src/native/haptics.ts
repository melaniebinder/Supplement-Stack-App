import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

// Subtle feedback on iPhone. No-ops on web, never throws.
const on = Platform.OS === "ios" || Platform.OS === "android";
export const tap = () => { if (on) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined); };
export const warn = () => { if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined); };
export const success = () => { if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined); };
