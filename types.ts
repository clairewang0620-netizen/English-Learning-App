export type Category = 'CET-4' | 'CET-6' | 'TEM-4' | 'TEM-8' | 'IELTS' | '商务' | '金融' | '科技' | '文化' | '社交' | '通用' | '其他';
export type ArticleCategory = '商业' | '科技' | '社会' | '文化' | '教育' | '其他';

export interface Sentence {
  en: string;
  cn: string;
}

export interface Word {
  id: string;
  en: string;
  ipa: string;
  cn: string;
  definitionEn?: string;
  categories: Category[];
  sentences: Sentence[];
}

export interface Group {
  id: string;
  name: string;
  words: Word[];
}

export interface ArticleKeyword {
  en: string;
  cn: string;
}

export interface ArticleParagraph {
  en: string;
  cn: string;
}

export interface Article {
  id: string;
  title: string;
  category: ArticleCategory;
  paragraphs: ArticleParagraph[];
  keywords: ArticleKeyword[];
}