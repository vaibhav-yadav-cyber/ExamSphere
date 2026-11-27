export type Language = 'en' | 'hi';

export interface NoticeItem {
  id: string;
  titleEn: string;
  titleHi: string;
  date: string;
  category: 'admission' | 'exam' | 'holiday' | 'event' | 'circular';
  isNew?: boolean;
  fileUrl?: string;
  detailsEn?: string;
  detailsHi?: string;
}

export interface FacilityItem {
  id: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  iconName: string;
  status: 'available' | 'verified' | 'configurable';
  featuresEn: string[];
  featuresHi: string[];
}

export interface AcademicStage {
  id: string;
  titleEn: string;
  titleHi: string;
  gradesEn: string;
  gradesHi: string;
  ageGroup: string;
  overviewEn: string;
  overviewHi: string;
  subjectsEn: string[];
  subjectsHi: string[];
  highlightsEn: string[];
  highlightsHi: string[];
  streamNoteEn?: string;
  streamNoteHi?: string;
}

export interface GalleryItem {
  id: string;
  titleEn: string;
  titleHi: string;
  category: 'campus' | 'classroom' | 'labs' | 'sports' | 'cultural';
  imageUrl: string;
  captionEn: string;
  captionHi: string;
  storagePath?: string;
  createdAt?: string;
}

export interface EnquiryFormData {
  studentName: string;
  parentName: string;
  mobile: string;
  classApplying: string;
  previousSchool: string;
  message: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}
