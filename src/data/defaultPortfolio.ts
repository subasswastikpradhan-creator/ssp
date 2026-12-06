import type {
  ConnectContent,
  EducationContent,
  InterestItem,
  PortfolioState,
  ProfileContent,
  ProjectItem,
  SkillsContent,
  StoryContent,
} from '../types/portfolio';

import heroBackdropImg from '../assets/images/hero_skyverse_backdrop_1796576901066.jpg';
import swastikPortraitImg from '../assets/images/swastik_photo.jpg';
import boeingProjectImg from '../assets/images/project_boeing_aeromodelling_1796576902591.jpg';
import isfStartupImg from '../assets/images/project_isf_startup_1796576902999.jpg';
import aviationHorizonImg from '../assets/images/interest_aviation_horizon_1796576903181.jpg';
import aiSpaceGuardianImg from '../assets/images/project_ai_space_guardian_1796582055769.jpg';
import boeingKiitImg from '../assets/images/project_boeing_kiit_firefighting_1796582057303.jpg';
import boeingIitMadrasImg from '../assets/images/project_boeing_iit_madras_1796582058738.jpg';
import iitBombayTechfestImg from '../assets/images/project_iit_bombay_techfest_1796582058995.jpg';

export const ASSET_PATHS = {
  heroBackdrop: heroBackdropImg,
  portrait: swastikPortraitImg,
  boeingProject: boeingProjectImg,
  isfStartup: isfStartupImg,
  aviationHorizon: aviationHorizonImg,
  aiSpaceGuardian: aiSpaceGuardianImg,
  boeingKiit: boeingKiitImg,
  boeingIitMadras: boeingIitMadrasImg,
  iitBombayTechfest: iitBombayTechfestImg,
} as const;

export const DEFAULT_PROFILE: ProfileContent = {
  brandName: "SWASTIK'S SKYVERSE",
  fullName: 'Swastik Subas Pradhan',
  tagline: 'Dream Beyond Limits. Explore Beyond Horizons.',
  greeting: 'Welcome to My Skyverse.',
  heroHeadline: 'Exploring the World of Aviation, Technology & Innovation.',
  heroIntro:
    'I am an Aeronautical Engineering student at GIET University who believes in continuous learning, creative problem solving, and exploring new possibilities across flight, emerging technology, and purposeful leadership.',
  rotatingRoles: [
    'Aeronautical Engineering Student',
    'Aviation Enthusiast',
    'Technology Explorer',
    'Future Innovator',
  ],
  profileImageUrl: ASSET_PATHS.portrait,
  profileImageFileId: '',
  cvUrl: '',
  cvFileId: '',
  cvFileName: '',
};

export const DEFAULT_STORY: StoryContent = {
  whoIAm:
    'I am Swastik Subas Pradhan — an ambitious, curious, and growth-oriented Aeronautical Engineering student driven by a fascination with how human ingenuity turns physics into flight. I approach both engineering and life with an explorer’s mindset: asking deeper questions, embracing unfamiliar challenges, and turning curiosity into meaningful action.',
  educationalBackground:
    'Currently pursuing Aeronautical Engineering at GIET University in Gunupur, Odisha, India, I am building a strong foundation in the principles that govern flight, aircraft systems, and modern aerospace engineering while actively learning beyond the classroom through hands-on competitions and innovation platforms.',
  passions:
    'My core passions sit at the intersection of aviation, aerospace engineering, emerging technology, and entrepreneurship. Whether examining aircraft design philosophies, exploring startup ecosystems, or collaborating with driven teams, I thrive wherever bold ideas meet disciplined execution.',
  mindset:
    'I believe growth is an active choice. Adaptability, thoughtful communication, and the willingness to step into challenging environments shape how I learn and collaborate. Every obstacle is an opportunity to refine perspective, strengthen resilience, and raise the standard of what comes next.',
  ambitions:
    'I aspire to bridge technical engineering depth with visionary leadership and entrepreneurial thinking — contributing to advancements in aviation and aerospace technology while building initiatives that create real, lasting impact.',
  vision:
    'SWASTIK’S SKYVERSE represents more than a personal portfolio; it is a living chronicle of my evolution as an engineer, communicator, and future innovator — charting a trajectory that looks beyond conventional boundaries toward wider skies.',
  timeline: [
    {
      id: 'tl-curiosity',
      period: 'Foundation',
      title: 'Curiosity for Flight & Technology',
      subtitle: 'Early Inspiration',
      description:
        'Developed a lasting fascination with aircraft, aerodynamics, and how technology expands human possibility.',
    },
    {
      id: 'tl-giet',
      period: 'Current Chapter',
      title: 'Aeronautical Engineering at GIET University',
      subtitle: 'Gunupur, Odisha, India',
      description:
        'Advancing academic and practical knowledge in aeronautical engineering while cultivating leadership, teamwork, and interdisciplinary thinking.',
    },
    {
      id: 'tl-boeing',
      period: 'Hands-On Exploration',
      title: 'Boeing Aeromodelling Competition',
      subtitle: 'Aeromodelling & Engineering Experience',
      description:
        'Engaged with the world of practical aeromodelling, collaborative engineering design, and real-world flight challenges.',
    },
    {
      id: 'tl-isf',
      period: 'Innovation & Enterprise',
      title: 'ISF Startup Jathara',
      subtitle: 'Entrepreneurship & Innovation Exposure',
      description:
        'Explored startup culture, innovative thinking, and entrepreneurial perspectives alongside founders and builders.',
    },
    {
      id: 'tl-horizon',
      period: 'Looking Ahead',
      title: 'Beyond the Horizon',
      subtitle: 'Future Vision',
      description:
        'Dedicated to continuous learning, aerospace innovation, impactful projects, and building a distinctive career in aviation and technology.',
    },
  ],
};

