import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  Check,
  Clock,
  CreditCard,
  Download,
  ExternalLink,
  Facebook,
  FileText,
  Instagram,
  LayoutDashboard,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  Star,
  Users,
  X,
  Youtube,
} from 'lucide-react';
import { ProspectusModal } from './ProspectusModal';
import { downloadProspectusPdf, getProspectusFilename } from '../utils/prospectus';
import {
  AuthSession,
  Course,
  CourseCategory,
  Inquiry,
  InstituteSettings,
} from '../types';
import { BATCH_OPTIONS, IMG_HERO_LAB, IMG_LOGO } from '../data/seedData';
import { formatDate, formatINR } from '../store/useInstituteStore';

interface PublicWebsiteProps {
  courses: Course[];
  settings: InstituteSettings;
  session: AuthSession | null;
  totalStudentsCount: number;
  onOpenLogin: (tab: 'student' | 'admin') => void;
  onOpenPortal: () => void;
  onSubmitInquiry: (
    payload: Omit<Inquiry, 'id' | 'refCode' | 'status' | 'counselorNote' | 'submittedAt'>
  ) => Inquiry;
}

const CATEGORIES: ('All' | CourseCategory)[] = [
  'All',
  'Office & Accounting',
  'Programming & Data',
  'Design & CAD',
  'Skills & Career',
];

