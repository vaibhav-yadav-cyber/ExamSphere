import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotices } from '../context/NoticeContext';
import { useLanguage } from '../context/LanguageContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { SCHOOL_INFO } from '../data/content';
import type { NoticeItem } from '../types';
import { ConfirmModal, type ConfirmVariant } from '../components/ConfirmModal';
import { 
  LogOut, Search, Mail, Phone, MessageSquare, Clock, 
  CheckCircle2, Circle, Plus, Trash2, Bell, 
  GraduationCap, Eye, Calendar, BookOpen, ListTodo, 
  CalendarDays, X, School, Shield, RefreshCw
} from 'lucide-react';

// Interfaces
interface ContactQueryRecord {
  id?: string;
  name: string;
  phone: string;
  email?: string | null;
  subject?: string;
  message: string;
  created_at: string;
}

interface HomeworkTask {
  id: string;
  classGrade: string;
  section: string;
  subject: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'normal' | 'important' | 'urgent';
  isCompleted: boolean;
  createdAt: string;
}

interface TimetableSlot {
  periodNumber: number | string;
  timeRange: string;
  isBreak?: boolean;
  breakTitle?: string;
  breakTitleHi?: string;
  subject: string;
  subjectHi: string;
  classGrade: string;
  room: string;
  teacher: string;
  type: 'core' | 'lab' | 'elective' | 'break' | 'activity';
}

const STORAGE_HOMEWORK_KEY = 'sb_teacher_homework_diary';

const DEFAULT_HOMEWORK: HomeworkTask[] = [
  {
    id: 'hw-1',
    classGrade: 'Class 10',
    section: 'A',
    subject: 'Mathematics',
    title: 'द्विघात समीकरण (Quadratic Equations) - प्रश्नावली 4.2',
    description: 'सभी छात्र प्रश्नावली 4.2 के प्रश्न संख्या 1 से 8 तक अपनी फेयर नोटबुक में हल करके कल कक्षा में प्रस्तुत करें।',
    dueDate: '2026-10-27',
    priority: 'important',
    isCompleted: false,
    createdAt: '2026-10-26T08:30:00Z',
  },
  {
    id: 'hw-2',
    classGrade: 'Class 12',
    section: 'B',
    subject: 'Physics',
    title: 'किरण प्रकाशिकी (Ray Optics) - लेंस सूत्र एवं न्यूमेरिकल प्रश्न',
    description: 'लेंस सूत्र (1/f = 1/v - 1/u) एवं अपवर्तनांक पर आधारित 5 न्यूमेरिकल प्रश्न हल करें।',
    dueDate: '2026-10-28',
    priority: 'urgent',
    isCompleted: false,
    createdAt: '2026-10-26T09:15:00Z',
  },
  {
    id: 'hw-3',
    classGrade: 'Class 9',
    section: 'A',
    subject: 'Hindi',
    title: 'कबीर की साखियां - व्याख्या एवं अभ्यास प्रश्न',
    description: 'साखियों के दोहों का भावार्थ याद करें एवं अभ्यास प्रश्न 1 से 5 के उत्तर लिखें।',
    dueDate: '2026-10-27',
    priority: 'normal',
    isCompleted: true,
    createdAt: '2026-10-25T11:00:00Z',
  },
  {
    id: 'hw-4',
    classGrade: 'Class 11',
    section: 'A',
    subject: 'Chemistry',
    title: 'आवर्त सारणी एवं तत्वों का वर्गीकरण (Periodic Classification)',
    description: 's और p ब्लॉक के तत्वों के इलेक्ट्रॉनिक विन्यास का चार्ट अपनी प्रैक्टिकल फाइल में तैयार करें।',
    dueDate: '2026-10-29',
    priority: 'normal',
    isCompleted: false,
    createdAt: '2026-10-26T10:00:00Z',
  },
  {
    id: 'hw-5',
    classGrade: 'Class 8',
    section: 'B',
    subject: 'Science',
    title: 'कोशिका - संरचना एवं प्रकार्य (Cell Structure)',
    description: 'पादप कोशिका (Plant Cell) और जन्तु कोशिका (Animal Cell) का रंगीन स्वच्छ नामांकित चित्र बनाएं।',
    dueDate: '2026-10-27',
    priority: 'important',
    isCompleted: false,
    createdAt: '2026-10-26T11:20:00Z',
  },
];