export const DEFAULT_EDUCATION: EducationContent = {
  institution: 'GIET University',
  location: 'Gunupur, Odisha, India',
  field: 'Aeronautical Engineering',
  degree: 'Undergraduate Degree in Aeronautical Engineering',
  academicYear: 'Currently Pursuing',
  grades: '',
  coursework:
    'Aerodynamics, Aircraft Structures, Flight Mechanics, Propulsion Fundamentals, and Aerospace Engineering Principles.',
  highlights:
    'Actively engaged in continuous learning, technical exploration, aeromodelling initiatives, and entrepreneurship forums.',
};

export const DEFAULT_SKILLS: SkillsContent = {
  personalStrengths: [
    {
      id: 'str-comm',
      name: 'Communication',
      summary: 'Expressing complex technical and creative ideas with clarity, poise, and audience awareness.',
    },
    {
      id: 'str-lead',
      name: 'Leadership',
      summary: 'Taking initiative, aligning teammates around shared goals, and stepping up with accountability.',
    },
    {
      id: 'str-team',
      name: 'Teamwork',
      summary: 'Collaborating constructively across diverse perspectives to turn collective effort into results.',
    },
    {
      id: 'str-adapt',
      name: 'Adaptability',
      summary: 'Staying composed and resourceful when navigating new environments, constraints, or evolving goals.',
    },
    {
      id: 'str-conflict',
      name: 'Conflict Resolution',
      summary: 'Listening objectively, de-escalating friction, and guiding teams toward fair, constructive solutions.',
    },
    {
      id: 'str-problem',
      name: 'Problem Solving',
      summary: 'Breaking ambiguous engineering and organizational challenges into structured, actionable steps.',
    },
    {
      id: 'str-creativity',
      name: 'Creativity',
      summary: 'Imagining original possibilities and combining engineering discipline with inventive thinking.',
    },
    {
      id: 'str-learning',
      name: 'Continuous Learning',
      summary: 'Maintaining relentless curiosity and proactively acquiring new tools, ideas, and perspectives.',
    },
  ],
  technicalSkills: [
    {
      id: 'tech-aero',
      name: 'Aeronautical Engineering Foundations',
      summary: 'Studying core flight principles, aerodynamics, and aerospace engineering concepts at GIET University.',
    },
    {
      id: 'tech-model',
      name: 'Aeromodelling Concepts',
      summary: 'Exploring aircraft geometry, lightweight fabrication concepts, and hands-on model experimentation.',
    },
    {
      id: 'tech-systems',
      name: 'Aircraft & Aerospace Technology',
      summary: 'Following advancements in modern aircraft systems, propulsion trends, and next-generation aviation.',
    },
    {
      id: 'tech-explore',
      name: 'Emerging Technology Exploration',
      summary: 'Investigating digital tools, engineering workflows, and future-facing technologies.',
    },
  ],
  professionalSkills: [
    {
      id: 'prof-startup',
      name: 'Entrepreneurial Thinking',
      summary: 'Exploring how technical insights translate into viable ventures, value creation, and innovation ecosystems.',
    },
    {
      id: 'prof-coord',
      name: 'Project & Team Coordination',
      summary: 'Organizing collaborative milestones, discussions, and technical preparation across student initiatives.',
    },
    {
      id: 'prof-present',
      name: 'Presentation & Articulation',
      summary: 'Structuring compelling narratives for pitches, technical discussions, and professional engagements.',
    },
    {
      id: 'prof-growth',
      name: 'Personal Brand & Networking',
      summary: 'Building authentic connections across aviation, academia, technology, and startup communities.',
    },
  ],
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'ai-space-guardian',
    title: 'AI Space Guardian',
    category: 'aerospace',
    role: "Concept Initiative · SWASTIK'S SKYVERSE",
    timeframe: 'Ongoing Concept',
    summary:
      "AI Space Guardian is envisioned as an intelligent space-protection concept within SWASTIK'S SKYVERSE. Its vision is to explore how Artificial Intelligence can contribute to a safer space environment through:\n• Space surveillance and monitoring\n• Protection of satellites and space infrastructure\n• Detection of potential space threats\n• AI-powered analysis and intelligent alerts\n• Supporting safer and smarter space exploration",
    outcomes:
      'Visual & conceptual foundation pairing orbital surveillance networks, satellite infrastructure protection, and AI-driven planetary safety research.',
    imageUrl: ASSET_PATHS.aiSpaceGuardian,
    imageFileId: '',
    externalUrl: '',
    isFeatured: true,
    isPublished: true,
    sortOrder: 1,
    isDefaultSeed: true,
  },
  {
    id: 'boeing-aeromodelling-competition',
    title: 'Boeing Aeromodelling Competition',
    category: 'aeromodelling',
    role: 'Aeromodelling & Engineering',
    timeframe: '',
    summary:
      'Hands-on aeromodelling experience connected with the Boeing Aeromodelling Competition ecosystem — exploring aircraft design thinking, model engineering, teamwork, and practical aviation problem solving.',
    outcomes: '',
    imageUrl: ASSET_PATHS.boeingProject,
    imageFileId: '',
    externalUrl: '',
    isFeatured: true,
    isPublished: true,
    sortOrder: 2,
    isDefaultSeed: true,
  },
  {
    id: 'isf-startup-jathara',
    title: 'ISF Startup Jathara',
    category: 'startup',
    role: 'Entrepreneurship & Innovation',
    timeframe: '',
    summary:
      'Experience connected with ISF Startup Jathara — engaging with innovation culture, entrepreneurial energy, and idea-building perspectives.',
    outcomes: '',
    imageUrl: ASSET_PATHS.isfStartup,
    imageFileId: '',
    externalUrl: '',
    isFeatured: true,
    isPublished: true,
    sortOrder: 3,
    isDefaultSeed: true,
  },
  {
    id: 'boeing-national-kiit-bhubaneswar',
    title: 'Boeing National Aeromodelling Competition – KIIT Bhubaneswar',
    category: 'team',
    role: 'Team Project · RC Fixed-Wing Aircraft',
    timeframe: 'KIIT Bhubaneswar',
    summary:
      'Team aeromodelling engineering entry focused on the aerial firefighting challenge:\n• Aerial firefighting challenge\n• Build and pilot your own RC fixed-wing aircraft\n• Carry and release 1,000 ml of water\n• Maximum wingspan: 1 metre\n• Electric-powered aircraft',
    outcomes: '',
    imageUrl: ASSET_PATHS.boeingKiit,
    imageFileId: '',
    externalUrl: '',
    isFeatured: true,
    isPublished: true,
    sortOrder: 4,
    isDefaultSeed: true,
  },
  {
    id: 'boeing-aeromodelling-iit-madras-shaastra-2027',
    title: 'Boeing Aeromodelling Competition – IIT Madras (Shaastra 2027)',
    category: 'team',
    role: 'Team Project · Shaastra 2027',
    timeframe: '3–4 January 2027',
    summary:
      'Team aeromodelling competition entry for Boeing Aeromodelling Competition at IIT Madras (Shaastra 2027):\n• Scheduled for 3–4 January 2027\n• Collaborative RC aircraft engineering, flight preparation, and team execution',
    outcomes: '',
    imageUrl: ASSET_PATHS.boeingIitMadras,
    imageFileId: '',
    externalUrl: '',
    isFeatured: true,
    isPublished: true,
    sortOrder: 5,
    isDefaultSeed: true,
  },
  {
    id: 'national-aeromodelling-challenge-iit-bombay-techfest',
    title: 'National Aeromodelling Challenge – IIT Bombay Techfest',
    category: 'team',
    role: 'Team Project · IIT Bombay Techfest',
    timeframe: 'IIT Bombay Techfest',
    summary:
      'National-level team aeromodelling challenge at IIT Bombay Techfest:\n• Fixed-wing aircraft development\n• Golf-ball payload challenge',
    outcomes: '',
    imageUrl: ASSET_PATHS.iitBombayTechfest,
    imageFileId: '',
    externalUrl: '',
    isFeatured: true,
    isPublished: true,
    sortOrder: 6,
    isDefaultSeed: true,
  },
];

