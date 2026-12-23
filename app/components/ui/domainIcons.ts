import { Bot, ChartNoAxesCombined, CodeXml, Palette, Plug, Server, ShieldCheck, Smartphone, type LucideIcon } from "lucide-react";
import type { Domain } from "@/app/lib/content/schema";

export const domainIcons: Record<Domain["icon"], LucideIcon> = {
  code: CodeXml,
  mobile: Smartphone,
  plug: Plug,
  bot: Bot,
  server: Server,
  shield: ShieldCheck,
  palette: Palette,
  chart: ChartNoAxesCombined,
};
