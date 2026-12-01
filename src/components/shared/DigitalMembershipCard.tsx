'use client';

import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { Download, FileDown, Printer, ShieldCheck } from 'lucide-react';
import type { Member } from '@/types/database';

interface DigitalMembershipCardProps {
  member: Member;
  clubName?: string;
  clubAddress?: string;
  logoUrl?: string;
}

export function DigitalMembershipCard({
  member,
  clubName = 'ब्राइट स्टार युवा क्लब',
  clubAddress = 'वृन्दावन–१, रौतहट',
  logoUrl = '/images/club-logo.svg',
}: DigitalMembershipCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const baseUrl =
      typeof window !== 'undefined'
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SITE_URL || 'https://brightstaryouthclub.com.np';

    const verifyUrl = `${baseUrl}/verify/${encodeURIComponent(
      member.membership_id || ''
    )}`;

    QRCode.toDataURL(verifyUrl, {
      width: 140,
      margin: 1,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [member.membership_id]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `${member.membership_id || 'member-id-card'}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#ffffff',
      });
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [145, 92],
      });
      pdf.addImage(dataUrl, 'PNG', 4, 4, 137, 84);
      pdf.save(`${member.membership_id || 'member-id-card'}.pdf`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Printable Digital ID Card */}
      <div
        id="printable-id-card"
        ref={cardRef}
        className="w-full max-w-[540px] mx-auto bg-white rounded-2xl border-2 border-[#1E3A8A] shadow-xl overflow-hidden text-slate-900"
      >
        {/* Top Official Club Header */}
        <div className="bg-gradient-to-r from-[#1E3A8A] via-[#1E3A8A] to-[#B91C1C] text-white px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={logoUrl || '/images/club-logo.svg'}
              alt={clubName}
              crossOrigin="anonymous"
              className="w-12 h-12 rounded-full bg-white p-0.5 shrink-0"
            />
            <div>
              <h3 className="text-base sm:text-lg font-extrabold leading-tight">
                {clubName}
              </h3>
              <p className="text-xs text-amber-200 font-semibold">
                {clubAddress}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2.5 py-1 rounded-full">
              <ShieldCheck className="w-3 h-3" />
              सदस्य परिचयपत्र
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 bg-gradient-to-br from-white via-slate-50 to-blue-50/40">
          <div className="grid grid-cols-12 gap-4 items-start">
            {/* Photo & ID */}
            <div className="col-span-4 flex flex-col items-center text-center space-y-2">
              {member.photo_url ? (
                <img
                  src={member.photo_url}
                  alt={member.full_name_np}
                  crossOrigin="anonymous"
                  className="w-24 h-28 object-cover rounded-xl border-2 border-[#1E3A8A] shadow-sm bg-white"
                />
              ) : (
                <div className="w-24 h-28 rounded-xl border-2 border-[#1E3A8A] bg-blue-100 text-[#1E3A8A] font-extrabold text-3xl flex items-center justify-center">
                  {member.full_name_np.slice(0, 1)}
                </div>
              )}
              <div className="bg-[#B91C1C] text-white text-[11px] font-mono font-bold px-2.5 py-1 rounded-md w-full truncate">
                {member.membership_id || 'BSYC-XXXX'}
              </div>
              <span className="text-[11px] font-bold text-[#1E3A8A] bg-blue-100 px-2 py-0.5 rounded-full">
                {member.membership_types?.title_np || 'साधारण सदस्य'}
              </span>
            </div>

            {/* Member Details */}
            <div className="col-span-8 space-y-1.5 text-xs">
              <div>
                <span className="text-slate-500">नाम:</span>{' '}
                <span className="font-extrabold text-sm text-[#1E3A8A]">
                  {member.full_name_np}
                </span>
              </div>
              <div>
                <span className="text-slate-500">बुबाको नाम:</span>{' '}
                <span className="font-semibold text-slate-800">
                  {member.father_name_np}
                </span>
              </div>
              <div>
                <span className="text-slate-500">ठेगाना:</span>{' '}
                <span className="font-semibold text-slate-800">
                  {member.address_np}, {member.ward_no_np}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-500">सम्पर्क:</span>{' '}
                  <span className="font-semibold text-slate-800">
                    {member.phone}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">रक्त समूह:</span>{' '}
                  <span className="font-bold text-[#B91C1C]">
                    {member.blood_group || '—'}
                  </span>
                </div>
              </div>
              <div>
                <span className="text-slate-500">सदस्यता अवधि:</span>{' '}
                <span className="font-bold text-emerald-700">
                  {member.valid_until_bs || 'आजीवन'}
                </span>
              </div>

              {/* Bottom QR & Signature */}
              <div className="pt-2 mt-2 border-t border-slate-200 flex items-end justify-between gap-2">
                <div className="text-center">
                  <div className="w-28 border-b border-dashed border-slate-400 h-7 flex items-end justify-center text-[10px] italic text-[#1E3A8A] font-bold">
                    अधिकृत प्रमाणित
                  </div>
                  <p className="text-[10px] text-slate-600 font-semibold mt-0.5">
                    अध्यक्ष / सचिव तथा छाप
                  </p>
                </div>

                {qrDataUrl && (
                  <div className="flex flex-col items-center">
                    <img
                      src={qrDataUrl}
                      alt="QR प्रमाणीकरण"
                      className="w-16 h-16 border border-slate-300 rounded p-0.5 bg-white"
                    />
                    <span className="text-[9px] text-slate-500 mt-0.5">
                      QR स्क्यान प्रमाण
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 bg-[#1E3A8A] hover:bg-blue-900 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-sm transition-colors"
        >
          <Printer className="w-4 h-4" />
          <span>परिचयपत्र प्रिन्ट गर्नुहोस्</span>
        </button>
        <button
          type="button"
          disabled={exporting}
          onClick={handleDownloadPng}
          className="inline-flex items-center gap-2 bg-[#B91C1C] hover:bg-red-800 disabled:opacity-60 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-sm transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>परिचयपत्र डाउनलोड (PNG)</span>
        </button>
        <button
          type="button"
          disabled={exporting}
          onClick={handleDownloadPdf}
          className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-sm transition-colors"
        >
          <FileDown className="w-4 h-4" />
          <span>परिचयपत्र डाउनलोड (PDF)</span>
        </button>
      </div>
    </div>
  );
}
