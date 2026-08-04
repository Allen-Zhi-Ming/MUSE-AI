import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Zap, Shield, FileText, Smartphone, Network, Globe2, ChevronDown, PenTool, LayoutTemplate, History } from 'lucide-react';
import { T } from '../constants'; // For theme colors if needed, though we will use Tailwind mostly for structure and inline styles for exact Morandi colors.

interface MarketingPageProps {
  onLoginClick: () => void;
  locale: 'zh' | 'en' | 'ja' | 'ko';
  onLocaleChange: (locale: 'zh' | 'en' | 'ja' | 'ko') => void;
}

const translations = {
  zh: {
    navTitle: "MUSE AI",
    homeNav: "Musedini首頁",
    featuresNav: "核心特色",
    loginBtn: "開啟工作區",
    tagline: "高奢智慧寫作與個人企劃案沙盒",
    heroTitlePart1: "重塑靈感，",
    heroTitlePart2: "淬鍊卓越文字",
    heroDesc: "Muse AI 專為極致內容創作者打造。融合 Local-First 本地隱私與強大 AI 協作，這是一個純淨、無干擾的智慧寫作與文件管理宇宙，讓您的每一個點子都能優雅落地。",
    exploreBtn: "立即進入沙盒",
    learnMoreBtn: "探索功能",
    whyChooseTitle: "為何選擇 MUSE AI？",
    whyChooseSubtitle: "專為高價值內容創造而生的基礎架構",
    ctaTitle: "準備好開始您的下一個偉大企劃了嗎？",
    ctaDesc: "無論是深度研究、文學創作還是專業報告，Muse AI 都能為您提供最優雅的撰寫與整理體驗。",
    ctaBtn: "免費建立個人工作區",
    aboutMusedini: "關於 Musedini",
    terms: "服務條款",
    privacy: "隱私權政策",
    copyright: "Musedini. 保留所有權利。",
    features: [
      {
        icon: "Shield",
        title: "極致隱私保護 (Local-First)",
        desc: "您的創作心血預設儲存於裝置本地端。在單機沙盒模式下，給您最高規格的安全感與隱私保護。"
      },
      {
        icon: "PenTool",
        title: "智慧寫作助理",
        desc: "整合頂尖大型語言模型，隨時為您提供靈感啟發、文章續寫、語氣潤飾與結構重組，成為您的第二大腦。"
      },
      {
        icon: "Network",
        title: "靈動樹狀整理",
        desc: "極致流暢的樹狀雙端拖放體驗，讓思緒與資料層級平滑歸位、井然有序，告別凌亂的文件夾。"
      },
      {
        icon: "History",
        title: "時光沙盒 (版本控制)",
        desc: "仿若時光機的 Git-like 版本歷史，逐行還原靈感蛻變與卓越演進，讓您隨時找回最初的感動。"
      },
      {
        icon: "FileText",
        title: "無縫格式匯出",
        desc: "支援一鍵生成 100% 真實 PDF、Word 及 Excel 格式，無縫連動您的日常辦公與專業出版系統。"
      },
      {
        icon: "LayoutTemplate",
        title: "莫蘭迪美學介面",
        desc: "低飽和度的莫蘭迪色系設計，減少長時間工作的視覺疲勞，打造沉浸式、純粹的頂級寫作環境。"
      }
    ]
  },
  en: {
    navTitle: "MUSE AI",
    homeNav: "Home",
    featuresNav: "Features",
    loginBtn: "Launch Workspace",
    tagline: "Premium Smart Writing & Personal Project Sandbox",
    heroTitlePart1: "Reshape Inspiration,",
    heroTitlePart2: "Refine Excellence",
    heroDesc: "Muse AI is crafted for ultimate content creators. Blending Local-First privacy with powerful AI collaboration, it's a pure, distraction-free smart writing and document management universe where every idea lands elegantly.",
    exploreBtn: "Enter Sandbox Now",
    learnMoreBtn: "Explore Features",
    whyChooseTitle: "Why Choose MUSE AI?",
    whyChooseSubtitle: "Infrastructure built for high-value content creation",
    ctaTitle: "Ready to start your next great project?",
    ctaDesc: "Whether it's in-depth research, literary creation, or professional reports, Muse AI provides you with the most elegant writing and organizing experience.",
    ctaBtn: "Create Free Workspace",
    aboutMusedini: "About Musedini",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    copyright: "Musedini. All rights reserved.",
    features: [
      {
        icon: "Shield",
        title: "Ultimate Privacy (Local-First)",
        desc: "Your creative work is stored locally on your device by default. Sandbox mode provides the highest level of security and privacy."
      },
      {
        icon: "PenTool",
        title: "Smart Writing Assistant",
        desc: "Integrated with top LLMs to provide inspiration, text continuation, tone refinement, and restructuring at any time."
      },
      {
        icon: "Network",
        title: "Dynamic Tree Organization",
        desc: "Fluid drag-and-drop tree interface keeps your thoughts and data hierarchy perfectly organized. Say goodbye to messy folders."
      },
      {
        icon: "History",
        title: "Time Sandbox (Version Control)",
        desc: "A Git-like version history acts as a time machine, restoring the evolution of your inspiration line by line."
      },
      {
        icon: "FileText",
        title: "Seamless Format Export",
        desc: "One-click export to 100% real PDF, Word, and Excel formats, seamlessly connecting to your daily office and publishing systems."
      },
      {
        icon: "LayoutTemplate",
        title: "Morandi Aesthetic UI",
        desc: "Low-saturation Morandi color design reduces visual fatigue during long hours, creating an immersive, pure writing environment."
      }
    ]
  },
  ja: {
    navTitle: "MUSE AI",
    homeNav: "ホーム",
    featuresNav: "主な機能",
    loginBtn: "ワークスペースを開く",
    tagline: "高級なスマート執筆＆個人プロジェクトサンドボックス",
    heroTitlePart1: "インスピレーションを再構築し、",
    heroTitlePart2: "卓越した文章を磨き上げる",
    heroDesc: "Muse AI は究極のコンテンツクリエイターのために作られました。ローカルファーストのプライバシーと強力なAIコラボレーションを融合させた、純粋で集中できるスマート執筆・ドキュメント管理の宇宙です。",
    exploreBtn: "今すぐサンドボックスへ",
    learnMoreBtn: "機能を探索",
    whyChooseTitle: "なぜ MUSE AI を選ぶのか？",
    whyChooseSubtitle: "高付加価値なコンテンツ作成のためのインフラストラクチャ",
    ctaTitle: "次の素晴らしいプロジェクトを始める準備はできましたか？",
    ctaDesc: "綿密な調査、文学的創作、専門的なレポートなど、Muse AI は最もエレガントな執筆と整理の体験を提供します。",
    ctaBtn: "無料のワークスペースを作成",
    aboutMusedini: "Musedini について",
    terms: "利用規約",
    privacy: "プライバシーポリシー",
    copyright: "Musedini. All rights reserved.",
    features: [
      {
        icon: "Shield",
        title: "究極のプライバシー (ローカルファースト)",
        desc: "あなたの創作物はデフォルトでデバイスのローカルに保存されます。サンドボックスモードにより最高レベルのセキュリティを提供します。"
      },
      {
        icon: "PenTool",
        title: "スマート執筆アシスタント",
        desc: "トップクラスのLLMを統合し、インスピレーションの提供、文章の続き、トーンの洗練、構造の再編成をいつでもサポートします。"
      },
      {
        icon: "Network",
        title: "動的なツリー整理",
        desc: "極めてスムーズなドラッグ＆ドロップのツリーUIにより、思考とデータの階層が整理され、煩雑なフォルダから解放されます。"
      },
      {
        icon: "History",
        title: "タイムサンドボックス (バージョン管理)",
        desc: "タイムマシンのようなGit風のバージョン履歴により、インスピレーションの進化と卓越へのプロセスを行単位で復元します。"
      },
      {
        icon: "FileText",
        title: "シームレスなフォーマット出力",
        desc: "100%本物のPDF、Word、Excel形式へのワンクリック出力に対応し、日常のオフィスや出版システムとシームレスに連携します。"
      },
      {
        icon: "LayoutTemplate",
        title: "モランディ美学のUI",
        desc: "低彩度のモランディカラー設計により、長時間の作業による目の疲れを軽減し、没入型で純粋な執筆環境を作り出します。"
      }
    ]
  },
  ko: {
    navTitle: "MUSE AI",
    homeNav: "홈",
    featuresNav: "핵심 기능",
    loginBtn: "워크스페이스 열기",
    tagline: "프리미엄 스마트 글쓰기 및 개인 프로젝트 샌드박스",
    heroTitlePart1: "영감을 재구성하고,",
    heroTitlePart2: "탁월함을 정제하다",
    heroDesc: "Muse AI는 궁극의 콘텐츠 크리에이터를 위해 만들어졌습니다. 로컬 퍼스트 프라이버시와 강력한 AI 협업이 융합된, 방해 요소 없는 순수한 스마트 글쓰기 및 문서 관리 우주입니다.",
    exploreBtn: "지금 샌드박스 입장",
    learnMoreBtn: "기능 살펴보기",
    whyChooseTitle: "왜 MUSE AI인가요?",
    whyChooseSubtitle: "고부가가치 콘텐츠 창작을 위한 인프라",
    ctaTitle: "다음 위대한 프로젝트를 시작할 준비가 되셨나요?",
    ctaDesc: "심층 연구, 문학 창작, 전문 보고서 등 어떤 작업이든 Muse AI는 가장 우아한 글쓰기 및 정리 경험을 제공합니다.",
    ctaBtn: "무료 워크스페이스 생성",
    aboutMusedini: "Musedini 소개",
    terms: "이용약관",
    privacy: "개인정보처리방침",
    copyright: "Musedini. All rights reserved.",
    features: [
      {
        icon: "Shield",
        title: "궁극의 프라이버시 (로컬 퍼스트)",
        desc: "창작물은 기본적으로 기기 로컬에 저장됩니다. 샌드박스 모드는 최고 수준의 보안과 프라이버시를 제공합니다."
      },
      {
        icon: "PenTool",
        title: "스마트 글쓰기 어시스턴트",
        desc: "최고의 LLM과 통합되어 영감 제공, 문장 이어쓰기, 톤 보정, 구조 재구성을 언제든 지원합니다."
      },
      {
        icon: "Network",
        title: "유기적인 트리 정리",
        desc: "매끄러운 드래그 앤 드롭 트리 UI로 생각과 데이터의 계층 구조를 완벽하게 정리하여 지저분한 폴더에서 벗어나게 합니다."
      },
      {
        icon: "History",
        title: "타임 샌드박스 (버전 관리)",
        desc: "타임머신 같은 Git 형태의 버전 기록이 영감의 진화와 탁월함을 향한 과정을 줄 단위로 복원합니다."
      },
      {
        icon: "FileText",
        title: "매끄러운 포맷 내보내기",
        desc: "100% 실제 PDF, Word, Excel 형식으로 원클릭 내보내기를 지원하여 일상적인 오피스 및 출판 시스템과 매끄럽게 연결됩니다."
      },
      {
        icon: "LayoutTemplate",
        title: "모란디 미학 UI",
        desc: "저채도의 모란디 컬러 디자인이 장시간 작업 시의 시각적 피로를 줄여주며 몰입도 높은 순수한 글쓰기 환경을 만듭니다."
      }
    ]
  }
};

