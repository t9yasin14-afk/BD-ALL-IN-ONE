import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiUrl } from '../lib/directoryClient';
import { OfficialLogo } from '../components/OfficialLogo';

export function AboutPage() {
  const { lang } = useApp();
  return (
    <div className="space-y-6">
      <div className="bg-white/95 border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-6">
          <OfficialLogo className="h-14 w-auto" />
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
            {lang === 'bn' ? 'BD ALL IN ONE সম্পর্কে' : 'About BD ALL IN ONE'}
          </h1>
        </div>

        <div className="space-y-4 text-slate-700 leading-relaxed text-sm sm:text-base">
          <p>
            {lang === 'bn'
              ? 'BD ALL IN ONE হলো বাংলাদেশের একটি স্বতন্ত্র ও সুশৃঙ্খল ডিজিটাল ওয়েবসাইট ডিরেক্টরি। সরকারি পোর্টাল, মন্ত্রণালয়, শিক্ষা বোর্ড, ব্যাংক, হাসপাতাল, পরিবহন, ইউটিলিটি, ব্যবসা এবং ৬৪ জেলার তথ্য বাতায়ন এক ঠিকানায় সহজে খুঁজে পাওয়ার জন্য এটি তৈরি করা হয়েছে।'
              : 'BD ALL IN ONE is an independent Bangladesh website directory created to organize official national portals, ministries, education boards, banks, hospitals, transport, utilities, business platforms, and 64-district portals in one accessible public index.'}
          </p>
          <p>
            {lang === 'bn'
              ? 'প্রতিটি তালিকাভুক্ত ওয়েবসাইট সরাসরি মূল ও যাচাইকৃত ডোমেইন লিংকের মাধ্যমে সংযুক্ত এবং এটি কোনো সরকারি সংস্থা নয়; প্রতিটি ওয়েবসাইট সংশ্লিষ্ট প্রতিষ্ঠানের নিজস্ব মালিকানায় পরিচালিত।'
              : 'Every listing links directly to the original domain of its respective government body or private organization. BD ALL IN ONE is an independent directory and does not represent any government agency.'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { lang, settings } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSent(false);
    setSubmitting(true);
    try {
      const res = await fetch(apiUrl('/api/contact'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to send message.');
        return;
      }
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Network error sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white/95 border border-slate-200 rounded-2xl p-6 sm:p-8">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 mb-2">
          {lang === 'bn' ? 'যোগাযোগ করুন' : 'Contact'}
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          {lang === 'bn'
            ? 'ত্রুটি সংশোধন, ভাঙা লিংক রিপোর্ট বা নতুন বাংলাদেশের ওয়েবসাইট সংযোজনের পরামর্শ দিতে বার্তা পাঠান।'
            : 'Report broken links, suggest missing official Bangladesh websites, or request a correction.'}
        </p>

        <div className="mb-6 pb-4 border-b border-slate-100 text-xs text-slate-600 flex flex-wrap gap-6">
          <span>
            Email:{' '}
            <a
              href={`mailto:${settings?.contact_email || 'T9YASIN14@GMAIL.COM'}`}
              className="font-mono font-semibold text-[#006A4E] hover:underline"
            >
              {settings?.contact_email || 'T9YASIN14@GMAIL.COM'}
            </a>
          </span>
          <span>
            Location:{' '}
            <strong className="text-slate-900">
              {lang === 'bn'
                ? settings?.contact_address_bn || 'ঢাকা, বাংলাদেশ'
                : settings?.contact_address_en || 'Dhaka, Bangladesh'}
            </strong>
          </span>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}
        {sent && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#006A4E]" aria-hidden="true" />
            <span>
              {lang === 'bn'
                ? 'আপনার বার্তা সফলভাবে সংরক্ষিত হয়েছে।'
                : 'Your message has been received and recorded.'}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="c-name" className="block text-xs font-medium text-slate-700 mb-1">
                {lang === 'bn' ? 'আপনার নাম' : 'Your Name'}
              </label>
              <input
                id="c-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30"
              />
            </div>
            <div>
              <label htmlFor="c-email" className="block text-xs font-medium text-slate-700 mb-1">
                {lang === 'bn' ? 'ইমেইল' : 'Email'}
              </label>
              <input
                id="c-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30"
              />
            </div>
          </div>

          <div>
            <label htmlFor="c-subject" className="block text-xs font-medium text-slate-700 mb-1">
              {lang === 'bn' ? 'বিষয়' : 'Subject'}
            </label>
            <input
              id="c-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full h-11 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30"
            />
          </div>

          <div>
            <label htmlFor="c-message" className="block text-xs font-medium text-slate-700 mb-1">
              {lang === 'bn' ? 'বার্তা' : 'Message'}
            </label>
            <textarea
              id="c-message"
              required
              minLength={10}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-[#006A4E] hover:bg-[#00543E] rounded-lg"
          >
            {lang === 'bn' ? 'বার্তা পাঠান' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  const { lang } = useApp();
  return (
    <div className="bg-white/95 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 text-sm text-slate-700 leading-relaxed">
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
        {lang === 'bn' ? 'গোপনীয়তা নীতি (Privacy Policy)' : 'Privacy Policy'}
      </h1>
      <p>
        {lang === 'bn'
          ? 'BD ALL IN ONE সম্পূর্ণভাবে উন্মুক্ত একটি ওয়েবসাইট ডিরেক্টরি। ব্রাউজ, অনুসন্ধান এবং ক্যাটাগরি ফিল্টার করার জন্য কোনো অ্যাকাউন্ট বা নিবন্ধনের প্রয়োজন নেই।'
          : 'BD ALL IN ONE is a publicly accessible website directory. No user account or registration is required to browse, search, or open listed websites.'}
      </p>
      <p>
        {lang === 'bn'
          ? 'আপনি যে ওয়েবসাইটগুলো সংরক্ষণ (Bookmark) করেন তা শুধুমাত্র আপনার ব্রাউজারের লোকাল স্টোরেজে সংরক্ষিত থাকে। যোগাযোগ ফর্মের মাধ্যমে পাঠানো বার্তাগুলো শুধুমাত্র ডিরেক্টরি সংশোধন ও সহায়তার উদ্দেশ্যে ব্যবহৃত হয়।'
          : 'Saved website bookmarks and language preferences are stored strictly inside your own browser local storage. Messages submitted via the Contact page are used solely to review directory corrections or link inquiries.'}
      </p>
    </div>
  );
}

export function TermsPage() {
  const { lang } = useApp();
  return (
    <div className="bg-white/95 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 text-sm text-slate-700 leading-relaxed">
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
        {lang === 'bn' ? 'ব্যবহারের শর্তাবলি (Terms of Use)' : 'Terms of Use'}
      </h1>
      <p>
        {lang === 'bn'
          ? 'BD ALL IN ONE একটি স্বতন্ত্র ওয়েবসাইট ডিরেক্টরি। তালিকাভুক্ত বহিরাগত ওয়েবসাইটসমূহের বিষয়বস্তু ও সেবা সংশ্লিষ্ট সরকারি বা বেসরকারি প্রতিষ্ঠানের নিজস্ব নিয়ন্ত্রণে পরিচালিত হয়।'
          : 'BD ALL IN ONE serves as an organized public index of external Bangladesh websites. Each linked portal is operated independently by its respective government body or private organization.'}
      </p>
      <p>
        {lang === 'bn'
          ? 'কোনো ওয়েবসাইটের লিংক পরিবর্তিত বা অনুপলব্ধ হলে অনুগ্রহ করে যোগাযোগ পাতার মাধ্যমে আমাদের জানান।'
          : 'If an external link has moved or becomes unavailable, please notify us via the Contact page so the listing can be updated.'}
      </p>
    </div>
  );
}

export function NotFoundPage() {
  const { lang } = useApp();
  return (
    <div className="bg-white/95 border border-slate-200 rounded-2xl p-12 text-center">
      <div className="font-mono text-5xl font-bold text-[#006A4E] mb-3">404</div>
      <h1 className="font-display font-bold text-2xl text-slate-900">
        {lang === 'bn' ? 'পৃষ্ঠাটি খুঁজে পাওয়া যায়নি' : 'Page Not Found'}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        {lang === 'bn'
          ? 'আপনি যে পৃষ্ঠাটি খুঁজছেন তা সরানো হয়েছে বা বিদ্যমান নেই।'
          : 'The page you requested could not be found in the directory.'}
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex px-5 py-2.5 text-sm font-semibold text-white bg-[#006A4E] hover:bg-[#00543E] rounded-lg"
      >
        {lang === 'bn' ? 'হোমপেজে ফিরে যান' : 'Return to Homepage'}
      </Link>
    </div>
  );
}
