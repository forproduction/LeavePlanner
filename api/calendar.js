import { readFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function getAccessConfig() {
  const raw = process.env.CALENDAR_ACCESS_CONFIG;
  if (!raw) throw new Error("CALENDAR_ACCESS_CONFIG is not configured");

  const config = JSON.parse(raw);
  if (!Array.isArray(config)) throw new Error("Invalid access configuration");

  return config.filter(item =>
    item &&
    typeof item.code === "string" &&
    typeof item.siteId === "string" &&
    typeof item.siteName === "string" &&
    typeof item.file === "string" &&
    path.basename(item.file) === item.file
  );
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const { code, siteName } = req.body || {};
  if (typeof code !== "string" || !code.trim()) {
    return res.status(400).json({ success: false, error: "Access code required" });
  }

  let accessConfig;
  try {
    accessConfig = getAccessConfig();
  } catch (error) {
    console.error("Calendar access configuration error:", error);
    return res.status(500).json({ success: false, error: "Calendar access is not configured." });
  }

  const matchedSite = accessConfig.find(site =>
    safeEqual(site.code, code.trim())
  );

  // If a destination was requested, the code must be authorized for that exact site.
  if (!matchedSite || (siteName && matchedSite.siteName !== siteName)) {
    return res.status(403).json({
      success: false,
      error: "Not authorized to access this calendar."
    });
  }

  try {
    const filePath = path.join(
      process.cwd(),
      "private-calendars",
      matchedSite.file
    );

    const raw = await readFile(filePath, "utf8");
    const calendar = JSON.parse(raw);

    if (!calendar || !calendar.holidays || typeof calendar.holidays !== "object") {
      throw new Error("Invalid calendar file");
    }

    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      success: true,
      site: {
        id: matchedSite.siteId,
        name: matchedSite.siteName
      },
      holidays: calendar.holidays
    });
  } catch (error) {
    console.error("Calendar load failed:", error);
    return res.status(500).json({
      success: false,
      error: "Calendar could not be loaded."
    });
  }
}