const TIMETABLE_DATA: Record<string, TimetableSlot[]> = {
  'Monday': [
    { periodNumber: 1, timeRange: '08:30 - 09:15 AM', subject: 'Mathematics', subjectHi: 'गणित', classGrade: 'Class 10-A', room: 'Room 201', teacher: 'Dr. V.K. Singh', type: 'core' },
    { periodNumber: 2, timeRange: '09:15 - 10:00 AM', subject: 'Physics Theory', subjectHi: 'भौतिक विज्ञान', classGrade: 'Class 12-A', room: 'Room 304', teacher: 'Prof. R.K. Sharma', type: 'core' },
    { periodNumber: 3, timeRange: '10:00 - 10:45 AM', subject: 'Hindi Literature', subjectHi: 'हिन्दी साहित्य', classGrade: 'Class 9-B', room: 'Room 102', teacher: 'Mrs. S. Mishra', type: 'core' },
    { periodNumber: 'Break', timeRange: '10:45 - 11:00 AM', isBreak: true, breakTitle: 'Morning Assembly & Prayer', breakTitleHi: 'प्रातःकालीन प्रार्थना एवं राष्ट्रगान', subject: '', subjectHi: '', classGrade: 'All School', room: 'Main Ground', teacher: 'All Faculty', type: 'break' },
    { periodNumber: 4, timeRange: '11:00 - 11:45 AM', subject: 'Chemistry Lab', subjectHi: 'रसायन विज्ञान प्रयोगशाला', classGrade: 'Class 11-A', room: 'Chemistry Lab', teacher: 'Mr. A.K. Yadav', type: 'lab' },
    { periodNumber: 5, timeRange: '11:45 - 12:30 PM', subject: 'English Grammar', subjectHi: 'अंग्रेजी व्याकरण', classGrade: 'Class 10-B', room: 'Room 202', teacher: 'Mr. S.P. Tiwari', type: 'core' },
    { periodNumber: 'Lunch', timeRange: '12:30 - 01:15 PM', isBreak: true, breakTitle: 'Mid-Day Meal & Recess', breakTitleHi: 'मध्याह्न भोजन एवं विश्राम', subject: '', subjectHi: '', classGrade: 'Campus', room: 'Dining Hall / Ground', teacher: 'Staff on Duty', type: 'break' },
    { periodNumber: 6, timeRange: '01:15 - 02:00 PM', subject: 'Social Science', subjectHi: 'सामाजिक विज्ञान', classGrade: 'Class 9-A', room: 'Room 101', teacher: 'Mr. D.N. Gupta', type: 'core' },
    { periodNumber: 7, timeRange: '02:00 - 02:40 PM', subject: 'Computer & IT', subjectHi: 'कंप्यूटर विज्ञान', classGrade: 'Class 8-A', room: 'Computer Lab 1', teacher: 'Mr. V. Maurya', type: 'lab' },
    { periodNumber: 8, timeRange: '02:40 - 03:20 PM', subject: 'Physical Education / Sports', subjectHi: 'शारीरिक शिक्षा एवं खेल', classGrade: 'Class 10-A', room: 'Sports Ground', teacher: 'Coach R. Singh', type: 'activity' },
  ],
  'Tuesday': [
    { periodNumber: 1, timeRange: '08:30 - 09:15 AM', subject: 'Physics Lab', subjectHi: 'भौतिकी प्रयोगशाला', classGrade: 'Class 12-A', room: 'Physics Lab', teacher: 'Prof. R.K. Sharma', type: 'lab' },
    { periodNumber: 2, timeRange: '09:15 - 10:00 AM', subject: 'Mathematics', subjectHi: 'गणित', classGrade: 'Class 10-A', room: 'Room 201', teacher: 'Dr. V.K. Singh', type: 'core' },
    { periodNumber: 3, timeRange: '10:00 - 10:45 AM', subject: 'English Literature', subjectHi: 'अंग्रेजी साहित्य', classGrade: 'Class 11-A', room: 'Room 302', teacher: 'Mr. S.P. Tiwari', type: 'core' },
    { periodNumber: 'Break', timeRange: '10:45 - 11:00 AM', isBreak: true, breakTitle: 'Morning Assembly & Yoga', breakTitleHi: 'प्रातःकालीन सभा एवं योग', subject: '', subjectHi: '', classGrade: 'All School', room: 'Main Ground', teacher: 'All Faculty', type: 'break' },
    { periodNumber: 4, timeRange: '11:00 - 11:45 AM', subject: 'Biology / Botany', subjectHi: 'जीव विज्ञान', classGrade: 'Class 12-B', room: 'Bio Lab', teacher: 'Dr. P. Verma', type: 'core' },
    { periodNumber: 5, timeRange: '11:45 - 12:30 PM', subject: 'Hindi Grammar', subjectHi: 'हिन्दी व्याकरण', classGrade: 'Class 9-A', room: 'Room 101', teacher: 'Mrs. S. Mishra', type: 'core' },
    { periodNumber: 'Lunch', timeRange: '12:30 - 01:15 PM', isBreak: true, breakTitle: 'Mid-Day Meal & Recess', breakTitleHi: 'मध्याह्न भोजन एवं विश्राम', subject: '', subjectHi: '', classGrade: 'Campus', room: 'Dining Hall', teacher: 'Staff on Duty', type: 'break' },
    { periodNumber: 6, timeRange: '01:15 - 02:00 PM', subject: 'Chemistry Theory', subjectHi: 'रसायन विज्ञान', classGrade: 'Class 10-A', room: 'Room 201', teacher: 'Mr. A.K. Yadav', type: 'core' },
    { periodNumber: 7, timeRange: '02:00 - 02:40 PM', subject: 'Sanskrit / Moral Science', subjectHi: 'संस्कृत / नैतिक शिक्षा', classGrade: 'Class 8-B', room: 'Room 105', teacher: 'Acharya R. Pandey', type: 'elective' },
    { periodNumber: 8, timeRange: '02:40 - 03:20 PM', subject: 'Library & Self Study', subjectHi: 'पुस्तकालय वाचन सत्र', classGrade: 'Class 11-A', room: 'Central Library', teacher: 'Librarian In-charge', type: 'activity' },
  ],
  'Wednesday': [
    { periodNumber: 1, timeRange: '08:30 - 09:15 AM', subject: 'Mathematics', subjectHi: 'गणित', classGrade: 'Class 9-A', room: 'Room 101', teacher: 'Dr. V.K. Singh', type: 'core' },
    { periodNumber: 2, timeRange: '09:15 - 10:00 AM', subject: 'Chemistry Theory', subjectHi: 'रसायन विज्ञान', classGrade: 'Class 12-A', room: 'Room 304', teacher: 'Mr. A.K. Yadav', type: 'core' },
    { periodNumber: 3, timeRange: '10:00 - 10:45 AM', subject: 'Physics Problem Session', subjectHi: 'भौतिकी आंकिक अभ्यास', classGrade: 'Class 11-A', room: 'Room 302', teacher: 'Prof. R.K. Sharma', type: 'core' },
    { periodNumber: 'Break', timeRange: '10:45 - 11:00 AM', isBreak: true, breakTitle: 'Morning Assembly', breakTitleHi: 'प्रातःकालीन प्रार्थना', subject: '', subjectHi: '', classGrade: 'All School', room: 'Main Ground', teacher: 'All Faculty', type: 'break' },
    { periodNumber: 4, timeRange: '11:00 - 11:45 AM', subject: 'Social Science (History)', subjectHi: 'इतिहास एवं नागरिक शास्त्र', classGrade: 'Class 10-A', room: 'Room 201', teacher: 'Mr. D.N. Gupta', type: 'core' },
    { periodNumber: 5, timeRange: '11:45 - 12:30 PM', subject: 'English Composition', subjectHi: 'अंग्रेजी निबंध एवं पत्र लेखन', classGrade: 'Class 12-B', room: 'Room 305', teacher: 'Mr. S.P. Tiwari', type: 'core' },
    { periodNumber: 'Lunch', timeRange: '12:30 - 01:15 PM', isBreak: true, breakTitle: 'Mid-Day Meal & Recess', breakTitleHi: 'मध्याह्न भोजन एवं विश्राम', subject: '', subjectHi: '', classGrade: 'Campus', room: 'Dining Hall', teacher: 'Staff on Duty', type: 'break' },
    { periodNumber: 6, timeRange: '01:15 - 02:00 PM', subject: 'Computer Coding Lab', subjectHi: 'कंप्यूटर प्रोग्रामिंग लैब', classGrade: 'Class 10-A', room: 'Computer Lab 2', teacher: 'Mr. V. Maurya', type: 'lab' },
    { periodNumber: 7, timeRange: '02:00 - 02:40 PM', subject: 'Hindi Literature', subjectHi: 'हिन्दी गद्य एवं पद्य', classGrade: 'Class 8-A', room: 'Room 104', teacher: 'Mrs. S. Mishra', type: 'core' },
    { periodNumber: 8, timeRange: '02:40 - 03:20 PM', subject: 'Remedial / Doubt Clearing', subjectHi: 'शंका समाधान एवं उपचारात्मक कक्षा', classGrade: 'Class 10 & 12', room: 'Room 201', teacher: 'Faculty Panel', type: 'activity' },
  ],
  'Thursday': [
    { periodNumber: 1, timeRange: '08:30 - 09:15 AM', subject: 'Biology Practical', subjectHi: 'जीव विज्ञान प्रयोगात्मक', classGrade: 'Class 12-B', room: 'Biology Lab', teacher: 'Dr. P. Verma', type: 'lab' },
    { periodNumber: 2, timeRange: '09:15 - 10:00 AM', subject: 'Mathematics (Algebra)', subjectHi: 'बीजगणित', classGrade: 'Class 10-A', room: 'Room 201', teacher: 'Dr. V.K. Singh', type: 'core' },
    { periodNumber: 3, timeRange: '10:00 - 10:45 AM', subject: 'English Reader', subjectHi: 'अंग्रेजी पाठ्यपुस्तक', classGrade: 'Class 9-A', room: 'Room 101', teacher: 'Mr. S.P. Tiwari', type: 'core' },
    { periodNumber: 'Break', timeRange: '10:45 - 11:00 AM', isBreak: true, breakTitle: 'Morning Assembly', breakTitleHi: 'प्रातःकालीन प्रार्थना', subject: '', subjectHi: '', classGrade: 'All School', room: 'Main Ground', teacher: 'All Faculty', type: 'break' },
    { periodNumber: 4, timeRange: '11:00 - 11:45 AM', subject: 'Physics Wave Optics', subjectHi: 'तरंग प्रकाशिकी', classGrade: 'Class 12-A', room: 'Room 304', teacher: 'Prof. R.K. Sharma', type: 'core' },
    { periodNumber: 5, timeRange: '11:45 - 12:30 PM', subject: 'Chemistry Organic', subjectHi: 'कार्बनिक रसायन', classGrade: 'Class 11-A', room: 'Room 302', teacher: 'Mr. A.K. Yadav', type: 'core' },
    { periodNumber: 'Lunch', timeRange: '12:30 - 01:15 PM', isBreak: true, breakTitle: 'Mid-Day Meal & Recess', breakTitleHi: 'मध्याह्न भोजन एवं विश्राम', subject: '', subjectHi: '', classGrade: 'Campus', room: 'Dining Hall', teacher: 'Staff on Duty', type: 'break' },
    { periodNumber: 6, timeRange: '01:15 - 02:00 PM', subject: 'Social Science (Geography)', subjectHi: 'भूगोल एवं पर्यावरण', classGrade: 'Class 10-A', room: 'Room 201', teacher: 'Mr. D.N. Gupta', type: 'core' },
    { periodNumber: 7, timeRange: '02:00 - 02:40 PM', subject: 'General Science', subjectHi: 'सामान्य विज्ञान', classGrade: 'Class 7-A', room: 'Room 103', teacher: 'Mrs. K. Singh', type: 'core' },
    { periodNumber: 8, timeRange: '02:40 - 03:20 PM', subject: 'Art & Cultural Heritage', subjectHi: 'चित्रकला एवं हस्तकला', classGrade: 'Class 9-B', room: 'Art Room', teacher: 'Mr. M. Lal', type: 'activity' },
  ],
  'Friday': [
    { periodNumber: 1, timeRange: '08:30 - 09:15 AM', subject: 'Mathematics Trigonometry', subjectHi: 'त्रिकोणमिति', classGrade: 'Class 10-A', room: 'Room 201', teacher: 'Dr. V.K. Singh', type: 'core' },
    { periodNumber: 2, timeRange: '09:15 - 10:00 AM', subject: 'Hindi Essay Writing', subjectHi: 'हिन्दी निबंध एवं व्याकरण', classGrade: 'Class 12-A', room: 'Room 304', teacher: 'Mrs. S. Mishra', type: 'core' },
    { periodNumber: 3, timeRange: '10:00 - 10:45 AM', subject: 'Chemistry Lab (Titration)', subjectHi: 'रसायन विज्ञान अनुमापन लैब', classGrade: 'Class 12-A', room: 'Chemistry Lab', teacher: 'Mr. A.K. Yadav', type: 'lab' },
    { periodNumber: 'Break', timeRange: '10:45 - 11:00 AM', isBreak: true, breakTitle: 'Morning Assembly', breakTitleHi: 'प्रातःकालीन प्रार्थना', subject: '', subjectHi: '', classGrade: 'All School', room: 'Main Ground', teacher: 'All Faculty', type: 'break' },
    { periodNumber: 4, timeRange: '11:00 - 11:45 AM', subject: 'Physics Thermodynamics', subjectHi: 'ऊष्मागतिकी', classGrade: 'Class 11-A', room: 'Room 302', teacher: 'Prof. R.K. Sharma', type: 'core' },
    { periodNumber: 5, timeRange: '11:45 - 12:30 PM', subject: 'English Spoken & Debate', subjectHi: 'अंग्रेजी वाद-विवाद सत्र', classGrade: 'Class 10-B', room: 'Auditorium', teacher: 'Mr. S.P. Tiwari', type: 'activity' },
    { periodNumber: 'Lunch', timeRange: '12:30 - 01:15 PM', isBreak: true, breakTitle: 'Mid-Day Meal & Recess', breakTitleHi: 'मध्याह्न भोजन एवं विश्राम', subject: '', subjectHi: '', classGrade: 'Campus', room: 'Dining Hall', teacher: 'Staff on Duty', type: 'break' },
    { periodNumber: 6, timeRange: '01:15 - 02:00 PM', subject: 'Economics / Commerce', subjectHi: 'अर्थशास्त्र / वाणिज्य', classGrade: 'Class 11-Commerce', room: 'Room 306', teacher: 'Mr. R.N. Verma', type: 'core' },
    { periodNumber: 7, timeRange: '02:00 - 02:40 PM', subject: 'Sanskrit Vyakaran', subjectHi: 'संस्कृत व्याकरण', classGrade: 'Class 9-A', room: 'Room 101', teacher: 'Acharya R. Pandey', type: 'elective' },
    { periodNumber: 8, timeRange: '02:40 - 03:20 PM', subject: 'Science Quiz & Projects', subjectHi: 'विज्ञान प्रश्नोत्तरी एवं प्रोजेक्ट', classGrade: 'Class 8 & 9', room: 'Science Hall', teacher: 'Science Faculty', type: 'activity' },
  ],
  'Saturday': [
    { periodNumber: 1, timeRange: '08:30 - 09:15 AM', subject: 'Weekly Unit Test (Maths)', subjectHi: 'साप्ताहिक इकाई परीक्षा (गणित)', classGrade: 'Class 10-A', room: 'Room 201', teacher: 'Dr. V.K. Singh', type: 'core' },
    { periodNumber: 2, timeRange: '09:15 - 10:00 AM', subject: 'Weekly Test (Physics)', subjectHi: 'साप्ताहिक परीक्षा (भौतिकी)', classGrade: 'Class 12-A', room: 'Room 304', teacher: 'Prof. R.K. Sharma', type: 'core' },
    { periodNumber: 3, timeRange: '10:00 - 10:45 AM', subject: 'Weekly Test (Chemistry)', subjectHi: 'साप्ताहिक परीक्षा (रसायन)', classGrade: 'Class 11-A', room: 'Room 302', teacher: 'Mr. A.K. Yadav', type: 'core' },
    { periodNumber: 'Break', timeRange: '10:45 - 11:00 AM', isBreak: true, breakTitle: 'Morning Assembly', breakTitleHi: 'प्रातःकालीन सभा', subject: '', subjectHi: '', classGrade: 'All School', room: 'Main Ground', teacher: 'All Faculty', type: 'break' },
    { periodNumber: 4, timeRange: '11:00 - 11:45 AM', subject: 'General Knowledge & News', subjectHi: 'सामान्य ज्ञान एवं समसामयिकी', classGrade: 'Class 9-A', room: 'Room 101', teacher: 'Mr. D.N. Gupta', type: 'elective' },
    { periodNumber: 5, timeRange: '11:45 - 12:30 PM', subject: 'NCC / Scout & Guide Drill', subjectHi: 'एनसीसी / स्काउट गाइड अभ्यास', classGrade: 'Secondary Wings', room: 'Parade Ground', teacher: 'Capt. A. Pratap', type: 'activity' },
    { periodNumber: 'Lunch', timeRange: '12:30 - 01:15 PM', isBreak: true, breakTitle: 'Mid-Day Meal & Recess', breakTitleHi: 'मध्याह्न भोजन एवं विश्राम', subject: '', subjectHi: '', classGrade: 'Campus', room: 'Dining Hall', teacher: 'Staff on Duty', type: 'break' },
    { periodNumber: 6, timeRange: '01:15 - 02:00 PM', subject: 'Staff Meeting & Planning', subjectHi: 'अकादमिक समीक्षा एवं शिक्षक बैठक', classGrade: 'All Faculty', room: 'Staff Conference Hall', teacher: 'Principal & Faculty', type: 'activity' },
    { periodNumber: 7, timeRange: '02:00 - 02:40 PM', subject: 'Class Teacher Record Work', subjectHi: 'रजिस्टर संधारण एवं उपस्थिति समीक्षा', classGrade: 'All Classes', room: 'Staff Room', teacher: 'Class Teachers', type: 'activity' },
    { periodNumber: 8, timeRange: '02:40 - 03:20 PM', subject: 'Dispersal & National Anthem', subjectHi: 'राष्ट्रगान एवं अवकाश', classGrade: 'All School', room: 'Main Gate', teacher: 'All Faculty', type: 'activity' },
  ],
};

