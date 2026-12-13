import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform, Share } from "react-native";
import { summaryHtml, summaryToText, type Summary } from "../../../src/engine/summary";

export async function shareSummaryText(s: Summary): Promise<void> {
  await Share.share({ message: summaryToText(s), title: s.title });
}

/** Creates a PDF and opens the share sheet (Mail, Messages, AirDrop, Save to Files, Print). Falls back to text. */
export async function shareSummaryPdf(s: Summary): Promise<void> {
  if (Platform.OS === "web" || !(await Sharing.isAvailableAsync())) return shareSummaryText(s);
  const { uri } = await Print.printToFileAsync({ html: summaryHtml(s) });
  await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: s.title });
}
