'use client';

import { useState, FormEvent } from 'react';
import {
  CheckCircle2,
  Loader2,
  Upload,
  UserPlus,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { BLOOD_GROUPS, GENDER_OPTIONS } from '@/lib/nepali';
import type { MembershipType } from '@/types/database';

interface MembershipRegistrationFormProps {
  membershipTypes: MembershipType[];
}

interface ReceiptData {
  applicationId: string;
  full_name_np: string;
  message: string;
}

export function MembershipRegistrationForm({
  membershipTypes,
}: MembershipRegistrationFormProps) {
  const [selectedTypeId, setSelectedTypeId] = useState<string>(
    membershipTypes[0]?.id ?? ''
  );
  const [fullName, setFullName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('पुरुष');
  const [address, setAddress] = useState('वृन्दावन नगरपालिका');
  const [wardNo, setWardNo] = useState('वडा नं. १');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [occupation, setOccupation] = useState('');
  const [citizenshipNo, setCitizenshipNo] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const handlePhotoChange = (file: File | null) => {
    setPhotoFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setPhotoPreview(String(reader.result || ''));
      reader.readAsDataURL(file);
    } else {
      setPhotoPreview('');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedTypeId) {
      setError('कृपया सदस्यताको प्रकार छान्नुहोस्।');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('membership_type_id', selectedTypeId);
      formData.append('full_name_np', fullName);
      formData.append('father_name_np', fatherName);
      formData.append('dob', dob);
      formData.append('gender_np', gender);
      formData.append('address_np', address);
      formData.append('ward_no_np', wardNo);
      formData.append('phone', phone);
      formData.append('email', email);
      formData.append('blood_group', bloodGroup);
      formData.append('occupation_np', occupation);
      formData.append('citizenship_no', citizenshipNo);
      if (photoFile) {
        formData.append('photo', photoFile);
      }

      const res = await fetch('/api/members/register', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'आवेदन दर्ता गर्न समस्या आयो।');
        return;
      }

      setReceipt({
        applicationId: data.applicationId,
        full_name_np: data.full_name_np,
        message: data.message,
      });
    } catch {
      setError('नेटवर्क समस्या देखियो। कृपया पुनः प्रयास गर्नुहोस्।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Membership Types Cards */}
      <section>
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E3A8A]">
            सदस्यताका प्रकारहरू
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-1.5">
            तपाईंको उपयुक्त सदस्यता श्रेणी छनौट गरी अनलाइन दर्ता फारम भर्नुहोस्
          </p>
        </div>

        {membershipTypes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
            हाल सदस्यताका प्रकारहरू उपलब्ध छैनन्।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {membershipTypes.map((type) => {
              const isSelected = selectedTypeId === type.id;
              const benefits = Array.isArray(type.benefits_np)
                ? type.benefits_np
                : [];
              return (
                <div
                  key={type.id}
                  className={`rounded-2xl border p-6 flex flex-col transition-all bg-white ${
                    isSelected
                      ? 'border-[#B91C1C] ring-2 ring-[#B91C1C]/20 shadow-md'
                      : 'border-slate-200 shadow-sm hover:shadow-md'
                  }`}
                >
                  <div className="mb-4">
                    <h3 className="text-lg font-extrabold text-[#1E3A8A]">
                      {type.title_np}
                    </h3>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-[#B91C1C]">
                        {type.fee_amount_np}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        / {type.duration_np}
                      </span>
                    </div>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600 flex-1 mb-5">
                    {benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTypeId(type.id);
                      document
                        .getElementById('registration-form')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`w-full py-2.5 rounded-xl font-bold text-sm transition-colors ${
                      isSelected
                        ? 'bg-[#B91C1C] text-white'
                        : 'bg-slate-100 text-slate-800 hover:bg-[#1E3A8A] hover:text-white'
                    }`}
                  >
                    {isSelected ? 'छानिएको प्रकार' : 'यो सदस्यता छान्नुहोस्'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Registration Form or Receipt */}
      <section id="registration-form" className="max-w-4xl mx-auto">
        {receipt ? (
          <div className="bg-white rounded-2xl border-2 border-emerald-500 p-8 shadow-md text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">
              आवेदन दर्ता रसिद
            </h3>
            <p className="text-slate-700 text-base">{receipt.message}</p>
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 max-w-md mx-auto text-sm space-y-2 text-left">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">आवेदकको नाम:</span>
                <span className="font-bold text-slate-900">
                  {receipt.full_name_np}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">आवेदन दर्ता नं.:</span>
                <span className="font-mono font-bold text-[#1E3A8A]">
                  {receipt.applicationId.slice(0, 8).toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">अवस्था:</span>
                <span className="font-bold text-amber-700">
                  कार्यसमिति स्वीकृतिको पर्खाइमा
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
              कार्यसमितिबाट आवेदन स्वीकृत भएपछि तपाईंको आधिकारिक सदस्यता नं.
              जारी हुनेछ। त्यसपछि सदस्य पोर्टलमा आफ्नो सदस्यता नं. र जन्म मिति
              (पासवर्ड) प्रयोग गरी डिजिटल परिचयपत्र प्राप्त गर्न सक्नुहुनेछ।
            </p>
            <button
              type="button"
              onClick={() => {
                setReceipt(null);
                setFullName('');
                setFatherName('');
                setDob('');
                setPhone('');
                setEmail('');
                setOccupation('');
                setCitizenshipNo('');
                setPhotoFile(null);
                setPhotoPreview('');
              }}
              className="bg-[#1E3A8A] hover:bg-blue-900 text-white font-bold px-6 py-2.5 rounded-xl text-sm"
            >
              नयाँ आवेदन दिनुहोस्
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="bg-[#1E3A8A] text-white px-6 py-5 flex items-center gap-3">
              <UserPlus className="w-6 h-6 text-amber-300" />
              <div>
                <h2 className="text-xl font-extrabold">
                  अनलाइन सदस्यता दर्ता फारम
                </h2>
                <p className="text-xs sm:text-sm text-blue-100">
                  कृपया सम्पूर्ण व्यक्तिगत विवरण शुद्ध नेपाली (देवनागरी) मा भर्नुहोस्
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-[#B91C1C] px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900">
                <KeyRound className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <p>
                  <strong>महत्वपूर्ण जानकारी:</strong> तपाईंको सदस्यता स्वीकृत
                  भएपछि सदस्य पोर्टलमा लगइन गर्न तपाईंको{' '}
                  <strong>जन्म मिति (YYYY-MM-DD)</strong> नै{' '}
                  <strong>पासवर्ड</strong> को रूपमा प्रयोग हुनेछ। कृपया सही जन्म
                  मिति उल्लेख गर्नुहोस्।
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    पूरा नाम (नेपालीमा) <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="उदाहरण: रामबाबु प्रसाद यादव"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    बुबाको नाम (नेपालीमा) <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    placeholder="उदाहरण: शिवनारायण राय यादव"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    जन्म मिति (YYYY-MM-DD — लगइन पासवर्ड){' '}
                    <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    लिङ्ग <span className="text-red-600">*</span>
                  </label>
                  <select
                    required
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  >
                    {GENDER_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    ठेगाना (गाउँ/टोल/नगरपालिका){' '}
                    <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="उदाहरण: विश्रामपुर, वृन्दावन नगरपालिका"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    वडा नं. <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={wardNo}
                    onChange={(e) => setWardNo(e.target.value)}
                    placeholder="उदाहरण: वडा नं. १"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    सम्पर्क मोबाइल नं. <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="९८XXXXXXXX"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    इमेल ठेगाना (ऐच्छिक)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@email.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    रक्त समूह (ऐच्छिक)
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  >
                    <option value="">रक्त समूह छान्नुहोस्</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    पेशा / व्यवसाय
                  </label>
                  <input
                    type="text"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    placeholder="उदाहरण: विद्यार्थी / शिक्षक / व्यवसाय"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    नागरिकता नं. (ऐच्छिक)
                  </label>
                  <input
                    type="text"
                    value={citizenshipNo}
                    onChange={(e) => setCitizenshipNo(e.target.value)}
                    placeholder="उदाहरण: ३२-०१-७८-०१२३४"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    सदस्यताको प्रकार <span className="text-red-600">*</span>
                  </label>
                  <select
                    required
                    value={selectedTypeId}
                    onChange={(e) => setSelectedTypeId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  >
                    <option value="">सदस्यताको प्रकार छान्नुहोस्</option>
                    {membershipTypes.map((mt) => (
                      <option key={mt.id} value={mt.id}>
                        {mt.title_np} ({mt.fee_amount_np} — {mt.duration_np})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  पासपोर्ट साइज फोटो अपलोड गर्नुहोस् (JPG / PNG, अधिकतम ५ MB)
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 cursor-pointer bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors">
                    <Upload className="w-4 h-4 text-[#1E3A8A]" />
                    <span>फोटो छान्नुहोस्</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) =>
                        handlePhotoChange(e.target.files?.[0] ?? null)
                      }
                      className="hidden"
                    />
                  </label>
                  {photoPreview && (
                    <img
                      src={photoPreview}
                      alt="फोटो पूर्वावलोकन"
                      className="w-16 h-20 object-cover rounded-lg border border-slate-300 shadow-sm"
                    />
                  )}
                  {photoFile && (
                    <span className="text-xs text-slate-600">
                      {photoFile.name}
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#B91C1C] hover:bg-red-800 disabled:opacity-60 text-white font-bold px-8 py-3.5 rounded-xl shadow-sm transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>आवेदन पेश गरिँदैछ...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>सदस्यता आवेदन पेश गर्नुहोस्</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