const CLASS_OPTIONS = [
  'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'
];

const SUBJECT_OPTIONS = [
  'Mathematics', 'Science', 'Hindi', 'English', 'Social Science', 
  'Physics', 'Chemistry', 'Biology', 'Computer', 'Sanskrit', 'Commerce'
];

export const StaffDashboardPage: React.FC = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const { notices, loading: noticesLoading } = useNotices();
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Active Tab: homework | timetable | notices | enquiries
  const [activeTab, setActiveTab] = useState<'homework' | 'timetable' | 'notices' | 'enquiries'>('homework');

  // 1. Protected Route Guard: Redirect unauthenticated user to login
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/admin/login', { replace: true });
    }
  }, [user, authLoading, navigate]);

  // ==========================================
  // SECTION 1: HOMEWORK & DAILY DIARY STATE
  // ==========================================
  const [homeworkList, setHomeworkList] = useState<HomeworkTask[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HOMEWORK_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to load saved homework:', e);
    }
    return DEFAULT_HOMEWORK;
  });

  // Homework Filters & Form
  const [hwClassFilter, setHwClassFilter] = useState<string>('all');
  const [hwStatusFilter, setHwStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showAddHwModal, setShowAddHwModal] = useState<boolean>(false);

  // New Homework Form State
  const [newHwClass, setNewHwClass] = useState<string>('Class 10');
  const [newHwSection, setNewHwSection] = useState<string>('A');
  const [newHwSubject, setNewHwSubject] = useState<string>('Mathematics');
  const [newHwTitle, setNewHwTitle] = useState<string>('');
  const [newHwDesc, setNewHwDesc] = useState<string>('');
  const [newHwDueDate, setNewHwDueDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [newHwPriority, setNewHwPriority] = useState<'normal' | 'important' | 'urgent'>('normal');
  const [hwSuccessToast, setHwSuccessToast] = useState<string | null>(null);
  const [hwErrorToast, setHwErrorToast] = useState<string | null>(null);

  // Custom Confirmation Modal State (replaces native window.confirm)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    itemTitle?: string;
    message: string;
    subMessage?: string;
    variant: ConfirmVariant;
    confirmText: string;
    cancelText: string;
    isLoading: boolean;
    onConfirm: () => Promise<void> | void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    variant: 'danger',
    confirmText: 'हटाएं',
    cancelText: 'रद्द करें',
    isLoading: false,
    onConfirm: () => {},
  });

  const closeConfirmModal = () => {
    if (confirmModal.isLoading) return;
    setConfirmModal(prev => ({ ...prev, isOpen: false }));
  };

  // Persist Homework
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HOMEWORK_KEY, JSON.stringify(homeworkList));
    } catch (e) {
      console.warn('Failed to persist homework:', e);
    }
  }, [homeworkList]);

  const handleAddHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHwTitle.trim() || !newHwDesc.trim()) {
      setHwErrorToast('कृपया गृहकार्य शीर्षक एवं विवरण दर्ज करें।');
      setTimeout(() => setHwErrorToast(null), 3500);
      return;
    }

    const newTask: HomeworkTask = {
      id: 'hw-' + Date.now(),
      classGrade: newHwClass,
      section: newHwSection,
      subject: newHwSubject,
      title: newHwTitle.trim(),
      description: newHwDesc.trim(),
      dueDate: newHwDueDate,
      priority: newHwPriority,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };

    setHomeworkList(prev => [newTask, ...prev]);
    setNewHwTitle('');
    setNewHwDesc('');
    setShowAddHwModal(false);
    setHwSuccessToast('नया गृहकार्य सफलतापूर्वक दर्ज किया गया!');
    setTimeout(() => setHwSuccessToast(null), 3500);
  };

  const handleToggleHomeworkStatus = (id: string) => {
    setHomeworkList(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, isCompleted: !item.isCompleted };
      }
      return item;
    }));
  };

  const handleDeleteHomework = (id: string, title?: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'गृहकार्य हटाएं',
      itemTitle: title,
      message: `क्या आप '${title || 'इस गृहकार्य प्रविष्टि'}' को हटाना चाहते हैं?`,
      variant: 'danger',
      confirmText: 'हटाएं',
      cancelText: 'रद्द करें',
      isLoading: false,
      onConfirm: () => {
        setHomeworkList(prev => prev.filter(item => item.id !== id));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        setHwSuccessToast('गृहकार्य प्रविष्टि सफलतापूर्वक हटा दी गई।');
        setTimeout(() => setHwSuccessToast(null), 3000);
      },
    });
  };

  const filteredHomework = useMemo(() => {
    return homeworkList.filter(item => {
      if (hwClassFilter !== 'all' && item.classGrade !== hwClassFilter) return false;
      if (hwStatusFilter === 'pending' && item.isCompleted) return false;
      if (hwStatusFilter === 'completed' && !item.isCompleted) return false;
      return true;
    });
  }, [homeworkList, hwClassFilter, hwStatusFilter]);

  // ==========================================
  // SECTION 2: CLASS TIMETABLE STATE
  // ==========================================
  const [selectedDay, setSelectedDay] = useState<string>('Monday');
  const [timetableClassFilter, setTimetableClassFilter] = useState<string>('all');

  const currentDaySlots = useMemo(() => {
    const slots = TIMETABLE_DATA[selectedDay] || [];
    if (timetableClassFilter === 'all') return slots;
    return slots.filter(slot => slot.isBreak || slot.classGrade.includes(timetableClassFilter));
  }, [selectedDay, timetableClassFilter]);

  // ==========================================
  // SECTION 3: NOTICES (READ-ONLY) STATE
  // ==========================================
  const [noticeSearch, setNoticeSearch] = useState<string>('');
  const [noticeCategoryFilter, setNoticeCategoryFilter] = useState<string>('all');
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);

  const filteredNotices = useMemo(() => {
    return notices.filter(n => {
      if (noticeCategoryFilter !== 'all' && n.category !== noticeCategoryFilter) return false;
      if (!noticeSearch.trim()) return true;
      const q = noticeSearch.toLowerCase();
      return (
        n.titleEn.toLowerCase().includes(q) ||
        n.titleHi.toLowerCase().includes(q) ||
        (n.detailsEn && n.detailsEn.toLowerCase().includes(q)) ||
        (n.detailsHi && n.detailsHi.toLowerCase().includes(q))
      );
    });
  }, [notices, noticeCategoryFilter, noticeSearch]);

  // ==========================================
  // SECTION 4: STUDENT ENQUIRIES (VIEW-ONLY)
  // ==========================================
  const [contactQueries, setContactQueries] = useState<ContactQueryRecord[]>([]);
  const [isLoadingEnquiries, setIsLoadingEnquiries] = useState<boolean>(false);
  const [enquirySearch, setEnquirySearch] = useState<string>('');
  const [selectedEnquiry, setSelectedEnquiry] = useState<ContactQueryRecord | null>(null);

  useEffect(() => {
    if (user) {
      fetchEnquiries();
    }
  }, [user]);

  const fetchEnquiries = async () => {
    setIsLoadingEnquiries(true);

    if (supabase && isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('enquiries')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          setContactQueries(data as ContactQueryRecord[]);
          setIsLoadingEnquiries(false);
          return;
        }
      } catch (err) {
        console.warn('Supabase enquiries error in staff portal:', err);
      }
    }

    try {
      const localContacts = JSON.parse(localStorage.getItem('sb_contact_messages') || '[]');
      if (localContacts.length > 0) {
        setContactQueries(localContacts);
      } else {
        setContactQueries([
          {
            id: 'mock-staff-1',
            name: 'राकेश कुमार यादव',
            phone: '+91 94150 12345',
            email: 'rakesh.yadav@example.com',
            subject: 'कक्षा 11 विज्ञान वर्ग प्रवेश एवं प्रयोगशाला शुल्क',
            message: 'सादर प्रणाम, मेरे बेटे ने कक्षा 10 में 84% अंक प्राप्त किए हैं। कृपया बताएं कि कक्षा 11 भौतिकी/रसायन प्रयोगशाला की क्या व्यवस्था है एवं नया सत्र कब से नियमित होगा?',
            created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
          },
          {
            id: 'mock-staff-2',
            name: 'सुनीता देवी',
            phone: '+91 88740 67890',
            email: 'sunita.devi@example.com',
            subject: 'अर्धवार्षिक परीक्षा समय-सारणी एवं प्रवेश पत्र',
            message: 'नमस्ते सर, कक्षा 9 की अर्धवार्षिक परीक्षा का रूटीन कब तक नोटिस बोर्ड पर जारी किया जाएगा? क्या एडमिट कार्ड स्कूल से मिलेगा?',
            created_at: new Date(Date.now() - 3600000 * 22).toISOString(),
          },
          {
            id: 'mock-staff-3',
            name: 'अमित प्रताप सिंह',
            phone: '+91 91200 45678',
            email: 'amit.pratap@example.com',
            subject: 'साइकिल स्टैंड एवं छात्र बस परिवहन सुविधा',
            message: 'करनपुर मुख्य मार्ग से विद्यालय तक छात्रों के आवागमन के लिए क्या कोई सुरक्षित परिवहन या साइकिल स्टैंड की उचित व्यवस्था उपलब्ध है?',
            created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
          },
        ]);
      }
    } catch {
      setContactQueries([]);
    } finally {
      setIsLoadingEnquiries(false);
    }
  };

  const filteredEnquiries = useMemo(() => {
    return contactQueries.filter(q => {
      if (!enquirySearch.trim()) return true;
      const term = enquirySearch.toLowerCase();
      return (
        q.name.toLowerCase().includes(term) ||
        q.phone.toLowerCase().includes(term) ||
        (q.email && q.email.toLowerCase().includes(term)) ||
        (q.subject && q.subject.toLowerCase().includes(term)) ||
        q.message.toLowerCase().includes(term)
      );
    });
  }, [contactQueries, enquirySearch]);

  const handleSignOut = () => {
    setConfirmModal({
      isOpen: true,
      title: 'लॉग आउट पुष्टि',
      message: 'क्या आप शिक्षक पोर्टल से लॉग आउट करना चाहते हैं?',
      variant: 'warning',
      confirmText: 'लॉग आउट करें',
      cancelText: 'रद्द करें',
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        await signOut();
        navigate('/admin/login', { replace: true });
      },
    });
  };

  // Helper for Indian Date formatting
  const formattedToday = new Date().toLocaleDateString('hi-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-sm font-semibold text-slate-300">Checking credentials...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-navy-950">
      
      {/* =========================================================================
          TOP NAVBAR: TAILORED FOR TEACHERS & STAFF (READ-ONLY)
          Zero Admin Links, Zero Deletion Badges, Pure Faculty Workspace
         ========================================================================= */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          
          {/* Left: Branding & Staff Badge */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-emerald-500 via-teal-400 to-sky-500 p-0.5 shadow-md flex-shrink-0">
              <img 
                src="/images/school_logo.png" 
                alt="श्री बालवर ग्रामीण इंटर कॉलेज" 
                className="w-full h-full rounded-full object-cover bg-slate-950" 
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-white text-sm sm:text-base tracking-tight">
                  {t(SCHOOL_INFO.nameEn, SCHOOL_INFO.nameHi)}
                </span>
                
                {/* Specific Teacher / Staff Badge requested by user */}
                <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-[10px] sm:text-xs font-black uppercase px-2.5 py-0.5 rounded shadow">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{t('TEACHER / STAFF PORTAL (READ-ONLY)', 'शिक्षक एवं स्टाफ पोर्टल (केवल पठन अधिकार)')}</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {t('Karanpur, Azamgarh • Academic Faculty Workspace', 'करनपुर, आज़मगढ़ • शैक्षणिक संकाय कार्यक्षेत्र')}
              </p>
            </div>
          </div>

          {/* Right: Faculty Profile & Sign Out */}
          <div className="flex items-center gap-3">
            {/* Faculty User Pill */}
            <div className="hidden md:flex items-center gap-2 bg-slate-800/90 border border-slate-700/80 px-3 py-1.5 rounded-xl text-xs">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Active Faculty</span>
                <span className="font-medium text-emerald-300 text-[11px] truncate max-w-[170px]" title={user?.email || 'Teacher'}>
                  {user?.email || 'teacher@balwarcollege.edu.in'}
                </span>
              </div>
            </div>

            {/* Back to Home Link */}
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <School className="w-3.5 h-3.5 text-slate-400" />
              <span>{t('School Website', 'वेबसाइट')}</span>
            </Link>

            {/* Logout Button */}
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/60 px-3 py-1.5 rounded-xl transition-all shadow-sm active:scale-95"
              title="लॉग आउट करें"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('Sign Out', 'लॉग आउट')}</span>
            </button>
          </div>
        </div>

        {/* =========================================================================
            SECONDARY NAVIGATION TABS (TEACHER WORKFLOWS)
            1. Daily Tasks / Homework
            2. Class Timetable / Routine
            3. School Notices (Read-Only)
            4. Student Enquiries (View Only)
           ========================================================================= */}
        <div className="border-t border-slate-800/80 bg-slate-900/60 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto py-2 no-scrollbar">
            <div className="flex items-center gap-2 sm:gap-3 min-w-max">
              
              {/* Tab 1: Homework & Tasks */}
              <button
                onClick={() => setActiveTab('homework')}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'homework'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <ListTodo className="w-4 h-4 text-emerald-300" />
                <span>{t('Daily Homework & Tasks', 'दैनिक गृहकार्य / डायरी')}</span>
                <span className="bg-emerald-800/60 text-emerald-200 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {homeworkList.filter(h => !h.isCompleted).length}
                </span>
              </button>

              {/* Tab 2: Timetable / Routine */}
              <button
                onClick={() => setActiveTab('timetable')}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'timetable'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <CalendarDays className="w-4 h-4 text-sky-300" />
                <span>{t('Class Timetable / Schedule', 'समय-सारणी / पीरियड')}</span>
              </button>

              {/* Tab 3: School Notices (Read-Only) */}
              <button
                onClick={() => setActiveTab('notices')}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'notices'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <Bell className="w-4 h-4 text-amber-300" />
                <span>{t('School Notices (Read-Only)', 'विद्यालय सूचना पट्ट')}</span>
                <span className="bg-slate-800 text-amber-300 border border-slate-700 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {notices.length}
                </span>
              </button>

              {/* Tab 4: Student Enquiries (View Only) */}
              <button
                onClick={() => setActiveTab('enquiries')}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'enquiries'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <MessageSquare className="w-4 h-4 text-teal-300" />
                <span>{t('Student Inquiries (View-Only)', 'पूछताछ समीक्षा')}</span>
                <span className="bg-slate-800 text-teal-300 border border-slate-700 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {contactQueries.length}
                </span>
              </button>
            </div>

            {/* Date Display */}
            <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400 pl-4 border-l border-slate-800">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span>{formattedToday}</span>
            </div>
          </div>
        </div>
      </header>

      {/* =========================================================================
          MAIN CONTENT AREA
         ========================================================================= */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">

        {/* Toast Notification */}
        {hwSuccessToast && (
          <div className="p-3.5 bg-emerald-950/80 border border-emerald-500/50 rounded-2xl text-emerald-200 text-xs sm:text-sm flex items-center gap-2.5 shadow-lg animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span className="font-medium">{hwSuccessToast}</span>
          </div>
        )}
        {hwErrorToast && (
          <div className="p-3.5 bg-red-950/80 border border-red-500/50 rounded-2xl text-red-200 text-xs sm:text-sm flex items-center gap-2.5 shadow-lg animate-fadeIn">
            <X className="w-5 h-5 text-red-400 flex-shrink-0" />
            <span className="font-medium">{hwErrorToast}</span>
          </div>
        )}

        {/* =========================================================================
            TAB 1: TEACHER DAILY TASKS / HOMEWORK SECTION
           ========================================================================= */}
        {activeTab === 'homework' && (
          <div className="space-y-6">
            
            {/* Top Overview & Action Bar */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40 border border-slate-800 p-5 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                    <ListTodo className="w-5 h-5 text-emerald-400" />
                    <span>{t('Teacher Daily Homework & Class Diary', 'शिक्षक दैनिक गृहकार्य एवं कक्षा डायरी')}</span>
                  </h2>
                  <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                    Faculty Workspace
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {t(
                    'Record and organize daily homework assignments, class tasks, and academic notices for students.',
                    'कक्षा 6 से 12 तक के विद्यार्थियों के लिए दैनिक गृहकार्य, अभ्यास कार्य एवं कक्षा घोषणाएं यहाँ दर्ज करें।'
                  )}
                </p>
              </div>

              {/* Add Homework Trigger Button */}
              <button
                onClick={() => setShowAddHwModal(true)}
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-2xl shadow-lg shadow-emerald-900/40 transition-all hover:scale-[1.02] active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>{t('Record New Homework', 'नया गृहकार्य दर्ज करें')}</span>
              </button>
            </div>

            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-slate-900/80 border border-slate-800 p-3.5 sm:p-4 rounded-2xl">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Total Assignments</span>
                <p className="text-xl sm:text-2xl font-black text-white mt-1">{homeworkList.length}</p>
                <span className="text-[10px] text-slate-500">All registered tasks</span>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 p-3.5 sm:p-4 rounded-2xl">
                <span className="text-[11px] text-amber-400 uppercase font-semibold">Pending Review</span>
                <p className="text-xl sm:text-2xl font-black text-amber-400 mt-1">
                  {homeworkList.filter(h => !h.isCompleted).length}
                </p>
                <span className="text-[10px] text-slate-500">Awaiting submission</span>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 p-3.5 sm:p-4 rounded-2xl">
                <span className="text-[11px] text-emerald-400 uppercase font-semibold">Checked / Done</span>
                <p className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">
                  {homeworkList.filter(h => h.isCompleted).length}
                </p>
                <span className="text-[10px] text-slate-500">Completed tasks</span>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 p-3.5 sm:p-4 rounded-2xl">
                <span className="text-[11px] text-sky-400 uppercase font-semibold">Covered Grades</span>
                <p className="text-xl sm:text-2xl font-black text-sky-400 mt-1">
                  {new Set(homeworkList.map(h => h.classGrade)).size}
                </p>
                <span className="text-[10px] text-slate-500">Classes actively assigned</span>
              </div>
            </div>

            {/* Filter and Search Bar for Homework */}
            <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-slate-400 font-medium">{t('Filter by Class:', 'कक्षा चुनें:')}</span>
                <select
                  value={hwClassFilter}
                  onChange={(e) => setHwClassFilter(e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-white rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-emerald-500 text-xs"
                >
                  <option value="all">{t('All Classes (सभी कक्षाएं)', 'सभी कक्षाएं')}</option>
                  {CLASS_OPTIONS.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                <div className="h-4 w-[1px] bg-slate-700 hidden sm:block mx-1" />

                {/* Status Toggle Pills */}
                <div className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700">
                  <button
                    onClick={() => setHwStatusFilter('all')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      hwStatusFilter === 'all' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    All ({homeworkList.length})
                  </button>
                  <button
                    onClick={() => setHwStatusFilter('pending')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      hwStatusFilter === 'pending' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Pending ({homeworkList.filter(h => !h.isCompleted).length})
                  </button>
                  <button
                    onClick={() => setHwStatusFilter('completed')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      hwStatusFilter === 'completed' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Completed ({homeworkList.filter(h => h.isCompleted).length})
                  </button>
                </div>
              </div>

              <div className="text-slate-400 text-[11px]">
                Showing {filteredHomework.length} task{filteredHomework.length !== 1 ? 's' : ''}
              </div>
            </div>

            {/* Homework Task Cards List */}
            {filteredHomework.length === 0 ? (
              <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-3xl p-10 text-center">
                <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400 font-medium">कोई गृहकार्य कार्य उपलब्ध नहीं है।</p>
                <p className="text-xs text-slate-500 mt-1">ऊपर दिए गए 'नया गृहकार्य दर्ज करें' बटन से नई प्रविष्टि जोड़ें।</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredHomework.map((hw) => (
                  <div
                    key={hw.id}
                    className={`border rounded-2xl p-4.5 transition-all flex flex-col justify-between ${
                      hw.isCompleted
                        ? 'bg-slate-900/40 border-slate-800/60 opacity-80'
                        : 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/40 shadow-sm'
                    }`}
                  >
                    <div>
                      {/* Top Pills: Class, Section, Subject & Priority */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="bg-emerald-500/20 text-emerald-300 font-bold text-xs px-2.5 py-0.5 rounded-lg border border-emerald-500/30">
                            {hw.classGrade} - Sec {hw.section}
                          </span>
                          <span className="bg-slate-800 text-sky-300 font-medium text-xs px-2.5 py-0.5 rounded-lg border border-slate-700">
                            {hw.subject}
                          </span>
                        </div>

                        {/* Priority Badge */}
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            hw.priority === 'urgent'
                              ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                              : hw.priority === 'important'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {hw.priority}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className={`text-sm sm:text-base font-bold text-white mb-1.5 ${hw.isCompleted ? 'line-through text-slate-400' : ''}`}>
                        {hw.title}
                      </h3>

                      {/* Description */}
                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line mb-3">
                        {hw.description}
                      </p>
                    </div>

                    {/* Footer Actions: Due Date, Toggle Complete, Delete */}
                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Due: <strong className="text-slate-200">{hw.dueDate}</strong></span>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Toggle Complete Status */}
                        <button
                          onClick={() => handleToggleHomeworkStatus(hw.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                            hw.isCompleted
                              ? 'bg-teal-500/20 text-teal-300 hover:bg-teal-500/30'
                              : 'bg-slate-800 text-slate-300 hover:bg-emerald-950 hover:text-emerald-300'
                          }`}
                          title={hw.isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
                        >
                          {hw.isCompleted ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                              <span>Checked</span>
                            </>
                          ) : (
                            <>
                              <Circle className="w-3.5 h-3.5 text-slate-500" />
                              <span>Mark Done</span>
                            </>
                          )}
                        </button>

                        {/* Delete entry */}
                        <button
                          onClick={() => handleDeleteHomework(hw.id, hw.title)}
                          className="p-1 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded transition-colors"
                          title="हटाएं"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Modal: Add New Homework */}
            {showAddHwModal && (
              <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-6 shadow-2xl relative animate-scaleUp">
                  
                  {/* Modal Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <Plus className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">नया गृहकार्य प्रविष्टि (Add Homework)</h3>
                        <p className="text-[11px] text-slate-400">कक्षा एवं विषय के अनुसार कार्य विवरण भरें</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowAddHwModal(false)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleAddHomework} className="space-y-4 mt-4 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-300 font-medium mb-1">कक्षा (Class)</label>
                        <select
                          value={newHwClass}
                          onChange={(e) => setNewHwClass(e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                        >
                          {CLASS_OPTIONS.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-300 font-medium mb-1">वर्ग / सेक्शन (Section)</label>
                        <select
                          value={newHwSection}
                          onChange={(e) => setNewHwSection(e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                        >
                          <option value="A">Section A</option>
                          <option value="B">Section B</option>
                          <option value="C">Section C</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-300 font-medium mb-1">विषय (Subject)</label>
                        <select
                          value={newHwSubject}
                          onChange={(e) => setNewHwSubject(e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                        >
                          {SUBJECT_OPTIONS.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-300 font-medium mb-1">अंतिम तिथि (Due Date)</label>
                        <input
                          type="date"
                          value={newHwDueDate}
                          onChange={(e) => setNewHwDueDate(e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">प्राथमिकता (Priority)</label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['normal', 'important', 'urgent'] as const).map(p => (
                          <button
                            type="button"
                            key={p}
                            onClick={() => setNewHwPriority(p)}
                            className={`py-1.5 rounded-xl capitalize font-semibold border transition-colors ${
                              newHwPriority === p
                                ? 'bg-emerald-600 text-white border-emerald-500'
                                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">गृहकार्य का शीर्षक (Topic / Chapter Title)</label>
                      <input
                        type="text"
                        placeholder="उदा: अध्याय 4 - द्विघात समीकरण प्रश्नावली 4.2"
                        value={newHwTitle}
                        onChange={(e) => setNewHwTitle(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">विस्तृत निर्देश (Instructions / Assignment Details)</label>
                      <textarea
                        rows={3}
                        placeholder="उदा: प्रश्न संख्या 1 से 6 तक हल करें और फॉर्मूला याद करके आएं..."
                        value={newHwDesc}
                        onChange={(e) => setNewHwDesc(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => setShowAddHwModal(false)}
                        className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
                      >
                        रद्द करें
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl shadow-lg shadow-emerald-900/40"
                      >
                        गृहकार्य सहेजें
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 2: CLASS TIMETABLE / SCHEDULE VIEW
           ========================================================================= */}
        {activeTab === 'timetable' && (
          <div className="space-y-6">
            
            {/* Header & Controls Bar */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-sky-950/40 border border-slate-800 p-5 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-sky-400" />
                    <span>{t('Class Timetable & Period Routine', 'समय-सारणी एवं पीरियड व्यवस्था')}</span>
                  </h2>
                  <span className="bg-sky-500/20 text-sky-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-sky-500/30">
                    Session 2026-27
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {t(
                    'Daily period schedule, subject distribution, assigned halls and laboratories for all classes.',
                    'दैनिक पीरियड समय-सारणी, विषयवार वितरण, प्रयोगशाला एवं शिक्षक आवंटन विवरण।'
                  )}
                </p>
              </div>

              {/* Day Selector Pills */}
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      selectedDay === day
                        ? 'bg-sky-600 text-white shadow-md shadow-sky-900/30'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            {/* Timetable Sub-filters & Day Title */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl text-xs">
              <div className="flex items-center gap-2">
                <span className="text-white font-bold text-sm flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-sky-400" />
                  <span>{selectedDay} Schedule ({selectedDay === 'Monday' ? 'सोमवार' : selectedDay === 'Tuesday' ? 'मंगलवार' : selectedDay === 'Wednesday' ? 'बुधवार' : selectedDay === 'Thursday' ? 'गुरुवार' : selectedDay === 'Friday' ? 'शुक्रवार' : 'शनिवार'})</span>
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400">Total 8 Academic Periods + 2 Breaks</span>
              </div>

              {/* Class Filter */}
              <div className="flex items-center gap-2">
                <span className="text-slate-400 font-medium">Filter Class:</span>
                <select
                  value={timetableClassFilter}
                  onChange={(e) => setTimetableClassFilter(e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-white rounded-xl px-2.5 py-1 focus:outline-none focus:border-sky-500 text-xs"
                >
                  <option value="all">All Classes / Overall Campus</option>
                  <option value="Class 10">Class 10</option>
                  <option value="Class 12">Class 12</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 11">Class 11</option>
                </select>
              </div>
            </div>

            {/* Timetable Period Slot Grid */}
            <div className="space-y-3">
              {currentDaySlots.map((slot, idx) => {
                if (slot.isBreak) {
                  return (
                    <div 
                      key={`break-${idx}`} 
                      className="bg-gradient-to-r from-amber-950/30 via-slate-900 to-amber-950/20 border border-amber-900/40 rounded-2xl p-3.5 flex items-center justify-between text-xs text-amber-200"
                    >
                      <div className="flex items-center gap-3">
                        <span className="bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded text-[11px] border border-amber-500/30">
                          {slot.periodNumber}
                        </span>
                        <div>
                          <p className="font-bold text-white text-sm">{slot.breakTitleHi || slot.breakTitle}</p>
                          <p className="text-[11px] text-amber-300/80">{slot.breakTitle} • {slot.room}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-amber-300 text-xs font-semibold bg-amber-900/40 px-2.5 py-1 rounded-xl">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{slot.timeRange}</span>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={`slot-${idx}`}
                    className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                  >
                    {/* Left: Period Number & Time Range */}
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex flex-col items-center justify-center flex-shrink-0 text-center">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Period</span>
                        <span className="text-base font-black text-sky-400 leading-none">{slot.periodNumber}</span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm sm:text-base font-bold text-white">
                            {slot.subject} <span className="text-slate-400 font-normal text-xs">({slot.subjectHi})</span>
                          </h4>
                          {slot.type === 'lab' && (
                            <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-bold px-1.5 py-0.2 rounded border border-indigo-500/30">
                              Lab Practical
                            </span>
                          )}
                          {slot.type === 'activity' && (
                            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-1.5 py-0.2 rounded border border-emerald-500/30">
                              Activity / Sports
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-400">
                          <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-medium text-[11px]">
                            {slot.classGrade}
                          </span>
                          <span>•</span>
                          <span className="text-slate-300 font-medium">Room: {slot.room}</span>
                          <span>•</span>
                          <span className="text-sky-300">Teacher: {slot.teacher}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Time badge */}
                    <div className="flex items-center gap-2 self-start sm:self-center">
                      <span className="inline-flex items-center gap-1.5 bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-xs px-3 py-1.5 rounded-xl">
                        <Clock className="w-3.5 h-3.5 text-sky-400" />
                        <span>{slot.timeRange}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 3: SCHOOL NOTICES TAB (100% READ-ONLY)
            Pure Notice Reader: NO Publish Form, NO Delete/Trash Buttons!
           ========================================================================= */}
        {activeTab === 'notices' && (
          <div className="space-y-6">
            
            {/* Read-Only Informational Header Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-amber-950/40 border border-slate-800 p-5 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                    <Bell className="w-5 h-5 text-amber-400" />
                    <span>{t('Official School Notices & Circulars', 'विद्यालय आधिकारिक सूचना पट्ट')}</span>
                  </h2>
                  <span className="bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-amber-500/30">
                    READ-ONLY VIEW
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {t(
                    'Authorized school circulars, examination schedules, and holiday announcements published by the Principal office.',
                    'प्रधानाचार्य एवं प्रशासनिक कार्यालय द्वारा जारी किए गए आधिकारिक परिपत्र, परीक्षा सारणी एवं अवकाश सूचनाएं।'
                  )}
                </p>
              </div>

              {/* Informational badge */}
              <div className="bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-2xl flex items-center gap-2 text-xs text-slate-400">
                <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Notice creation & deletion is restricted to Principal Admin</span>
              </div>
            </div>

            {/* Notice Search & Category Filters */}
            <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
              
              {/* Category Pills */}
              <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
                {[
                  { id: 'all', label: 'All Notices' },
                  { id: 'circular', label: 'Circulars (परिपत्र)' },
                  { id: 'exam', label: 'Exams (परीक्षा)' },
                  { id: 'holiday', label: 'Holidays (अवकाश)' },
                  { id: 'admission', label: 'Admissions' },
                  { id: 'event', label: 'Events' },
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setNoticeCategoryFilter(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                      noticeCategoryFilter === cat.id
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Search Box */}
              <div className="relative w-full md:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="सूचना खोजें (Search)..."
                  value={noticeSearch}
                  onChange={(e) => setNoticeSearch(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white pl-8 pr-3 py-1.5 rounded-xl focus:outline-none focus:border-amber-500 text-xs"
                />
              </div>
            </div>

            {/* Read-Only Notice Grid */}
            {noticesLoading ? (
              <div className="p-12 text-center text-slate-400 text-xs">
                सूचनाएं लोड हो रही हैं...
              </div>
            ) : filteredNotices.length === 0 ? (
              <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-3xl p-10 text-center">
                <Bell className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400 font-medium">कोई सूचना नहीं मिली।</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredNotices.map((n) => (
                  <div
                    key={n.id}
                    className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 transition-all shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      {/* Category & Date badge */}
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            n.category === 'exam'
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : n.category === 'holiday'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : n.category === 'circular'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : n.category === 'admission'
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                              : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          }`}
                        >
                          {n.category}
                        </span>

                        <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>{n.date}</span>
                        </span>
                      </div>

                      {/* Hindi & English Titles */}
                      <h3 className="text-sm sm:text-base font-bold text-white mb-1">
                        {n.titleHi}
                      </h3>
                      {n.titleEn && n.titleEn !== n.titleHi && (
                        <p className="text-xs text-slate-400 mb-2 font-medium">
                          {n.titleEn}
                        </p>
                      )}

                      {/* Details Snippet */}
                      {(n.detailsHi || n.detailsEn) && (
                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 mb-4">
                          {n.detailsHi || n.detailsEn}
                        </p>
                      )}
                    </div>

                    {/* Pure Read-Only Action: View Details Modal (NO TRASH / NO DELETE) */}
                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 italic">
                        Authorized Circular
                      </span>

                      <button
                        onClick={() => setSelectedNotice(n)}
                        className="inline-flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 font-semibold px-2 py-1 rounded-lg hover:bg-slate-800 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>पूर्ण सूचना पढ़ें →</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Read-Only Notice Full View Modal */}
            {selectedNotice && (
              <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-6 shadow-2xl relative animate-scaleUp">
                  
                  <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          selectedNotice.category === 'exam'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : selectedNotice.category === 'holiday'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {selectedNotice.category}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {selectedNotice.date}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedNotice(null)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="mt-4 space-y-3">
                    <h2 className="text-base sm:text-lg font-bold text-white">
                      {selectedNotice.titleHi}
                    </h2>
                    {selectedNotice.titleEn && (
                      <h3 className="text-xs sm:text-sm text-slate-400 font-medium">
                        {selectedNotice.titleEn}
                      </h3>
                    )}

                    <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line max-h-64 overflow-y-auto">
                      {selectedNotice.detailsHi || selectedNotice.detailsEn || 'कोई विस्तृत विवरण उपलब्ध नहीं है।'}
                    </div>

                    {selectedNotice.detailsEn && selectedNotice.detailsHi && (
                      <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-2xl text-xs text-slate-400 leading-relaxed whitespace-pre-line">
                        <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">English Version:</span>
                        {selectedNotice.detailsEn}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 text-[11px]">
                      श्री बालवर ग्रामीण इंटर कॉलेज, करनपुर
                    </span>
                    <button
                      onClick={() => setSelectedNotice(null)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl transition-colors"
                    >
                      बंद करें
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 4: STUDENT ENQUIRIES (VIEW-ONLY)
            Pure Read-Only View of Inquiries: NO Delete Buttons!
           ========================================================================= */}
        {activeTab === 'enquiries' && (
          <div className="space-y-6">
            
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-teal-950/40 border border-slate-800 p-5 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-teal-400" />
                    <span>{t('Parent & Student Inquiries', 'अभिभावक एवं छात्र पूछताछ')}</span>
                  </h2>
                  <span className="bg-teal-500/20 text-teal-300 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-teal-500/30">
                    VIEW ONLY
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {t(
                    'Read-only review of incoming queries from students and parents submitted via the public contact portal.',
                    'वेबसाइट संपर्क फॉर्म के माध्यम से प्राप्त पूछताछ का पठन विवरण। (नोट: उत्तर एवं प्रशासनिक निर्णय कार्यालय द्वारा प्रबंधित हैं)'
                  )}
                </p>
              </div>

              {/* Informational badge */}
              <div className="bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-2xl flex items-center gap-2 text-xs text-slate-400">
                <Shield className="w-4 h-4 text-teal-400 flex-shrink-0" />
                <span>Read-Only Access • No Deletion Privileges</span>
              </div>
            </div>

            {/* Search Box */}
            <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl flex items-center justify-between gap-3 text-xs">
              <div className="relative w-full max-w-md">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="नाम, फोन नंबर या विषय से खोजें..."
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white pl-8 pr-3 py-1.5 rounded-xl focus:outline-none focus:border-teal-500 text-xs"
                />
              </div>

              <div className="text-slate-400 text-[11px]">
                कुल {filteredEnquiries.length} पूछताछ
              </div>
            </div>

            {/* Enquiries Table / Cards */}
            {isLoadingEnquiries ? (
              <div className="p-12 text-center text-slate-400 text-xs">
                पूछताछ लोड हो रही है...
              </div>
            ) : filteredEnquiries.length === 0 ? (
              <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-3xl p-10 text-center">
                <MessageSquare className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400 font-medium">कोई पूछताछ रिकॉर्ड उपलब्ध नहीं है।</p>
              </div>
            ) : (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800 text-[11px]">
                      <tr>
                        <th className="py-3 px-4">नाम (Name)</th>
                        <th className="py-3 px-4">संपर्क (Contact)</th>
                        <th className="py-3 px-4">विषय (Subject)</th>
                        <th className="py-3 px-4">दिनांक (Date)</th>
                        <th className="py-3 px-4 text-right">कार्य (Action)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredEnquiries.map((enq, idx) => (
                        <tr key={enq.id || idx} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-4 font-bold text-white whitespace-nowrap">
                            {enq.name}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="flex flex-col">
                              <a href={`tel:${enq.phone}`} className="text-emerald-400 hover:underline flex items-center gap-1 font-medium">
                                <Phone className="w-3 h-3" />
                                {enq.phone}
                              </a>
                              {enq.email && (
                                <a href={`mailto:${enq.email}`} className="text-slate-400 text-[11px] hover:underline flex items-center gap-1 mt-0.5">
                                  <Mail className="w-3 h-3" />
                                  {enq.email}
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 max-w-xs truncate text-slate-300">
                            {enq.subject || 'सामान्य पूछताछ'}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-slate-400 text-[11px]">
                            {new Date(enq.created_at).toLocaleDateString('hi-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {/* Strictly View Details Only: NO Delete Button */}
                            <button
                              onClick={() => setSelectedEnquiry(enq)}
                              className="inline-flex items-center gap-1 text-teal-400 hover:text-teal-300 font-semibold px-2.5 py-1 rounded-lg bg-teal-950/40 border border-teal-800/50 hover:bg-teal-900/50 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>संदेश देखें</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Read-Only Enquiry Details Modal */}
            {selectedEnquiry && (
              <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-6 shadow-2xl relative animate-scaleUp">
                  
                  <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">{selectedEnquiry.name}</h3>
                        <p className="text-[11px] text-slate-400">पूछताछ विवरण (Read-Only)</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedEnquiry(null)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="mt-4 space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase font-semibold">फोन नंबर</span>
                        <a href={`tel:${selectedEnquiry.phone}`} className="text-emerald-400 font-bold hover:underline flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3" />
                          {selectedEnquiry.phone}
                        </a>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase font-semibold">ईमेल</span>
                        <span className="text-slate-300 font-medium">
                          {selectedEnquiry.email || 'उपलब्ध नहीं'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-semibold mb-1">विषय</span>
                      <p className="font-bold text-white text-sm bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                        {selectedEnquiry.subject || 'सामान्य पूछताछ'}
                      </p>
                    </div>

                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-semibold mb-1">पूरा संदेश / प्रश्न</span>
                      <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-slate-200 leading-relaxed whitespace-pre-line max-h-48 overflow-y-auto">
                        {selectedEnquiry.message}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-teal-400/80">
                      * केवल पठन अधिकार • प्रशासनिक कार्रवाई हेतु कार्यालय से संपर्क करें
                    </span>
                    <button
                      onClick={() => setSelectedEnquiry(null)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl transition-colors"
                    >
                      बंद करें
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </main>

      {/* =========================================================================
          STAFF DASHBOARD FOOTER
         ========================================================================= */}
      <footer className="border-t border-slate-800 bg-slate-900/80 py-4 px-4 text-center text-xs text-slate-500">
        <p>
          © 2026 {t(SCHOOL_INFO.nameEn, SCHOOL_INFO.nameHi)} • {t('Faculty Academic Workspace (Read-Only Mode)', 'शिक्षक शैक्षणिक संकाय पोर्टल (केवल पठन मोड)')}
        </p>
      </footer>

      {/* Custom Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        itemTitle={confirmModal.itemTitle}
        message={confirmModal.message}
        subMessage={confirmModal.subMessage}
        variant={confirmModal.variant}
        confirmText={confirmModal.confirmText}
        cancelText={confirmModal.cancelText}
        isLoading={confirmModal.isLoading}
        onConfirm={confirmModal.onConfirm}
        onClose={closeConfirmModal}
      />
    </div>
  );
};
