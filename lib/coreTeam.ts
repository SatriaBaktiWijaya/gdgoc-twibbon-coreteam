export type CoreTeamDivision =
  | "Leadership"
  | "Executive"
  | "Education"
  | "Creative"
  | "Event";

export type TwibbonTemplateKey =
  | "lead"
  | "co-lead"
  | "chief-of-staff"
  | "executive"
  | "education"
  | "creative"
  | "event";

export interface TwibbonTemplateConfig {
  key: TwibbonTemplateKey;
  label: string;
  title: string;
  frameUrl: string;
  badgeClass: string;
  accentDotClass: string;
  defaultWidth: number;
  defaultHeight: number;
}

export interface CoreTeamMember {
  id: number;
  name: string;
  role: string;
  division: CoreTeamDivision;
  templateKey: TwibbonTemplateKey;
}

export const CORE_TEAM_DIVISIONS: CoreTeamDivision[] = [
  "Leadership",
  "Executive",
  "Education",
  "Creative",
  "Event",
];

export const DIVISION_BADGE_CLASS: Record<CoreTeamDivision, string> = {
  Leadership: "bg-[#E8F0FE] text-[#1A73E8] border-[#D2E3FC]",
  Executive: "bg-[#FEF7E0] text-[#B06000] border-[#FEEFC3]",
  Education: "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]",
  Creative: "bg-[#FCE8E6] text-[#C5221F] border-[#FAD2CF]",
  Event: "bg-[#F3E8FD] text-[#7627BB] border-[#E4C6FB]",
};

export const TWIBBON_TEMPLATES: Record<TwibbonTemplateKey, TwibbonTemplateConfig> = {
  lead: {
    key: "lead",
    label: "Lead",
    title: "Twibbon Core Team — Lead",
    frameUrl: "/frames/Twibbon%20-%20Lead.png",
    badgeClass: "bg-[#E8F0FE] text-[#1A73E8] border-[#D2E3FC]",
    accentDotClass: "bg-[#4285F4]",
    defaultWidth: 2160,
    defaultHeight: 2880,
  },
  "co-lead": {
    key: "co-lead",
    label: "Co-Lead",
    title: "Twibbon Core Team — Co-Lead",
    frameUrl: "/frames/Twibbon%20-%20CoLead.png",
    badgeClass: "bg-[#E9F1FF] text-[#1967D2] border-[#C6DAFC]",
    accentDotClass: "bg-[#1A73E8]",
    defaultWidth: 2160,
    defaultHeight: 2880,
  },
  "chief-of-staff": {
    key: "chief-of-staff",
    label: "Chief of Staff",
    title: "Twibbon Core Team — Chief of Staff",
    frameUrl: "/frames/Twibbon%20-%20Chief%20of%20Staff.png",
    badgeClass: "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]",
    accentDotClass: "bg-[#0F9D58]",
    defaultWidth: 2160,
    defaultHeight: 2880,
  },
  executive: {
    key: "executive",
    label: "Executive",
    title: "Twibbon Core Team — Executive",
    frameUrl: "/frames/Twibbon%20-%20Executive.png",
    badgeClass: "bg-[#FEF7E0] text-[#B06000] border-[#FEEFC3]",
    accentDotClass: "bg-[#F9AB00]",
    defaultWidth: 2160,
    defaultHeight: 2880,
  },
  education: {
    key: "education",
    label: "Education",
    title: "Twibbon Core Team — Education",
    frameUrl: "/frames/Twibbon%20-%20Education.png",
    badgeClass: "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]",
    accentDotClass: "bg-[#34A853]",
    defaultWidth: 2160,
    defaultHeight: 2880,
  },
  creative: {
    key: "creative",
    label: "Creative",
    title: "Twibbon Core Team — Creative",
    frameUrl: "/frames/Twibbon%20-%20Creative.png",
    badgeClass: "bg-[#FCE8E6] text-[#C5221F] border-[#FAD2CF]",
    accentDotClass: "bg-[#EA4335]",
    defaultWidth: 2160,
    defaultHeight: 2880,
  },
  event: {
    key: "event",
    label: "Event",
    title: "Twibbon Core Team — Event",
    frameUrl: "/frames/Twibbon%20-%20Event.png",
    badgeClass: "bg-[#F3E8FD] text-[#7627BB] border-[#E4C6FB]",
    accentDotClass: "bg-[#7C3AED]",
    defaultWidth: 2160,
    defaultHeight: 2880,
  },
};

