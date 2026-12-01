# ब्राइट स्टार युवा क्लब (Bright Star Youth Club)

वृन्दावन नगरपालिका वडा नं. १, रौतहट जिल्ला, मधेश प्रदेश, नेपालमा स्थापित **ब्राइट स्टार युवा क्लब** को आधिकारिक पूर्ण–स्ट्याक वेब प्लेटफर्म।

## मुख्य विशेषताहरू

1. **१००% नेपाली भाषा र देवनागरी लिपि**: सार्वजनिक वेबसाइट, सदस्य पोर्टल र व्यवस्थापक प्यानलका सम्पूर्ण शीर्षक, फारम, सूचना, रसिद तथा डिजिटल परिचयपत्र नेपाली भाषामा (`Mukta` र `Noto Sans Devanagari` फन्ट सहित)।
2. **दोहोरो डोमेन / सबडोमेन राउटिङ (`src/middleware.ts`)**:
   - `brightstaryouthclub.com.np` / `www.brightstaryouthclub.com.np` / `localhost:3000`: सार्वजनिक वेबसाइट र सदस्य पोर्टल (`/member/*`)।
   - `admin.brightstaryouthclub.com` / `admin.brightstaryouthclub.com.np` / `admin.localhost:3000`: व्यवस्थापक प्यानल (`/admin/*` मा स्वचालित rewrite र Supabase Auth सुरक्षा)।
3. **सार्वजनिक वेबसाइट (`/(public)`)**:
   - गृहपृष्ठ (जरुरी सूचना टिकर, हिरो ब्यानर, लाइभ तथ्याङ्क, परिचय, कार्यक्रम, सामाजिक कार्य, ग्यालरी, सूचना, बैठक, शुभकामना स्लाइडर, फेसबुक पेज र पोस्ट अपडेट)।
   - हाम्रो बारेमा र अन्तरक्रियात्मक **क्लबको विधान** पाठक + PDF डाउनलोड (`/about`)।
   - वर्तमान कार्यसमिति र पूर्व सदस्यहरू (`/committee`)।
   - आगामी र सम्पन्न कार्यक्रमहरू (`/events`, `/events/[slug]`)।
   - क्षेत्र अनुसार सामाजिक कार्यहरू (`/works`)।
   - फोटो ग्यालरी एल्बम र फुल–स्क्रिन लाइटबक्स (`/gallery`)।
   - सूचना बोर्ड र बैठक निर्णय अभिलेख (`/notices`, `/meetings`)।
   - अनलाइन सदस्यता प्रकार, दर्ता फारम र आवेदन रसिद (`/membership`)।
   - सम्पर्क विवरण, नक्सा र जिज्ञासा फारम (`/contact`)।
4. **सदस्य पोर्टल र QR प्रमाणीकरण (`/member`, `/verify/[membershipId]`)**:
   - सदस्यता नं. र जन्म मिति (पासवर्ड) बाट सुरक्षित JWT (`member_session`) लगइन।
   - व्यक्तिगत विवरण र QR कोड सहितको **डिजिटल सदस्यता परिचयपत्र** (प्रिन्ट, PNG र PDF डाउनलोड)।
   - `/verify/[membershipId]` बाट सार्वजनिक QR स्क्यान प्रमाणीकरण।
5. **व्यवस्थापक प्यानल (`/admin`)**:
   - वेबसाइट सेटिङ, सदस्यता प्रकार, सदस्य स्वीकृति (`BSYC-2083-XXX` स्वचालित नं. जारी) र परिचयपत्र प्रिन्ट, कार्यसमिति, कार्यक्रम, सामाजिक कार्य, बहु–फोटो ग्यालरी, सूचना, बैठक, शुभकामना, विधान PDF/परिच्छेद, फेसबुक पेज/पोस्ट र इमेल जवाफ (`/api/admin/send-email`)।

## सेटअप निर्देशिका

### १. वातावरण भेरिएबल (Environment Variables)
`.env.example` बाट `.env.local` फाइल तयार गरी मानहरू भर्नुहोस्:

```bash
cp .env.example .env.local
```

### २. Supabase डाटाबेस र Storage सेटअप
1. Supabase SQL Editor मा `supabase/schema.sql` चलाउनुहोस् (यसले सम्पूर्ण १३ तालिका, RLS नीति र `gallery`, `members`, `documents`, `general` पब्लिक बकेटहरू तयार गर्छ)।
2. सुरुवाती नेपाली डाटाका लागि `supabase/seed.sql` चलाउनुहोस्।
3. Supabase Dashboard → **Authentication → Users** बाट कम्तीमा एक जना Admin प्रयोगकर्ता (Email + Password) बनाउनुहोस्।

### ३. Prisma ORM (ऐच्छिक सिंक)
```bash
npm install
npx prisma generate
```

### ४. स्थानीय विकास तथा बिल्ड
```bash
npm run dev
npm run build
npm run start
```

### ५. Render र Netlify डिप्लोयमेन्ट (आफ्नै डोमेन बिना पनि तुरुन्त चल्ने)
- **Render (`render.yaml`):**
  1. Render Dashboard → **New + → Blueprint** (वा **Web Service**) मा `SidL340/bdnstar` जडान गर्नुहोस्।
  2. Build Command: `npm ci && npx prisma generate && npm run build` | Start Command: `npm run start`।
  3. Environment Variables मा Supabase, Prisma, `JWT_SECRET`, र SMTP मानहरू भर्नुहोस् (`NEXT_PUBLIC_SITE_URL` मा Render को `.onrender.com` URL राख्न सक्नुहुन्छ, र एडमिन प्यानल सिधै `https://your-app.onrender.com/admin` मा खुल्नेछ)।
- **Netlify (`netlify.toml`):**
  1. Netlify Dashboard → **Add new site → Import an existing project** मा `SidL340/bdnstar` छान्नुहोस्।
  2. `netlify.toml` ले स्वचालित रूपमा `@netlify/plugin-nextjs` र `npx prisma generate && npm run build` सेट गर्छ।
  3. Site Configuration → Environment variables मा आवश्यक कुञ्जीहरू थप्नुहोस् (एडमिन प्यानल `https://your-site.netlify.app/admin` मा खुल्नेछ)।
- **पछि व्यक्तिगत डोमेन जोड्दा (`brightstaryouthclub.com.np` + `admin.brightstaryouthclub.com`):**
  दुवै डोमेन एउटै Render/Netlify साइटमा जोडी `NEXT_PUBLIC_SITE_URL=https://brightstaryouthclub.com.np` र `NEXT_PUBLIC_ADMIN_URL=https://admin.brightstaryouthclub.com` सेट गर्नुहोस्।

