import { telHref } from '../utils/contactLinks';
import { formatHours } from '../utils/hours';
// Visible question-and-answer content for the services and insurance pages.
// Rendered by Faq.astro as plain headings and paragraphs (no FAQPage structured data).
import businessInfo from './businessInfo.json';

export interface FaqLink {
  href: string;
  text: string;
}

// An answer is a run of plain text and links, rendered as one paragraph
export type FaqAnswerPart = string | FaqLink;

export interface FaqItem {
  question: string;
  answer: Array<FaqAnswerPart>;
}

// Monday - Thursday hours, e.g. "8:00 AM - 5:00 PM"
export const openHours = formatHours(businessInfo.hours.schedule.monday);

const phone: FaqLink = { href: telHref, text: businessInfo.phone };

export const servicesFaqs: Array<FaqItem> = [
  {
    question: 'Do you offer Invisalign?',
    answer: [
      'Yes. We offer Invisalign clear aligners, which use a series of clear, removable aligners to gradually straighten teeth.',
    ],
  },
  {
    question: 'Can I get a same-day appointment for a dental emergency?',
    answer: [
      'We offer same-day emergency appointments during office hours for new and existing patients. Call us at ',
      phone,
      ', and see our ',
      { href: '/emergency-dentist/', text: 'emergency dental care page' },
      ' for what to do in the meantime.',
    ],
  },
  {
    question: 'What are your office hours?',
    answer: [
      `We're open Monday - Thursday, ${openHours}, and closed Friday - Sunday. If you're a patient of ours with a dental emergency when the office is closed, call `,
      phone,
      ' and choose the emergency option from the phone menu.',
    ],
  },
  {
    question: 'Do you accept my insurance?',
    answer: [
      'We accept most insurance plans. See the plans we accept on our ',
      { href: '/insurance/', text: 'insurance page' },
      ', or call us at ',
      phone,
      ' to ask about yours.',
    ],
  },
  {
    question: "What are my options if I don't have insurance?",
    answer: [
      'We offer an in-house Dental Health Savings Club for patients without insurance, as well as financing through CareCredit. See our ',
      { href: '/payments/', text: 'payment options' },
      ' for details.',
    ],
  },
];

export const insuranceFaqs: Array<FaqItem> = [
  {
    question: 'How can I find out what my insurance covers?',
    answer: [
      "Start with your insurance provider's website. Sign in to your member account and you'll find the details of your plan and what it covers. If you can't find what you need there, call us at ",
      phone,
      " and we'll help.",
    ],
  },
  {
    question: 'Can your office check my benefits for me?',
    answer: [
      "Yes. If you can't find what you need on your insurance provider's website, we can verify your benefits before your visit or while you're in the office. Call us at ",
      phone,
      '.',
    ],
  },
  {
    question: 'What should I bring to my appointment?',
    answer: ['Bring your insurance card and a photo ID.'],
  },
  {
    question: "What if I don't have dental insurance?",
    answer: [
      'We offer an in-house Dental Health Savings Club for patients without insurance, as well as financing through CareCredit. See our ',
      { href: '/payments/', text: 'payment options' },
      ' for details.',
    ],
  },
];