interface TeamMember {
  name: string;
  initials: string;
  photoUrl?: string;
  role: string;
  experience?: string;
  location?: string;
  phone?: string;
  email?: string;
  profile: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Mr. Anil Abaji More',
    initials: 'AM',
    photoUrl: '/assets/aistudio/anil_abaji_more_fa9cea3d.jfif',
    role: 'Founder & Principal Trainer',
    experience: '20 Years',
    profile:
      'Mr. Anil Abaji More is the founder of Yash Computers, bringing 20 years of rich experience in computer education, with deep expertise in Tally and Advanced Courses. Over the last two decades, he has guided thousands of students toward successful careers. Under his leadership, Yash Computers has earned a strong reputation as a trusted educational institute in Pune. He is widely appreciated by students for his ability to simplify complex concepts and deliver practical, industry-ready training.',
  },
  {
    name: 'Mrs. Prajakta Anil More',
    initials: 'PM',
    photoUrl: '/assets/aistudio/prajakta_anil_more_photo_955ea10b.jfif',
    role: 'Sub-Coordinator',
    experience: '15 Years',
    profile:
      'Mrs. Prajakta Anil More has been efficiently serving as the Sub-Coordinator at Yash Computers for the past 15 years. She plays a vital role in overseeing daily institute operations, batch scheduling, examination coordination, and smooth academic administration. Her extensive experience ensures a well-organized, supportive, and welcoming environment for both students and parents.',
  },
  {
    name: 'Ms. Neha Naykin',
    initials: 'NN',
    photoUrl: '/assets/aistudio/neha_naykin_e0ae4337.jfif',
    role: 'Counselor',
    experience: '5 Years',
    profile:
      'Ms. Neha Naykin has been working as a Counselor at Yash Computers for the past 5 years. She helps prospective students choose the right courses by understanding their interests, academic backgrounds, and career goals. From guiding students through the admission process to resolving their queries, she ensures every new learner begins their educational journey with clarity and confidence.',
  },
  {
    name: 'Mr. Atul Dashrath Hatagale',
    initials: 'AH',
    role: 'Senior Trainer / Staff',
    experience: '5 Years',
    profile:
      'Mr. Atul Hatagale has been an experienced trainer at Yash Computers for the past 5 years. He specializes in teaching Tally, MS-CIT, and various Advanced Courses. Known for his engaging teaching style and strong focus on hands-on practical sessions, he helps students build a solid foundation in their subjects and achieve excellent results in their examinations.',
  },
  {
    name: 'Mr. Chetan Anand Ingale',
    initials: 'CI',
    photoUrl: '/assets/aistudio/IMG-20261030-WA0053_6c750320.jpg',
    role: 'Hardware & Networking Trainer',
    location: 'Bibwewadi, Pune',
    profile:
      'Mr. Chetan Anand Ingale leads the Hardware and Networking training department at Yash Computers. With a strong emphasis on hands-on practical learning over purely theoretical instruction, he ensures that students gain real-world technical expertise. He teaches PC assembling, operating system installation, hardware and software troubleshooting, and networking setup in a clear and easy-to-understand manner. Upholding Yash Computers\u2019 20+ year legacy of excellence, he plays a key role in making students confident, self-reliant, and job-ready for today\u2019s IT and technical industry.',
  },
  {
    name: 'Pratiksha Tukaram Parshe',
    initials: 'PP',
    photoUrl: '/assets/aistudio/IMG-20260423-WA0004_f3d9a970.jpg',
    role: 'Head of Marketing Department',
    experience: '5+ Years',
    email: 'parshepratiksha6@gmail.com',
    profile:
      'Pratiksha Tukaram Parshe has been successfully leading the Marketing Department at Yash Computers, Bibwewadi, Pune, for the past 5 years. She plays a key role in expanding the institute\u2019s reach, sharing accurate course information with aspiring students, and strengthening the institute\u2019s brand value. With strong communication skills, sharp market understanding, and a student-first approach, she has built lasting trust among students and parents alike. Through effective planning of both digital and offline marketing campaigns, she consistently contributes to positioning Yash Computers as a leading computer training institute.',
  },
  {
    name: 'Abdul Kadar Mahajan',
    initials: 'AM',
    photoUrl: '/assets/aistudio/Screenshot_20261222-143216_WhatsApp_Business__1__dd9ddd72.png',
    role: 'Exam Controller',
    experience: '10+ Years',
    profile:
      'Abdul Kadar Mahajan has been serving as the Exam Controller at Yash Computers, Bibwewadi, Pune, for the past 10 years. With his disciplined approach and meticulous attention to detail, he plays a vital role in planning, coordinating, and conducting all institute examinations smoothly and transparently. Backed by a decade of experience, he ensures fair evaluation, timely results, and a supportive environment for students during assessments. His dedication and consistency make him a trusted pillar of academic excellence at Yash Computers.',
  },
  {
    name: 'Girish Naik',
    initials: 'GN',
    photoUrl: '/assets/aistudio/IMG-20261222-WA0006__1__fa850a61.jpg',
    role: 'Exam Controller',
    experience: '4+ Years',
    profile:
      'Girish Naik has been serving as an Exam Controller at Yash Computers, Bibwewadi, Pune, for the past 4 years. He plays a key role in organizing, coordinating, and managing examinations smoothly across various computer courses at the institute. With 4 years of dedicated experience, a calm demeanor, and strong attention to detail, he ensures transparent evaluations and provides supportive guidance to students during assessments. His consistent efforts help maintain high academic standards at Yash Computers.',
  },
  {
    name: 'Jyothi Dinesh Rathod',
    initials: 'JR',
    photoUrl: '/assets/aistudio/IMG-20261230-WA0008_c3b829c7.jpg',
    role: 'Advanced Excel & MS-CIT Instructor (Staff)',
    experience: '1 Year',
    profile:
      'Jyothi Dinesh Rathod works as an Advanced Excel and MS-CIT instructor at Yash Computers. With 1 year of experience in the field, she focuses on delivering clear, practical, and easy-to-follow computer and Excel training to students.',
  },
  {
    name: 'Mr. Juned Khan',
    initials: 'JK',
    photoUrl: '/assets/aistudio/1798806195312_3abf7d88.png',
    role: 'Graphic Designer',
    experience: '1 Year',
    profile:
      'Mr. Juned Khan is a creative and dedicated Graphic Designer at Yash Computers with 1 year of experience in visual design. He specializes in crafting clean, modern, and engaging designs tailored to institutional and client needs\u2014including social media graphics, banners, posters, logos, visiting cards, and promotional materials. Focused on visual quality and attention to detail, he helps bring ideas to life through impactful design.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Kiran Bhosale',
    role: 'Junior Accountant, Deshmukh Traders',
    course: 'Tally Prime with GST',
    quote:
      'Before joining I only knew textbook debit and credit rules. Eight weeks of live voucher entry and GST return filing helped me clear my first accounting interview right after finishing the batch.',
  },
  {
    name: 'Tanvi Ranade',
    role: 'Frontend Intern, Codeline Studio',
    course: 'Full-Stack Web Development',
    quote:
      'Small batch sizes meant our instructor reviewed every React component I built. I walked into interviews with three deployed projects instead of just a course completion slip.',
  },
  {
    name: 'Nikhil Pawar',
    role: 'CAD Draftsman, Apex Civil Consultants',
    course: 'AutoCAD 2D & 3D',
    quote:
      'The drafting sheets in Lab A matched the exact layer and plotting standards used by civil offices in Pune. Having morning lab hours also let me finish college classes in parallel.',
  },
];

