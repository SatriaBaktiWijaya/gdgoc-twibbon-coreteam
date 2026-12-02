"use client";

import { useState } from "react";
import Image from "next/image";
import CoreTeamSelector from "@/components/twibbon/CoreTeamSelector";
import TwibbonWorkspace from "@/components/twibbon/TwibbonWorkspace";
import {
  getMemberInitials,
  getMemberTemplate,
  type CoreTeamMember,
} from "@/lib/coreTeam";

export default function CoreTeamTwibbonPage() {
  const [selectedMember, setSelectedMember] = useState<CoreTeamMember | null>(null);
  const [showDirectory, setShowDirectory] = useState(true);

  const handleSelectMember = (member: CoreTeamMember) => {
    setSelectedMember(member);
    setShowDirectory(false);
  };

  const activeTemplate = selectedMember ? getMemberTemplate(selectedMember) : null;

  return (
    <div className="min-h-screen bg-surface flex flex-col text-dark antialiased">
      {/* Top Header Bar (matching web-gdgoc DashboardLayout header) */}
      <header className="sticky top-0 z-30 h-[64px] bg-surface/90 backdrop-blur-md border-b border-[#E3E3E3]/80">
        <div className="max-w-[1140px] w-full h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowDirectory(true)}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <div className="relative w-[36px] h-[36px] shrink-0">
              <Image
                src="/assets/gdg-logo-square.png"
                alt="GDG Logo"
                fill
                sizes="36px"
                className="object-contain"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-[15px] leading-tight text-dark tracking-tight group-hover:text-[#4383F3] transition-colors">
                GDGoC TUP
              </span>
              <span className="text-[11.5px] leading-tight text-gray-medium font-normal mt-0.5">
                Core Team Hub
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-block text-[13px] font-medium text-gray-medium">
              Home / Twibbon Core Team
            </span>

            {selectedMember ? (
              <button
                type="button"
                onClick={() => setShowDirectory((prev) => !prev)}
                className="flex items-center gap-2 h-[38px] pl-1 pr-3 rounded-full bg-[#EDEDED] border border-[#E6E6E6] hover:bg-gray-200 transition-colors cursor-pointer"
                title="Klik untuk ganti nama Core Team"
              >
                <div className="w-[30px] h-[30px] rounded-full bg-[#4383F3] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                  {getMemberInitials(selectedMember.name)}
                </div>
                <span className="text-[12px] font-medium text-dark max-w-[130px] truncate">
                  {selectedMember.name.split(" ")[0]}
                </span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E3E3E3] text-[12px] font-medium text-dark/80 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-[#4383F3]" />
                <span>Core Team</span>
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="space-y-6 pb-8">
          {/* Page Header (Identical structure to web-gdgoc MemberTwibbonPage) */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-[28px] font-bold text-dark tracking-tight">
                Twibbon Core Team
              </h1>
              <p className="text-[13px] text-gray-medium mt-0.5">
                Buat dan unduh Twibbon resmi Core Team GDGoC Telkom University Purwokerto untuk dibagikan ke media sosial.
              </p>
            </div>

            {selectedMember && activeTemplate && (
              <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-white border border-[#E3E3E3] shadow-2xs text-[12px]">
                <span className="text-gray-medium">Template Kamu:</span>
                <span
                  className={`px-2 py-0.5 rounded-full font-semibold border ${activeTemplate.badgeClass}`}
                >
                  {activeTemplate.label}
                </span>
              </div>
            )}
          </div>

          {/* Initial Name Picker OR Twibbon Editor Workspace */}
          {showDirectory || !selectedMember ? (
            <CoreTeamSelector
              selectedMemberId={selectedMember?.id ?? null}
              onSelect={handleSelectMember}
              onCancel={selectedMember ? () => setShowDirectory(false) : undefined}
            />
          ) : (
            <TwibbonWorkspace
              member={selectedMember}
              onSelectMember={handleSelectMember}
              onOpenDirectory={() => setShowDirectory(true)}
            />
          )}

          {/* Subtle Credit Footer (Identical to web-gdgoc) */}
          <footer className="pt-2 text-center">
            <p className="inline-flex flex-wrap items-center justify-center gap-1 text-[11.5px] text-gray-medium/80">
              <span>from twibbonize -</span>
              <a
                href="https://github.com/GithubFarelAlghazali/freebbonize/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline decoration-gray-medium/40 hover:text-dark transition-colors"
              >
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>
                <span>Farel</span>
              </a>
              <span>(our member last year)</span>
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
