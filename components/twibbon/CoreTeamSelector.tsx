"use client";

import { useMemo, useState } from "react";
import {
  CORE_TEAM_DIVISIONS,
  CORE_TEAM_MEMBERS,
  DIVISION_BADGE_CLASS,
  getMemberInitials,
  getMemberTemplate,
  type CoreTeamDivision,
  type CoreTeamMember,
} from "@/lib/coreTeam";

interface CoreTeamSelectorProps {
  selectedMemberId: number | null;
  onSelect: (member: CoreTeamMember) => void;
  onCancel?: () => void;
}

export default function CoreTeamSelector({
  selectedMemberId,
  onSelect,
  onCancel,
}: CoreTeamSelectorProps) {
  const [query, setQuery] = useState("");
  const [activeDivision, setActiveDivision] = useState<CoreTeamDivision | "ALL">("ALL");

  const divisionCounts = useMemo(() => {
    const counts: Record<CoreTeamDivision, number> = {
      Leadership: 0,
      Executive: 0,
      Education: 0,
      Creative: 0,
      Event: 0,
    };
    for (const member of CORE_TEAM_MEMBERS) {
      counts[member.division] += 1;
    }
    return counts;
  }, []);

  const filteredMembers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return CORE_TEAM_MEMBERS.filter((member) => {
      if (activeDivision !== "ALL" && member.division !== activeDivision) {
        return false;
      }
      if (!normalizedQuery) return true;
      const template = getMemberTemplate(member);
      return (
        member.name.toLowerCase().includes(normalizedQuery) ||
        member.role.toLowerCase().includes(normalizedQuery) ||
        member.division.toLowerCase().includes(normalizedQuery) ||
        template.label.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [query, activeDivision]);

  return (
    <div className="bg-white border border-[#E3E3E3] rounded-[20px] p-5 sm:p-7 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-5 border-b border-[#F0F0F0]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E9F1FF] text-[#1A73E8] border border-[#D2E3FC]">
              Langkah Awal
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F0F0F0] text-dark/80 border border-[#E3E3E3]">
              {CORE_TEAM_MEMBERS.length} Core Team • 7 Template
            </span>
          </div>
          <h2 className="text-[19px] sm:text-[21px] font-bold text-dark tracking-tight mt-2">
            Pilih Nama Core Team
          </h2>
          <p className="text-[13px] text-gray-medium mt-0.5 leading-relaxed">
            Pilih namamu di bawah ini. Template frame Twibbon (Lead, Co-Lead, Chief of Staff, Executive, Education, Creative, atau Event) serta caption akan langsung terpilih otomatis.
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="self-start shrink-0 px-3.5 py-2 text-[12.5px] font-semibold text-dark/80 bg-[#F0F0F0] hover:bg-[#E5E5E5] border border-[#E3E3E3] rounded-[10px] transition-colors cursor-pointer"
          >
            Kembali ke Editor
          </button>
        )}
      </div>

      {/* Search & Division Filters */}
      <div className="space-y-3">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, role, atau divisi..."
            aria-label="Cari nama Core Team"
            className="w-full h-[42px] pl-10 pr-10 rounded-[12px] border border-[#E6E6E6] bg-[#FAFAFA] focus:bg-white text-[13.5px] text-dark placeholder:text-gray-medium focus:outline-none focus:border-[#4383F3] focus:ring-2 focus:ring-[#4383F3]/15 transition-all"
          />
          <svg
            className="w-4 h-4 text-gray-medium absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.8}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-medium hover:text-dark hover:bg-gray-200/70 transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Division Filter Chips */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveDivision("ALL")}
            className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-all cursor-pointer ${
              activeDivision === "ALL"
                ? "bg-[#4383F3] text-white border-[#4383F3] shadow-2xs"
                : "bg-white text-dark/75 border-[#E3E3E3] hover:border-[#4383F3]/60 hover:text-[#4383F3]"
            }`}
          >
            Semua ({CORE_TEAM_MEMBERS.length})
          </button>
          {CORE_TEAM_DIVISIONS.map((division) => {
            const isActive = activeDivision === division;
            return (
              <button
                key={division}
                type="button"
                onClick={() => setActiveDivision(division)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#4383F3] text-white border-[#4383F3] shadow-2xs"
                    : "bg-white text-dark/75 border-[#E3E3E3] hover:border-[#4383F3]/60 hover:text-[#4383F3]"
                }`}
              >
                {division} ({divisionCounts[division]})
              </button>
            );
          })}
        </div>
      </div>

      {/* Member Cards Grid */}
      {filteredMembers.length === 0 ? (
        <div className="py-10 px-4 text-center rounded-[14px] border border-dashed border-[#E3E3E3] bg-[#FAFAFA]">
          <p className="text-[14px] font-semibold text-dark">Nama tidak ditemukan</p>
          <p className="text-[12.5px] text-gray-medium mt-1">
            Coba kata kunci lain atau ubah filter divisi ke &ldquo;Semua&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredMembers.map((member) => {
            const template = getMemberTemplate(member);
            const isSelected = member.id === selectedMemberId;
            const initials = getMemberInitials(member.name);

            return (
              <button
                key={member.id}
                type="button"
                onClick={() => onSelect(member)}
                className={`group text-left p-3.5 rounded-[14px] border transition-all cursor-pointer flex items-start gap-3 ${
                  isSelected
                    ? "border-[#4383F3] bg-[#E9F1FF]/60 shadow-2xs ring-1 ring-[#4383F3]/30"
                    : "border-[#E3E3E3] bg-white hover:border-[#4383F3] hover:bg-[#F8FBFF] hover:shadow-2xs"
                }`}
              >
                {/* Avatar Initials */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0 transition-colors ${
                    isSelected
                      ? "bg-[#4383F3] text-white"
                      : "bg-[#F0F0F0] text-dark/80 group-hover:bg-[#4383F3] group-hover:text-white"
                  }`}
                >
                  {initials}
                </div>

                {/* Member Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13.5px] font-bold text-dark leading-snug group-hover:text-[#1A73E8] transition-colors">
                      {member.name}
                    </p>
                    <span className="text-[10.5px] font-mono text-gray-medium/80 shrink-0 mt-0.5">
                      #{String(member.id).padStart(2, "0")}
                    </span>
                  </div>

                  <p className="text-[12px] text-gray-medium mt-0.5 truncate" title={member.role}>
                    {member.role}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                        DIVISION_BADGE_CLASS[member.division]
                      }`}
                    >
                      {member.division}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${template.badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${template.accentDotClass}`} />
                      <span>Template: {template.label}</span>
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