export const CORE_TEAM_MEMBERS: CoreTeamMember[] = [
  {
    id: 1,
    division: "Leadership",
    name: "Sekar Maulida Anisa Putri",
    role: "Lead",
    templateKey: "lead",
  },
  {
    id: 2,
    division: "Leadership",
    name: "Satria Bakti Wijaya",
    role: "Co-Lead",
    templateKey: "co-lead",
  },
  {
    id: 3,
    division: "Leadership",
    name: "Abyan Rahman Al Fariz",
    role: "Chief of Staff",
    templateKey: "chief-of-staff",
  },
  {
    id: 4,
    division: "Executive",
    name: "Khilma 'Ainunnajah",
    role: "Head of Executive",
    templateKey: "executive",
  },
  {
    id: 5,
    division: "Executive",
    name: "Brillianty Valencia Victoria Kosman",
    role: "Co-Head Executive",
    templateKey: "executive",
  },
  {
    id: 6,
    division: "Executive",
    name: "Nadia Tambunan",
    role: "Secretary",
    templateKey: "executive",
  },
  {
    id: 7,
    division: "Executive",
    name: "Rafi Azis Faozan",
    role: "External Treasurer",
    templateKey: "executive",
  },
  {
    id: 8,
    division: "Executive",
    name: "Nehemia Pandu Indragiri",
    role: "Human Resources",
    templateKey: "executive",
  },
  {
    id: 9,
    division: "Executive",
    name: "Muhammad Hanif Altamis",
    role: "Partnership (Sponsor)",
    templateKey: "executive",
  },
  {
    id: 10,
    division: "Executive",
    name: "M. Alghifari Agin Ramadhani",
    role: "Partnership",
    templateKey: "executive",
  },
  {
    id: 11,
    division: "Education",
    name: "Serlin Aprilia",
    role: "Head of Education",
    templateKey: "education",
  },
  {
    id: 12,
    division: "Education",
    name: "I Kadek Indra Mahottama",
    role: "Co-Head of Education",
    templateKey: "education",
  },
  {
    id: 13,
    division: "Education",
    name: "Wahid Satrio Aji",
    role: "Web Development Specialist",
    templateKey: "education",
  },
  {
    id: 14,
    division: "Education",
    name: "Bintang Surya Nugraha",
    role: "Web Development Specialist",
    templateKey: "education",
  },
  {
    id: 15,
    division: "Education",
    name: "Daffa Islami Azka",
    role: "Project Management Specialist",
    templateKey: "education",
  },
  {
    id: 16,
    division: "Creative",
    name: "Nabila Fajrin Damayanti",
    role: "Head of Creative",
    templateKey: "creative",
  },
  {
    id: 17,
    division: "Creative",
    name: "Elgi Nabil Ramadhan",
    role: "Co-Head Creative",
    templateKey: "creative",
  },
  {
    id: 18,
    division: "Education",
    name: "Casandra Muhammad Niko",
    role: "UI/UX Design Specialist",
    templateKey: "education",
  },
  {
    id: 19,
    division: "Creative",
    name: "Syahrul Adi Wibowo",
    role: "Visual Designer",
    templateKey: "creative",
  },
  {
    id: 20,
    division: "Creative",
    name: "Nayla Sahila Ramadania",
    role: "Visual Designer",
    templateKey: "creative",
  },
  {
    id: 21,
    division: "Creative",
    name: "Christian Habel Bimantara",
    role: "Visual Artist",
    templateKey: "creative",
  },
  {
    id: 22,
    division: "Creative",
    name: "Shima Princasia Mayen",
    role: "Social Media Specialist",
    templateKey: "creative",
  },
  {
    id: 23,
    division: "Creative",
    name: "Akhmad Nizar",
    role: "Documenter & Editor",
    templateKey: "creative",
  },
  {
    id: 24,
    division: "Event",
    name: "I Komang Arjuna Tudung Negara",
    role: "Head of Event",
    templateKey: "event",
  },
  {
    id: 25,
    division: "Event",
    name: "Achmad Munif Mubarok",
    role: "Co-Head Event",
    templateKey: "event",
  },
  {
    id: 26,
    division: "Event",
    name: "Faiz Daffa Rafiansyah",
    role: "Master of Ceremony",
    templateKey: "event",
  },
  {
    id: 27,
    division: "Event",
    name: "Talitha Ayudia C N",
    role: "Master of Ceremony",
    templateKey: "event",
  },
  {
    id: 28,
    division: "Event",
    name: "Tiara Khoerunisa Ramadhani",
    role: "Liaison Officer",
    templateKey: "event",
  },
  {
    id: 29,
    division: "Executive",
    name: "Yurisza Putri Irawan",
    role: "Internal Treasurer",
    templateKey: "executive",
  },
];

export const DEFAULT_CORE_TEAM_CAPTION =
  "Hi, my name is @nama, as @role from Division @divisi! I'm excited and ready to connect, learn, and grow together with GDGoC Telkom University Purwokerto. Let's create, collaborate, and make an impact together! 🚀\n\n@gdgoctuptelkomunivpwt\n#GDGoCTUP #GoogleDeveloperGroups #BuildWithGDGoC";

export function getMemberTemplate(member: CoreTeamMember): TwibbonTemplateConfig {
  return TWIBBON_TEMPLATES[member.templateKey];
}

export function getMemberInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part.replace(/^[^A-Za-z0-9]/, "")[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "CT"
  );
}

export function resolveCoreTeamCaption(
  template: string,
  member: Pick<CoreTeamMember, "name" | "role" | "division">
): string {
  if (!template) return "";
  const resolvedName = member.name.trim();
  const resolvedRole = member.role.trim();
  const resolvedDivision = member.division.trim();

  return template.replace(
    /(^|[^\w])@(nama|role|divisi)\b/gi,
    (match, prefix: string, token: string) => {
      const lower = token.toLowerCase();
      if (lower === "nama") return `${prefix}${resolvedName || "@nama"}`;
      if (lower === "role") return `${prefix}${resolvedRole || "@role"}`;
      if (lower === "divisi") return `${prefix}${resolvedDivision || "@divisi"}`;
      return match;
    }
  );
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function formatCanvasDimensions(width: number, height: number): {
  width: number;
  height: number;
  ratioText: string;
  shortLabel: string;
  label: string;
} {
  const safeW = Math.max(200, Math.round(width || 1080));
  const safeH = Math.max(200, Math.round(height || 1080));
  const divisor = gcd(safeW, safeH);
  const rw = safeW / divisor;
  const rh = safeH / divisor;
  const ratioText = rw <= 32 && rh <= 32 ? `${rw}:${rh}` : "Custom";
  return {
    width: safeW,
    height: safeH,
    ratioText,
    shortLabel: `${safeW}×${safeH} (${ratioText})`,
    label: `${safeW} × ${safeH} px (${ratioText})`,
  };
}