function TeamAvatar({
  photoUrl,
  name,
  initials,
}: {
  photoUrl?: string;
  name: string;
  initials: string;
}) {
  const [failed, setFailed] = useState(false);

  if (photoUrl && !failed) {
    return (
      <img
        src={photoUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 bg-white object-cover object-top"
      />
    );
  }

  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 font-display text-lg font-bold text-[#0F172A]">
      {initials}
    </div>
  );
}

function SafeCourseImage({ src, alt, title }: { src: string; alt: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-center">
        <BookOpen className="h-8 w-8 text-slate-400" />
        <p className="mt-2 text-xs font-medium text-slate-600">{title}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export function PublicWebsite({
  courses,
  settings,
  session,
  totalStudentsCount,
  onOpenLogin,
  onOpenPortal,
  onSubmitInquiry,
}: PublicWebsiteProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | CourseCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [prospectusCourse, setProspectusCourse] = useState<Course | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroFailed, setHeroFailed] = useState(false);

  // Inquiry form state
  const runningCourses = useMemo(
    () => courses.filter((c) => c.status === 'Running'),
    [courses]
  );

  const [inqName, setInqName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqCourseId, setInqCourseId] = useState(runningCourses[0]?.id || '');
  const [inqBatch, setInqBatch] = useState(BATCH_OPTIONS[0]);
  const [inqMessage, setInqMessage] = useState('');
  const [inqError, setInqError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<Inquiry | null>(null);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return runningCourses.filter((c) => {
      const matchCat = activeCategory === 'All' || c.category === activeCategory;
      const matchSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [runningCourses, activeCategory, searchQuery]);

  const jumpToInquiryWithCourse = (courseId: string) => {
    setInqCourseId(courseId);
    setSubmittedRef(null);
    setSelectedCourse(null);
    const el = document.getElementById('inquire');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInqError('');

    const cleanName = inqName.trim();
    const cleanPhone = inqPhone.replace(/\D/g, '');
    const cleanEmail = inqEmail.trim();

    if (cleanName.length < 2) {
      setInqError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length < 10) {
      setInqError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setInqError('Please enter a valid email address.');
      return;
    }

    const chosenCourseId = inqCourseId || runningCourses[0]?.id || '';
    const record = onSubmitInquiry({
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      courseId: chosenCourseId,
      preferredBatch: inqBatch,
      message: inqMessage.trim(),
    });

    setSubmittedRef(record);
    setInqName('');
    setInqPhone('');
    setInqEmail('');
    setInqMessage('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6">
          {/* Zone 1: Brand mark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <img
              src={IMG_LOGO}
              alt={`${settings.name} logo`}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-md object-contain bg-white shrink-0"
            />
            <span>{settings.name}</span>
          </a>

          {/* Zone 2: 5 clean single-line text links */}
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a
              href="#courses"
              className="transition-colors hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Courses
            </a>
            <a
              href="#software"
              className="transition-colors hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Software
            </a>
            <a
              href="#about"
              className="transition-colors hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              About
            </a>
            <a
              href="#inquire"
              className="transition-colors hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Inquire
            </a>
            <button
              type="button"
              onClick={() => onOpenLogin('admin')}
              className="transition-colors hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Admin
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            {session ? (
              <button
                type="button"
                onClick={onOpenPortal}
                className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Portal
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenLogin('student')}
                className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Student Login
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-6 py-4 md:hidden">
            <nav className="flex flex-col gap-3 text-sm font-medium text-slate-700">
              <a href="#courses" onClick={() => setMobileMenuOpen(false)}>Courses</a>
              <a href="#software" onClick={() => setMobileMenuOpen(false)}>Software</a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
              <a href="#inquire" onClick={() => setMobileMenuOpen(false)}>Inquire</a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin('admin');
                }}
                className="text-left cursor-pointer"
              >
                Admin Console
              </button>
            </nav>
          </div>
        )}
      </header>

      <main id="top">
        {/* Hero Split Section */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-6 py-12 lg:py-16">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-5">
                <p className="text-xs font-medium text-slate-500">
                  MKCL Authorized Learning Center <span aria-hidden="true">·</span> 20 Years in Pune
                </p>
                <h1
                  className="mt-4 font-display font-bold tracking-tight text-slate-900 text-balance leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)' }}
                >
                  Practical computer education built for real careers.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                  Small-batch lab training in accounting, software programming, office automation, and design—paired with a live student login portal and complete institute management software.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <a
                    href="#courses"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
                  >
                    Explore Running Courses
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#inquire"
                    className="text-sm font-medium text-slate-700 underline underline-offset-4 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
                  >
                    Book a free demo class
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="h-full min-h-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:aspect-[16/10]">
                  {heroFailed ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-8 text-center">
                      <LayoutDashboard className="h-10 w-10 text-slate-400" />
                      <p className="mt-3 font-display text-lg font-semibold text-slate-700">
                        {settings.name} Computer Lab
                      </p>
                      <p className="mt-1 text-xs text-slate-500">Hands-on workstations for every enrolled student</p>
                    </div>
                  ) : (
                    <img
                      src={IMG_HERO_LAB}
                      alt="Students learning in the sunlit computer training lab at Yash Computers"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Full-width 4-column proof strip below hero split */}
            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-slate-200 pt-8 md:grid-cols-4">
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  20 Years
                </p>
                <p className="mt-1 text-xs text-slate-500">MKCL authorized center in Pune</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  10,000+
                </p>
                <p className="mt-1 text-xs text-slate-500">Students trained & placed</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  50+
                </p>
                <p className="mt-1 text-xs text-slate-500">Vocational & professional courses</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  1 : 1
                </p>
                <p className="mt-1 text-xs text-slate-500">Dedicated desktop per student</p>
              </div>
            </div>
          </div>
        </section>

        {/* Running Courses Catalog */}
        <section id="courses" className="mx-auto max-w-7xl px-6 py-20">
          <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#1D4ED8]">01. Course Catalog</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Courses currently running at Yash Computers
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Every program listed below is live-synced with our institute schedule. Select any course to inspect its full syllabus or reserve a seat for the upcoming batch.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search courses..."
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none sm:w-56"
                />
              </div>
            </div>
          </div>

          {/* Interactive category filter bar (functional segmented buttons) */}
          <div className="mt-6 flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 w-fit">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredCourses.length === 0 ? (
            <div className="mt-10 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
              <p className="text-sm font-medium text-slate-900">No matching courses found.</p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing your search or selecting another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course, idx) => (
                <article
                  key={course.id}
                  className={`group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300 ${
                    idx === 0 && activeCategory === 'All' && !searchQuery ? 'lg:col-span-2 lg:flex-row' : ''
                  }`}
                >
                  <div
                    className={`overflow-hidden bg-slate-100 ${
                      idx === 0 && activeCategory === 'All' && !searchQuery
                        ? 'aspect-[4/3] lg:aspect-auto lg:w-[46%] shrink-0'
                        : 'aspect-[4/3]'
                    }`}
                  >
                    <SafeCourseImage
                      src={course.imageUrl}
                      alt={course.title}
                      title={course.title}
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs text-slate-500">
                        <span className="font-mono tabular-nums">{course.code}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{course.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{course.duration}</span>
                      </p>
                      <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-slate-900">
                        {course.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                        {course.description}
                      </p>
                      <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                        <p className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{course.batchTimings}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <CalendarCheck className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="tabular-nums">
                            Next batch starts {formatDate(course.nextStartDate)} · {course.seatsTotal} seats
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-[11px] text-slate-500">Course fee</p>
                        <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {course.feeLabel || formatINR(course.fee)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {course.pdfUrl && (
                          <button
                            type="button"
                            onClick={() => setProspectusCourse(course)}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-2 text-xs font-medium text-[#1D4ED8] transition-colors hover:bg-blue-100 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            PDF
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedCourse(course)}
                          className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Syllabus
                        </button>
                        <button
                          type="button"
                          onClick={() => jumpToInquiryWithCourse(course.id)}
                          className="rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Inquire
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Complete Official Prospectus PDF Downloads Table */}
          <div className="mt-16 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-end">
              <div>
                <h3 className="font-display text-lg font-bold tracking-tight text-slate-900">
                  Official Course Prospectuses (PDF)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  View or download detailed Marathi & English syllabus brochures for all{' '}
                  <span className="font-mono tabular-nums">
                    {runningCourses.filter((c) => Boolean(c.pdfUrl)).length}
                  </span>{' '}
                  running courses.
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Course</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">Duration</th>
                    <th className="px-6 py-3 text-right">Brochure</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {runningCourses
                    .filter((c) => Boolean(c.pdfUrl))
                    .map((c) => {
                      const dlName = getProspectusFilename(c.code, c.title);
                      return (
                        <tr key={c.id} className="hover:bg-slate-50">
                          <td className="px-6 py-3">
                            <p className="text-xs font-semibold text-slate-900">{c.title}</p>
                            {c.certification && (
                              <p className="text-[11px] text-slate-500">{c.certification}</p>
                            )}
                          </td>
                          <td className="px-6 py-3 text-xs text-slate-600 whitespace-nowrap">
                            {c.category}
                          </td>
                          <td className="px-6 py-3 text-xs text-slate-600 whitespace-nowrap tabular-nums">
                            {c.duration}
                          </td>
                          <td className="px-6 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => setProspectusCourse(c)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                              >
                                <FileText className="h-3.5 w-3.5" />
                                View PDF
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (c.pdfUrl) void downloadProspectusPdf(c.pdfUrl, dlName);
                                }}
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" />
                                Download
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Institute Management Software Showcase */}
        <section id="software" className="border-y border-slate-200 bg-white py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#1D4ED8]">02. Institute Management Software</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance">
                  Built-in software to run every batch, fee, and inquiry.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  Yash Computers operates on an integrated academic management workspace. Changes to courses, attendance sheets, fee receipts, or notices sync directly between the front desk and every student's portal.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => (session?.role === 'admin' ? onOpenPortal() : onOpenLogin('admin'))}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Launch Management Console
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => (session?.role === 'student' ? onOpenPortal() : onOpenLogin('student'))}
                    className="text-sm font-medium text-slate-700 underline underline-offset-4 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Try Student Login
                  </button>
                </div>
                <p className="mt-4 text-xs text-slate-500">
                  Currently managing <span className="font-mono font-medium text-slate-700 tabular-nums">{totalStudentsCount}</span> student records and{' '}
                  <span className="font-mono font-medium text-slate-700 tabular-nums">{runningCourses.length}</span> active batches in this workspace.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-x-8 gap-y-8 border-t border-slate-200 pt-8 sm:grid-cols-2 lg:col-span-7 lg:border-t-0 lg:border-l lg:pl-12 lg:pt-0">
                <div>
                  <Users className="h-5 w-5 text-[#1D4ED8]" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
                    Student Directory & ID Cards
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Enroll students with auto-generated roll numbers, assign batches, issue portal credentials, and print formatted student ID cards.
                  </p>
                </div>
                <div>
                  <CalendarCheck className="h-5 w-5 text-[#1D4ED8]" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
                    Daily Batch Attendance
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Mark Present, Absent, or Leave across an entire course batch in seconds. Percentages calculate automatically inside the student portal.
                  </p>
                </div>
                <div>
                  <CreditCard className="h-5 w-5 text-[#1D4ED8]" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
                    Fee Ledger & Printable Receipts
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Track installment payments, pending dues by student, and generate official numbered receipts ready for printing or PDF saving.
                  </p>
                </div>
                <div>
                  <Mail className="h-5 w-5 text-[#1D4ED8]" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
                    Inquiry CRM & One-Click Enroll
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Every admission inquiry submitted on this page lands inside the counselor queue with status tracking and one-click student conversion.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About Yash Computers, Our Team & Graduate Outcomes */}
        <section id="about" className="mx-auto max-w-7xl px-6 py-20 space-y-16">
          {/* About Overview */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#1D4ED8]">03. About Yash Computers</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Two decades of practical computer education in Pune.
              </h2>
              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-slate-200 pt-5">
                <div>
                  <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">20 Yrs</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">MKCL Center</p>
                </div>
                <div>
                  <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">10,000+</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Alumni Trained</p>
                </div>
                <div>
                  <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">50+</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Total Courses</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-sm leading-relaxed text-slate-600 lg:col-span-7">
              <p>
                Yash Computers is an authorized learning center of the Maharashtra Knowledge Corporation Limited (MKCL) in Pune, dedicated to delivering quality computer education for the past 20 years. Over this remarkable journey, more than 10,000 students have successfully completed their training with us and are now working in well-placed, reputable positions across various industries.
              </p>
              <p>
                To prepare students for rapidly evolving technology and modern job markets, we offer over 50 diverse vocational and professional courses. Our curriculum includes MS-CIT, TallyPrime, Advanced Excel, MS-Office with AI, Programming Languages (C, C++, Java, Python), Data Analytics (SQL, Power BI, Tableau), Graphic Design, AutoCAD, Digital Marketing, Hardware &amp; Networking, and Typing (English/Marathi 30 &amp; 40 WPM), among many others.
              </p>
            </div>
          </div>

          {/* Our Team */}
          <div className="border-t border-slate-200 pt-14">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#1D4ED8]">Our Team</p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 text-balance">
                Experienced educators and staff guiding every learner.
              </h3>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {TEAM_MEMBERS.map((member) => (
                <article
                  key={member.name}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 last:odd:md:col-span-2"
                >
                  <div className="flex items-start gap-4">
                    <TeamAvatar
                      photoUrl={member.photoUrl}
                      name={member.name}
                      initials={member.initials}
                    />
                    <div className="min-w-0 pt-1">
                      <h4 className="font-display text-lg font-semibold text-slate-900">
                        {member.name}
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">{member.role}</span>
                        {member.experience && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="tabular-nums">{member.experience} Experience</span>
                          </>
                        )}
                        {member.location && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>{member.location}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 max-w-4xl text-sm leading-relaxed text-slate-600">
                    {member.profile}
                  </p>
                  {(member.phone || member.email) && (
                    <div className="mt-auto pt-5">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                        {member.phone && (
                          <a
                            href={`tel:+91${member.phone.replace(/\D/g, '')}`}
                            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-[#1D4ED8] transition-colors tabular-nums"
                          >
                            <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            {member.phone}
                          </a>
                        )}
                        {member.email && (
                          <a
                            href={`mailto:${member.email}`}
                            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-[#1D4ED8] transition-colors break-all"
                          >
                            <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            {member.email}
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>

          {/* Graduate Outcomes & Google Reviews */}
          <div className="border-t border-slate-200 pt-14">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#1D4ED8]">Graduate Outcomes</p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 text-balance">
                  Hands-on lab training backed by real student results.
                </h3>
              </div>
              {settings.googleReviewUrl && (
                <a
                  href={settings.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 w-fit"
                >
                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                  Read &amp; Write a Google Review
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              )}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <figure key={item.name} className="flex flex-col justify-between">
                  <blockquote className="text-sm leading-relaxed text-slate-700">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-6 border-t border-slate-200 pt-4">
                    <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{item.role}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#1D4ED8]">{item.course}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Admission Inquiry Form */}
        <section id="inquire" className="border-t border-slate-200 bg-white py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#1D4ED8]">04. Admission Inquiry</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance">
                  Request batch details or schedule a free lab demo.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  Submit your preferred course and batch timing. Our counselor will reach out with syllabus notes, installment plans, and upcoming seat availability. Every inquiry is immediately logged in the Institute Management Software.
                </p>

                <dl className="mt-8 space-y-4 border-t border-slate-200 pt-6 text-sm text-slate-600">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <dd>{settings.address}</dd>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <dd className="tabular-nums">{settings.phone}</dd>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <dd>{settings.email}</dd>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <dd>{settings.hours}</dd>
                  </div>
                </dl>

                {/* Connect & Social Links */}
                {(() => {
                  const waDigits = (settings.whatsappNumber || '').replace(/\D/g, '');
                  const waHref = waDigits
                    ? `https://wa.me/${waDigits.length === 10 ? `91${waDigits}` : waDigits}?text=${encodeURIComponent('Hello Yash Computers, I would like information about your courses and upcoming batches.')}`
                    : '';
                  return (
                    <div className="mt-7 border-t border-slate-200 pt-6">
                      <p className="text-xs font-medium text-slate-700">Connect with Yash Computers</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803D] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#166534] whitespace-nowrap shrink-0"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp ({settings.whatsappNumber})
                          </a>
                        )}
                        {settings.googleBusinessUrl && (
                          <a
                            href={settings.googleBusinessUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                          >
                            <MapPin className="h-3.5 w-3.5 text-slate-500" />
                            Google Profile
                            <ExternalLink className="h-3 w-3 text-slate-400" />
                          </a>
                        )}
                        {settings.instagramUrl && (
                          <a
                            href={settings.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                          >
                            <Instagram className="h-3.5 w-3.5 text-slate-500" />
                            Instagram
                          </a>
                        )}
                        {settings.youtubeUrl && (
                          <a
                            href={settings.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                          >
                            <Youtube className="h-3.5 w-3.5 text-slate-500" />
                            YouTube
                          </a>
                        )}
                        {settings.facebookUrl && (
                          <a
                            href={settings.facebookUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                          >
                            <Facebook className="h-3.5 w-3.5 text-slate-500" />
                            Facebook
                          </a>
                        )}
                        {settings.googleReviewUrl && (
                          <a
                            href={settings.googleReviewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                          >
                            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                            Google Reviews
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
                  {submittedRef ? (
                    <div className="py-6">
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                        <Check className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 font-display text-2xl font-bold text-slate-900">
                        Inquiry received — thank you, {submittedRef.name}.
                      </h3>
                      <p className="mt-2 text-sm text-slate-600">
                        Your admission request has been saved to our front-desk queue. Keep your reference number handy when visiting the campus.
                      </p>
                      <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 text-xs sm:grid-cols-3">
                        <div>
                          <p className="text-slate-500">Reference No.</p>
                          <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                            {submittedRef.refCode}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">Course Selected</p>
                          <p className="mt-1 font-medium text-slate-900">
                            {courses.find((c) => c.id === submittedRef.courseId)?.title || '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">Preferred Batch</p>
                          <p className="mt-1 font-medium text-slate-900">
                            {submittedRef.preferredBatch.split('·')[0].trim()}
                          </p>
                        </div>
                      </div>
                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSubmittedRef(null)}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Submit Another Inquiry
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenLogin('admin')}
                          className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          View in Admin Console →
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleInquirySubmit} className="space-y-5">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="inq-name" className="block text-xs font-medium text-slate-700">
                            Full Name *
                          </label>
                          <input
                            id="inq-name"
                            type="text"
                            required
                            value={inqName}
                            onChange={(e) => setInqName(e.target.value)}
                            placeholder="e.g. Rahul Deshpande"
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                          />
                        </div>
                        <div>
                          <label htmlFor="inq-phone" className="block text-xs font-medium text-slate-700">
                            Mobile Number *
                          </label>
                          <input
                            id="inq-phone"
                            type="tel"
                            required
                            value={inqPhone}
                            onChange={(e) => setInqPhone(e.target.value)}
                            placeholder="10-digit mobile number"
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100 tabular-nums"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="inq-email" className="block text-xs font-medium text-slate-700">
                            Email Address *
                          </label>
                          <input
                            id="inq-email"
                            type="email"
                            required
                            value={inqEmail}
                            onChange={(e) => setInqEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                          />
                        </div>
                        <div>
                          <label htmlFor="inq-course" className="block text-xs font-medium text-slate-700">
                            Course of Interest *
                          </label>
                          <select
                            id="inq-course"
                            value={inqCourseId}
                            onChange={(e) => setInqCourseId(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                          >
                            {runningCourses.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.title} ({c.duration})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="inq-batch" className="block text-xs font-medium text-slate-700">
                          Preferred Batch Timing
                        </label>
                        <select
                          id="inq-batch"
                          value={inqBatch}
                          onChange={(e) => setInqBatch(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                        >
                          {BATCH_OPTIONS.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="inq-message" className="block text-xs font-medium text-slate-700">
                          Questions or Background (Optional)
                        </label>
                        <textarea
                          id="inq-message"
                          rows={3}
                          value={inqMessage}
                          onChange={(e) => setInqMessage(e.target.value)}
                          placeholder="Tell us about your current experience or fee installment preferences..."
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                        />
                      </div>

                      {inqError && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                          {inqError}
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full rounded-lg bg-[#1D4ED8] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] sm:w-auto cursor-pointer"
                      >
                        Submit Admission Inquiry
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <img
                src={IMG_LOGO}
                alt={`${settings.name} logo`}
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-md bg-white p-0.5 object-contain border border-slate-200 shrink-0"
              />
              <div>
                <p className="font-display text-base font-bold tracking-tight text-slate-900">
                  {settings.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{settings.address}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
              <a href="#courses" className="hover:text-slate-900 whitespace-nowrap">Courses</a>
              <a href="#software" className="hover:text-slate-900 whitespace-nowrap">Software</a>
              <a href="#inquire" className="hover:text-slate-900 whitespace-nowrap">Inquire</a>
              <button
                type="button"
                onClick={() => onOpenLogin('student')}
                className="hover:text-slate-900 whitespace-nowrap cursor-pointer"
              >
                Student Login
              </button>
              <button
                type="button"
                onClick={() => onOpenLogin('admin')}
                className="hover:text-slate-900 whitespace-nowrap cursor-pointer"
              >
                Admin Console
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-4 text-xs text-slate-500 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 whitespace-nowrap"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  Instagram
                </a>
              )}
              {settings.youtubeUrl && (
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 whitespace-nowrap"
                >
                  <Youtube className="h-3.5 w-3.5" />
                  YouTube
                </a>
              )}
              {settings.whatsappNumber && (
                <a
                  href={`https://wa.me/${(() => {
                    const d = settings.whatsappNumber.replace(/\D/g, '');
                    return d.length === 10 ? `91${d}` : d;
                  })()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 whitespace-nowrap"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              )}
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 whitespace-nowrap"
                >
                  <Facebook className="h-3.5 w-3.5" />
                  Facebook
                </a>
              )}
              {settings.googleBusinessUrl && (
                <a
                  href={settings.googleBusinessUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 whitespace-nowrap"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Google Business Profile
                </a>
              )}
              {settings.googleReviewUrl && (
                <a
                  href={settings.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 whitespace-nowrap"
                >
                  <Star className="h-3.5 w-3.5" />
                  Google Reviews
                </a>
              )}
            </div>
            <p>© {new Date().getFullYear()} {settings.name}. Local browser storage active.</p>
          </div>
        </div>
      </footer>

      {/* Syllabus Detail Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
              <div>
                <p className="text-xs text-slate-500">
                  <span className="font-mono">{selectedCourse.code}</span> · {selectedCourse.category} · {selectedCourse.duration}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                  {selectedCourse.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                aria-label="Close syllabus"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto px-6 py-6">
              <p className="text-sm leading-relaxed text-slate-600">{selectedCourse.description}</p>

              <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-slate-500">Tuition Fee</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {selectedCourse.feeLabel || formatINR(selectedCourse.fee)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Next Batch</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {formatDate(selectedCourse.nextStartDate)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Seat Capacity</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {selectedCourse.seatsTotal} students
                  </p>
                </div>
              </div>

              {(selectedCourse.eligibility || selectedCourse.certification || selectedCourse.documentsRequired) && (
                <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-3">
                  {selectedCourse.eligibility && (
                    <div>
                      <dt className="text-slate-500">Eligibility</dt>
                      <dd className="mt-0.5 font-medium text-slate-800">{selectedCourse.eligibility}</dd>
                    </div>
                  )}
                  {selectedCourse.certification && (
                    <div>
                      <dt className="text-slate-500">Certification</dt>
                      <dd className="mt-0.5 font-medium text-slate-800">{selectedCourse.certification}</dd>
                    </div>
                  )}
                  {selectedCourse.documentsRequired && (
                    <div>
                      <dt className="text-slate-500">Documents</dt>
                      <dd className="mt-0.5 font-medium text-slate-800">{selectedCourse.documentsRequired}</dd>
                    </div>
                  )}
                </dl>
              )}

              <h4 className="mt-6 text-xs font-semibold text-slate-900">Course Syllabus Modules</h4>
              <ol className="mt-3 divide-y divide-slate-100 border-y border-slate-100">
                {selectedCourse.syllabus.map((mod, idx) => (
                  <li key={mod} className="flex items-center gap-3 py-2.5 text-sm text-slate-700">
                    <span className="font-mono text-xs text-slate-400 tabular-nums w-6">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{mod}</span>
                  </li>
                ))}
              </ol>

              <p className="mt-4 text-xs text-slate-500">
                Batch schedules: {selectedCourse.batchTimings}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <div>
                {selectedCourse.pdfUrl && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = selectedCourse;
                        setSelectedCourse(null);
                        setProspectusCourse(target);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-[#1D4ED8] hover:bg-blue-100 cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      View Prospectus PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedCourse.pdfUrl) {
                          void downloadProspectusPdf(
                            selectedCourse.pdfUrl,
                            getProspectusFilename(selectedCourse.code, selectedCourse.title)
                          );
                        }
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCourse(null)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => jumpToInquiryWithCourse(selectedCourse.id)}
                  className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
                >
                  Inquire for This Batch
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Official PDF Prospectus Viewer Modal */}
      {prospectusCourse && (
        <ProspectusModal
          course={prospectusCourse}
          onClose={() => setProspectusCourse(null)}
          onInquire={jumpToInquiryWithCourse}
        />
      )}
    </div>
  );
}
