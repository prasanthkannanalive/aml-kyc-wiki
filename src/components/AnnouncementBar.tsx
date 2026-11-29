import Link from "next/link";
import { getSiteFlags } from "@/lib/db";
import AnnouncementClient from "@/components/AnnouncementClient";

export default async function AnnouncementBar() {
  const flags = await getSiteFlags();
  const a = flags.announcement;
  if (!a?.active || !a.text.trim()) return null;
  return <AnnouncementClient text={a.text} href={a.href} />;
}