const iconMap: Record<string, React.ReactNode> = {
  Shield: <Shield className="w-6 h-6" />,
  PenTool: <PenTool className="w-6 h-6" />,
  Network: <Network className="w-6 h-6" />,
  History: <History className="w-6 h-6" />,
  FileText: <FileText className="w-6 h-6" />,
  LayoutTemplate: <LayoutTemplate className="w-6 h-6" />
};

const localeOptions = [
  { value: 'zh', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' }
] as const;

const MarketingPage = ({ onLoginClick, locale, onLocaleChange }: MarketingPageProps) => {
  const t = translations[locale] || translations['en'];
  const localeLabel = { zh: '繁中', en: 'EN', ja: '日本語', ko: '한국어' }[locale];
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLocaleMenuOpen, setIsLocaleMenuOpen] = useState(false);

  const selectLocale = (nextLocale: MarketingPageProps['locale']) => {
    onLocaleChange(nextLocale);
    setIsLocaleMenuOpen(false);
  };

  return (
    <div id="top" className="h-[100dvh] w-full text-white font-sans overflow-y-auto overflow-x-hidden bg-[#0a0a0a] relative selection:bg-[#C5A059]/30 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      {/* Background Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[#C5A059]/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-[-10%] w-[400px] h-[400px] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none" />
      
      {/* Navbar */}
      <nav className="fixed top-0 left-0 z-50 w-full border-b border-white/5 bg-[#090909]/80 px-4 py-3 backdrop-blur-xl min-[880px]:px-8 min-[880px]:py-0" aria-label="主要導覽">
        <div className="flex items-center justify-between min-[880px]:hidden">
          <a href="#top" className="flex items-center gap-2.5" aria-label="MUSE AI 首頁">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2C48D]/25 bg-gradient-to-br from-[#21170b] via-[#8D5B18] to-[#E2C48D] shadow-[0_8px_22px_rgba(197,160,89,0.18)]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path d="M5 17V7l4 6 3-5 3 5 4-6v10" fill="none" stroke="white" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5 19h14" stroke="#F3D99F" strokeWidth="1.1" strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[15px] font-semibold tracking-[0.16em] text-white" style={{ fontFamily: "'Inter', sans-serif" }}>MUSE<span className="ml-1 text-[#E2C48D]">AI</span></span>
          </a>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button type="button" onClick={() => { setIsLocaleMenuOpen((open) => !open); setIsMenuOpen(false); }} aria-label="選擇介面語言" aria-expanded={isLocaleMenuOpen} aria-controls="muse-locale-navigation-mobile" className="flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.035] px-2.5 text-white/70 transition-colors hover:border-[#E2C48D]/35 hover:text-[#F3D99F]">
                <Globe2 className="h-4 w-4" aria-hidden="true" /><span className="text-[11px] font-semibold">{localeLabel}</span><ChevronDown className={`h-3 w-3 text-white/45 transition-transform ${isLocaleMenuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {isLocaleMenuOpen && (
                <div id="muse-locale-navigation-mobile" className="absolute right-0 top-[calc(100%+8px)] z-[60] min-w-36 rounded-2xl border border-[#E2C48D]/25 bg-[#100f0c]/95 p-2 shadow-[0_20px_48px_rgba(0,0,0,0.48)] backdrop-blur-xl" role="menu" aria-label="選擇介面語言">
                  {localeOptions.map((option) => <button key={option.value} type="button" role="menuitemradio" aria-checked={locale === option.value} onClick={() => selectLocale(option.value)} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${locale === option.value ? 'bg-[#E2C48D]/15 text-[#F3D99F]' : 'text-white/75 hover:bg-[#E2C48D]/10 hover:text-[#F3D99F]'}`}><span>{option.label}</span>{locale === option.value && <span aria-hidden="true">✓</span>}</button>)}
                </div>
              )}
            </div>
            <button onClick={() => { setIsMenuOpen((open) => !open); setIsLocaleMenuOpen(false); }} aria-label={isMenuOpen ? '關閉導覽選單' : '開啟導覽選單'} aria-expanded={isMenuOpen} aria-controls="muse-navigation" className="group flex h-9 w-9 items-center justify-center rounded-full border border-[#E2C48D]/55 bg-[#100e0a] text-[#E2C48D] shadow-[0_8px_20px_rgba(0,0,0,0.32)] transition-all duration-300 hover:border-[#F3D99F] hover:bg-[#1b160d]">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>

        <div className="hidden h-[76px] items-center justify-between min-[880px]:flex">
          <a href="#top" className="group flex w-fit items-center gap-3" aria-label="MUSE AI 首頁">
            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-[#E2C48D]/30 bg-gradient-to-br from-[#18120b] via-[#8D5B18] to-[#E2C48D] shadow-[0_10px_28px_rgba(197,160,89,0.2)] transition-transform duration-300 group-hover:-translate-y-0.5">
              <div className="absolute inset-x-1 top-1 h-px bg-white/35" />
              <svg viewBox="0 0 24 24" className="relative h-5 w-5" aria-hidden="true"><path d="M5 17V7l4 6 3-5 3 5 4-6v10" fill="none" stroke="white" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" /><path d="M5 19h14" stroke="#F3D99F" strokeWidth="1.1" strokeLinecap="round" /></svg>
            </div>
            <span className="flex flex-col leading-none"><span className="text-[17px] font-semibold tracking-[0.2em] text-white" style={{ fontFamily: "'Inter', sans-serif" }}>MUSE<span className="ml-1 text-[#E2C48D]">AI</span></span><span className="mt-1.5 text-[9px] font-semibold tracking-[0.24em] text-white/35">CREATIVE INTELLIGENCE</span></span>
          </a>
          <div className="flex items-center justify-end gap-3">
            <div className="relative">
              <button type="button" onClick={() => { setIsLocaleMenuOpen((open) => !open); setIsMenuOpen(false); }} aria-label="選擇介面語言" aria-expanded={isLocaleMenuOpen} aria-controls="muse-locale-navigation-desktop" className="flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3 text-white/70 transition-colors hover:border-[#E2C48D]/35 hover:text-[#F3D99F]">
                <Globe2 className="h-4 w-4" aria-hidden="true" /><span className="text-xs font-semibold tracking-wide">{localeLabel}</span><ChevronDown className={`h-3.5 w-3.5 text-white/45 transition-transform ${isLocaleMenuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {isLocaleMenuOpen && (
                <div id="muse-locale-navigation-desktop" className="absolute right-0 top-[calc(100%+8px)] z-[60] min-w-40 rounded-2xl border border-[#E2C48D]/25 bg-[#100f0c]/95 p-2 shadow-[0_20px_48px_rgba(0,0,0,0.48)] backdrop-blur-xl" role="menu" aria-label="選擇介面語言">
                  {localeOptions.map((option) => <button key={option.value} type="button" role="menuitemradio" aria-checked={locale === option.value} onClick={() => selectLocale(option.value)} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${locale === option.value ? 'bg-[#E2C48D]/15 text-[#F3D99F]' : 'text-white/75 hover:bg-[#E2C48D]/10 hover:text-[#F3D99F]'}`}><span>{option.label}</span>{locale === option.value && <span aria-hidden="true">✓</span>}</button>)}
                </div>
              )}
            </div>
            <button onClick={() => { setIsMenuOpen((open) => !open); setIsLocaleMenuOpen(false); }} aria-label={isMenuOpen ? '關閉導覽選單' : '開啟導覽選單'} aria-expanded={isMenuOpen} aria-controls="muse-navigation" className="group flex h-10 w-10 items-center justify-center rounded-full border border-[#E2C48D]/55 bg-[#100e0a] text-[#E2C48D] shadow-[0_8px_20px_rgba(0,0,0,0.32)] transition-all duration-300 hover:border-[#F3D99F] hover:bg-[#1b160d]">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div id="muse-navigation" className="absolute right-4 top-[calc(100%+8px)] w-52 rounded-2xl border border-[#E2C48D]/25 bg-[#100f0c]/95 p-2 shadow-[0_20px_48px_rgba(0,0,0,0.48)] backdrop-blur-xl min-[880px]:right-8" role="menu">
            <a href="https://musedini.com/" target="_blank" rel="noopener noreferrer" onClick={() => setIsMenuOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-medium text-white/75 transition-colors hover:bg-[#E2C48D]/10 hover:text-[#F3D99F]" role="menuitem">{t.homeNav}</a>
            <a href="#features" onClick={() => setIsMenuOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-medium text-white/75 transition-colors hover:bg-[#E2C48D]/10 hover:text-[#F3D99F]" role="menuitem">{t.featuresNav}</a>
            <button onClick={() => { setIsMenuOpen(false); onLoginClick(); }} className="mt-1 flex w-full items-center justify-between rounded-xl bg-[#E2C48D] px-3 py-2.5 text-left text-sm font-bold text-[#19140b] transition-colors hover:bg-[#F3D99F]" role="menuitem">{t.loginBtn}<span aria-hidden="true">↗</span></button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 px-6 max-w-6xl mx-auto flex flex-col items-center text-center z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 text-sm font-medium border border-[#C5A059]/30 bg-[#C5A059]/10 text-[#E2C48D]"
        >
          <span className="w-2 h-2 rounded-full bg-[#E2C48D] animate-pulse"></span>
          {t.tagline}
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold leading-tight mb-6 tracking-tight"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {t.heroTitlePart1} <br/>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#E2C48D] via-[#C5A059] to-[#D97706]">
            {t.heroTitlePart2}
          </span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl max-w-2xl text-white/60 mb-10 leading-relaxed font-light"
        >
          {t.heroDesc}
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <button 
            onClick={onLoginClick}
            className="px-8 py-4 rounded-full font-bold text-lg shadow-[0_0_20px_rgba(197,160,89,0.3)] hover:shadow-[0_0_30px_rgba(197,160,89,0.5)] transition-all transform hover:-translate-y-1 text-[#0a0a0a] bg-gradient-to-r from-[#E2C48D] to-[#C5A059]"
          >
            {t.exploreBtn}
          </button>
          <a href="#features" className="px-8 py-4 rounded-full font-medium text-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-white backdrop-blur-sm">
            {t.learnMoreBtn}
          </a>
        </motion.div>
      </section>

      {/* App Preview Mockup / Decorative */}
      <section className="max-w-5xl mx-auto px-6 mb-32 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="rounded-2xl border border-white/10 p-2 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative bg-black/40 backdrop-blur-xl"
        >
          <div className="absolute top-4 left-4 flex gap-2 z-20">
            <div className="w-3 h-3 rounded-full bg-white/20"></div>
            <div className="w-3 h-3 rounded-full bg-white/20"></div>
            <div className="w-3 h-3 rounded-full bg-white/20"></div>
          </div>
          <div className="w-full aspect-[16/9] rounded-xl overflow-hidden relative bg-[#0f0f0f] border border-white/5">
             {/* Mockup interior content to show the "vibe" */}
             <div className="absolute inset-0 flex">
                <div className="w-64 border-r border-white/5 p-4 hidden md:flex flex-col gap-4 bg-[#0a0a0a]/50">
                    <div className="h-6 w-32 rounded bg-white/5 mt-6 mb-2"></div>
                    <div className="h-4 w-full rounded bg-white/5"></div>
                    <div className="h-4 w-5/6 rounded bg-white/5"></div>
                    <div className="h-4 w-4/6 rounded bg-white/5"></div>
                </div>
                <div className="flex-1 p-8 flex flex-col gap-6 relative">
                    {/* Inner glowing orb */}
                    <div className="absolute top-[20%] left-[30%] w-[300px] h-[300px] rounded-full bg-[#C5A059]/5 blur-[80px] pointer-events-none" />
                    
                    <div className="h-8 w-64 rounded bg-gradient-to-r from-[#C5A059]/20 to-transparent"></div>
                    <div className="h-4 w-full rounded bg-white/5"></div>
                    <div className="h-4 w-full rounded bg-white/5"></div>
                    <div className="h-4 w-3/4 rounded bg-white/5"></div>
                    <div className="mt-8 flex gap-4">
                       <div className="h-32 flex-1 rounded-xl bg-white/5 border border-white/5 shadow-inner"></div>
                       <div className="h-32 flex-1 rounded-xl bg-white/5 border border-white/5 shadow-inner"></div>
                    </div>
                </div>
             </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 relative z-10 border-t border-white/5 bg-[#0a0a0a]/50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-white tracking-tight">{t.whyChooseTitle}</h2>
            <p className="text-white/50 text-lg">{t.whyChooseSubtitle}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {t.features.map((feature: any, index: number) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-8 rounded-2xl hover:shadow-[0_0_30px_rgba(197,160,89,0.1)] transition-all duration-300 border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] hover:border-[#C5A059]/30 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#C5A059]/0 via-transparent to-[#C5A059]/0 group-hover:from-[#C5A059]/5 transition-all duration-500" />
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-[#D97706] group-hover:to-[#C5A059] group-hover:text-[#0a0a0a] text-[#C5A059] bg-[#C5A059]/10 border border-[#C5A059]/20 group-hover:border-transparent relative z-10">
                  {iconMap[feature.icon]}
                </div>
                <h3 className="text-xl font-bold mb-3 text-white relative z-10">{feature.title}</h3>
                <p className="text-white/60 leading-relaxed text-sm font-light relative z-10">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative z-10">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl p-12 shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10 relative overflow-hidden bg-gradient-to-b from-white/[0.05] to-transparent backdrop-blur-xl"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#D97706] via-[#E2C48D] to-[#BFA366]"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[#C5A059]/5 blur-[100px] pointer-events-none" />
            
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white relative z-10 tracking-tight">{t.ctaTitle}</h2>
            <p className="text-lg text-white/60 mb-10 max-w-2xl mx-auto relative z-10 font-light">
              {t.ctaDesc}
            </p>
            <button 
              onClick={onLoginClick}
              className="relative z-10 px-10 py-4 rounded-full font-bold text-lg shadow-[0_0_20px_rgba(197,160,89,0.3)] hover:shadow-[0_0_30px_rgba(197,160,89,0.5)] transition-all transform hover:-translate-y-1 text-[#0a0a0a] bg-gradient-to-r from-[#E2C48D] to-[#C5A059]"
            >
              {t.ctaBtn}
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 relative z-10 bg-[#050505]">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3 text-white/50 font-medium text-sm">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[#0a0a0a] shadow-sm text-xs bg-gradient-to-br from-[#E2C48D] to-[#C5A059]">M</div>
            <span>© {new Date().getFullYear()} {t.copyright}</span>
          </div>
          <div className="flex gap-6 text-sm text-white/50 font-light">
            <a href="#" className="hover:text-[#C5A059] transition-colors">{t.aboutMusedini}</a>
            <a href="#" className="hover:text-[#C5A059] transition-colors">{t.terms}</a>
            <a href="#" className="hover:text-[#C5A059] transition-colors">{t.privacy}</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MarketingPage;