export const DEFAULT_CONNECT: ConnectContent = {
  fullName: 'Swastik Subas Pradhan',
  email: 'pradhanswastiksubaspradhan@gmail.com',
  phone: '+91 73496 33015',
  location: 'Gunupur, Odisha, India',
  whatsappUrl: 'https://wa.me/917349633015',
  linkedinUrl: 'https://www.linkedin.com/in/swastik-subas-pradhan-9a0191373/',
  instagramUrl: 'https://www.instagram.com/s__was_tik/',
  twitterUrl: 'https://x.com/SWASTIKsubash',
  threadsUrl: 'https://www.threads.com/@s__was_tik',
  personalProfileUrl: 'https://abcxon.com/profile/subasswastikpradhan',
};

export const INTERESTS_LIST: InterestItem[] = [
  {
    id: 'int-aviation',
    title: 'Aviation & Aerospace',
    focus: 'Flight & Exploration',
    description:
      'Studying the physics, design elegance, and boundless ambition that power modern aviation and spaceflight.',
  },
  {
    id: 'int-aircraft',
    title: 'Aircraft Technology',
    focus: 'Engineering Systems',
    description:
      'Following breakthroughs in airframes, aerodynamic efficiency, propulsion, and next-generation avionics.',
  },
  {
    id: 'int-innovation',
    title: 'Innovation',
    focus: 'Creative Thinking',
    description:
      'Challenging conventional boundaries and translating fresh ideas into practical, high-impact solutions.',
  },
  {
    id: 'int-entrepreneurship',
    title: 'Entrepreneurship',
    focus: 'Venture Mindset',
    description:
      'Exploring how technology-led ventures are imagined, validated, and grown from concept to reality.',
  },
  {
    id: 'int-technology',
    title: 'Technology',
    focus: 'Digital Frontier',
    description:
      'Staying curious about software, engineering tools, and emerging technologies shaping tomorrow’s industries.',
  },
  {
    id: 'int-leadership',
    title: 'Leadership',
    focus: 'People & Vision',
    description:
      'Inspiring collaborative momentum, navigating team dynamics, and leading with integrity and clarity.',
  },
  {
    id: 'int-personal-dev',
    title: 'Personal Development',
    focus: 'Self-Mastery',
    description:
      'Investing daily in sharper communication, disciplined habits, resilience, and purposeful mindset growth.',
  },
  {
    id: 'int-learning',
    title: 'Learning New Things',
    focus: 'Lifelong Curiosity',
    description:
      'Stepping eagerly into new subjects, perspectives, and technical disciplines to expand my horizon.',
  },
];

export const DEFAULT_PORTFOLIO: PortfolioState = {
  profile: DEFAULT_PROFILE,
  story: DEFAULT_STORY,
  education: DEFAULT_EDUCATION,
  skills: DEFAULT_SKILLS,
  connect: DEFAULT_CONNECT,
  projects: DEFAULT_PROJECTS,
  certificates: [],
};
