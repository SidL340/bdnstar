'use client';

import { useState } from 'react';
import { Phone, Users, History } from 'lucide-react';
import type { CommitteeMember } from '@/types/database';

interface CommitteeTabsProps {
  members: CommitteeMember[];
}

export function CommitteeTabs({ members }: CommitteeTabsProps) {
  const [activeTab, setActiveTab] = useState<'current' | 'previous'>('current');

  const currentMembers = members.filter((m) => m.category === 'current');
  const previousMembers = members.filter((m) => m.category === 'previous');

  // Group previous members by tenure_bs
  const groupedPrevious = previousMembers.reduce<
    Record<string, CommitteeMember[]>
  >((acc, m) => {
    const key = m.tenure_bs || 'अन्य कार्यकाल';
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      {/* Tabs */}
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          type="button"
          onClick={() => setActiveTab('current')}
          className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm sm:text-base transition-all shadow-sm ${
            activeTab === 'current'
              ? 'bg-[#1E3A8A] text-white'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>वर्तमान कार्यसमिति</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('previous')}
          className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm sm:text-base transition-all shadow-sm ${
            activeTab === 'previous'
              ? 'bg-[#B91C1C] text-white'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <History className="w-4 h-4" />
          <span>पूर्व पदाधिकारी तथा सदस्यहरू</span>
        </button>
      </div>

      {activeTab === 'current' ? (
        currentMembers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
            वर्तमान कार्यसमिति विवरण उपलब्ध छैन।
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentMembers.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col items-center text-center"
              >
                {member.photo_url ? (
                  <img
                    src={member.photo_url}
                    alt={member.full_name_np}
                    className="w-24 h-24 rounded-full object-cover border-4 border-blue-100 mb-4"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#1E3A8A] to-[#B91C1C] text-white font-extrabold text-3xl flex items-center justify-center border-4 border-blue-50 mb-4">
                    {member.full_name_np.slice(0, 1)}
                  </div>
                )}
                <span className="inline-block bg-red-50 text-[#B91C1C] border border-red-200 text-xs font-extrabold px-3 py-1 rounded-full mb-2">
                  {member.designation_np}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {member.full_name_np}
                </h3>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">
                  कार्यकाल: {member.tenure_bs}
                </p>
                {member.bio_np && (
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                    {member.bio_np}
                  </p>
                )}
                {member.phone && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] mt-4 pt-3 border-t border-slate-100 w-full justify-center">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{member.phone}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        )
      ) : Object.keys(groupedPrevious).length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          पूर्व पदाधिकारी तथा सदस्यहरूको विवरण उपलब्ध छैन।
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedPrevious).map(([tenure, list]) => (
            <div
              key={tenure}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
            >
              <h3 className="text-lg font-extrabold text-[#1E3A8A] mb-4 pb-2 border-b border-slate-100">
                कार्यकाल: {tenure}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {list.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    {member.photo_url ? (
                      <img
                        src={member.photo_url}
                        alt={member.full_name_np}
                        className="w-16 h-16 rounded-full object-cover shrink-0 border-2 border-white shadow-sm"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-[#1E3A8A] text-white font-bold text-xl flex items-center justify-center shrink-0">
                        {member.full_name_np.slice(0, 1)}
                      </div>
                    )}
                    <div>
                      <span className="text-xs font-bold text-[#B91C1C]">
                        {member.designation_np}
                      </span>
                      <h4 className="font-bold text-slate-900">
                        {member.full_name_np}
                      </h4>
                      {member.bio_np && (
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {member.bio_np}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
