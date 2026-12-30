import type {
  Community,
  MediaAsset,
  Program,
  SitePageContent,
  SiteSettings,
  SunflowrEvent,
  WhatsAppGroup,
} from '../types/sunflowr';

export const MEDIA_ASSETS = {
  hero: '/src/assets/images/hero_sunflowr_community_1798560990786.jpg',
  about: '/src/assets/images/about_education_circle_1798560991196.jpg',
  education: '/src/assets/images/community_education_volunteering_1798560991204.jpg',
  chess: '/src/assets/images/community_chess_circle_1798560992037.jpg',
  reading: '/src/assets/images/community_reading_knowledge_1798560992449.jpg',
  youth: '/src/assets/images/community_youth_development_1798560992925.jpg',
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  platformName: 'SUNFLOWR',
  tagline: 'Connect. Grow. Create Change.',
  shortIntro:
    'An independent education and social-impact platform bringing people together through learning, volunteering, meaningful discussions, and welcoming communities.',
  contactEmail: '',
  whatsappContact: '',
  locationLabel: '',
  instagramUrl: '',
  linkedinUrl: '',
  youtubeUrl: '',
  announcementText: '',
};

export const DEFAULT_HOME_CONTENT: SitePageContent = {
  pageKey: 'home',
  heroTitle: 'A little connection can create a bigger change.',
  heroSubtitle:
    'Bringing people together through education, meaningful conversations, volunteering and communities that inspire positive change.',
  introHeading: 'Education should not stay inside four classroom walls.',
  introBody:
    'SUNFLOWR is built for students, educators, young professionals, volunteers, and curious minds who want to learn from each other, exchange honest perspectives, contribute their skills, and build lasting connections beyond one-off events.',
  secondaryHeading: 'Learn together, contribute what you know, stay connected.',
  secondaryBody:
    'Every educational session, open discussion, and volunteering effort connects into an active community network so conversations continue long after a single gathering ends.',
  missionText:
    'To connect people and create meaningful opportunities for learning, knowledge-sharing, volunteering and social contribution.',
  visionText:
    'To build an active and inclusive community where education, collaboration and individual contributions help create positive social change.',
};

export const DEFAULT_ABOUT_CONTENT: SitePageContent = {
  pageKey: 'about',
  heroTitle: 'Built on the belief that shared learning strengthens society.',
  heroSubtitle:
    'SUNFLOWR is an independent education and social-impact platform created to turn individual curiosity and generosity into collective growth.',
  introHeading: 'Our Story',
  introBody:
    'SUNFLOWR was created with the belief that education and positive social change grow stronger when people connect, share knowledge and work together. It aims to create a space where students, young people, educators, volunteers and individuals can participate in meaningful educational and community activities — without the noise of social media feeds or the formality of a conventional institution.',
  secondaryHeading: 'Why Education?',
  secondaryBody:
    'Education shapes more than exam scores. When young people encounter mentors, thoughtful peers, practical skills, and open conversations, they build confidence to make better decisions and help others do the same. Placing education at the center allows every community, reading circle, chess meetup, and volunteer effort to compound over time.',
  missionText:
    'To connect people and create meaningful opportunities for learning, knowledge-sharing, volunteering and social contribution.',
  visionText:
    'To build an active and inclusive community where education, collaboration and individual contributions help create positive social change.',
};

export const STARTER_COMMUNITIES: Community[] = [
  {
    id: 'education-volunteering',
    slug: 'education-volunteering',
    name: 'Education & Volunteering',
    shortDescription:
      'The core community for people committed to teaching support, mentoring, career guidance, and practical educational social impact.',
    introduction:
      'This is SUNFLOWR’s primary community bringing together educators, volunteers, students, and professionals who care deeply about accessible, meaningful learning.',
    purpose:
      'To coordinate educational initiatives, host honest conversations about how we learn, and make it easy for anyone to contribute time, skills, or knowledge.',
    whoShouldJoin:
      'College students, teachers, working professionals, mentors, and first-time volunteers looking to support education thoughtfully.',
    activities: [
      'Teaching support & after-school assistance',
      'Career guidance conversations',
      'Open educational discussions',
      'Digital literacy & online learning',
      'Educational session coordination',
      'Preparing simple learning materials',
    ],
    announcements:
      'Welcome to the Education & Volunteering community. Explore the topic-specific WhatsApp groups below to find where you would like to participate.',
    participationInstructions:
      'Choose a WhatsApp group that matches your interest. Open groups will display an invite link once published by the administrator; approval-required groups accept quick access requests.',
    imageUrl: MEDIA_ASSETS.education,
    status: 'published',
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'chess-community',
    slug: 'chess-community',
    name: 'Chess Community',
    shortDescription:
      'For chess enthusiasts, students, and beginners interested in strategic thinking, patience, focus, and in-person meetups.',
    introduction:
      'A calm, welcoming community built around the game of chess as a tool for concentration, problem solving, and friendly connection.',
    purpose:
      'To gather learners and experienced players for discussions, study circles, and organised meetups — not an online arcade, but a genuine community of thinkers.',
    whoShouldJoin:
      'Complete beginners learning piece movement, students building focus, and casual or club players who enjoy thoughtful discussion.',
    activities: [
      'Beginner-friendly game analysis',
      'Opening & endgame discussions',
      'Friendly offline and local meetups',
      'Peer learning between students and enthusiasts',
    ],
    announcements:
      'Note: SUNFLOWR hosts Chess as an offline and WhatsApp discussion community rather than an in-browser playable game.',
    participationInstructions:
      'Select the group suited to your comfort level. Request access for any moderated group and share a short note on your interest in chess.',
    imageUrl: MEDIA_ASSETS.chess,
    status: 'published',
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'reading-knowledge',
    slug: 'reading-knowledge',
    name: 'Reading & Knowledge',
    shortDescription:
      'For curious readers, lifelong learners, and people who enjoy sharing book recommendations, essays, and thoughtful perspectives.',
    introduction:
      'A quiet corner for readers who want to finish more books, explore unfamiliar subjects, and talk through ideas with attentive peers.',
    purpose:
      'To encourage consistent reading habits and cross-disciplinary curiosity through small reading circles and curated recommendations.',
    whoShouldJoin:
      'Anyone who enjoys reading non-fiction, biographies, literature, education essays, or exchanging concise notes on what they learn.',
    activities: [
      'Monthly reading circles',
      'Book & article discussions',
      'Cross-topic knowledge exchange',
      'Curated reader recommendations',
    ],
    announcements:
      'New reading prompts and circle schedules are shared inside the Reading Circle group and listed under Events & Activities.',
    participationInstructions:
      'Pick a reading group below to introduce yourself and share one book or idea that stayed with you recently.',
    imageUrl: MEDIA_ASSETS.reading,
    status: 'published',
    featured: true,
    sortOrder: 3,
  },
  {
    id: 'youth-development',
    slug: 'youth-development',
    name: 'Youth Development',
    shortDescription:
      'For students and young adults building practical communication, confidence, leadership, and career-readiness skills together.',
    introduction:
      'Growing up and stepping into higher education or early careers rarely comes with a clear guide. This community offers peer support and real conversations.',
    purpose:
      'To help young people practice expressing ideas, clarify career paths, strengthen everyday life skills, and support each other’s personal growth.',
    whoShouldJoin:
      'High school seniors, college students, recent graduates, and mentors willing to share honest early-career lessons.',
    activities: [
      'Communication & speaking practice',
      'Career path conversations',
      'Everyday life skills workshops',
      'Peer leadership & collaboration',
    ],
    announcements:
      'Small-group speaking practice circles and career Q&As are announced first inside these community groups.',
    participationInstructions:
      'Choose a focus group below and let the coordinator know what you hope to learn or contribute.',
    imageUrl: MEDIA_ASSETS.youth,
    status: 'published',
    featured: true,
    sortOrder: 4,
  },
];

// No fake invite links — openInviteUrl intentionally empty until admin supplies real WhatsApp links
export const STARTER_WHATSAPP_GROUPS: WhatsAppGroup[] = [
  {
    id: 'grp-teaching-volunteers',
    communityId: 'education-volunteering',
    name: 'Teaching Volunteers',
    description: 'Teaching support, educational assistance, and coordinating hands-on learning sessions for students.',
    intendedMembers: 'Volunteers, teachers, and college students ready to help learners.',
    topics: 'Lesson planning, foundational literacy, tutoring methods, student encouragement.',
    rules: 'Stay respectful, share practical resources only, avoid promotional spam.',
    language: 'English & Hindi',
    access: 'approval',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-career-guidance',
    communityId: 'education-volunteering',
    name: 'Career Guidance',
    description: 'Honest career discussions, higher-education choices, and mentoring between students and professionals.',
    intendedMembers: 'School/college students and working professionals willing to answer questions.',
    topics: 'Career paths, degree choices, portfolio building, early-career transitions.',
    rules: 'Ask clear questions, offer constructive advice, no unverified job spam.',
    language: 'English',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-education-discussions',
    communityId: 'education-volunteering',
    name: 'Education Discussions',
    description: 'Thoughtful conversations, questions, and viewpoints about learning, schooling, and real-world readiness.',
    intendedMembers: 'Students, educators, parents, and curious thinkers.',
    topics: 'Marks vs knowledge, rural education, AI in learning, exam stress.',
    rules: 'Listen with curiosity, disagree kindly, keep discussions education-focused.',
    language: 'English & Hindi',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-knowledge-sharing',
    communityId: 'education-volunteering',
    name: 'Knowledge Sharing',
    description: 'Exchange practical professional knowledge, lived experiences, demonstrations, and useful skills.',
    intendedMembers: 'Anyone eager to share a skill or learn from peers across fields.',
    topics: 'Coding basics, design, communication, entrepreneurship, learning methods.',
    rules: 'Keep posts concise and genuinely useful; cite sources where helpful.',
    language: 'English',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-digital-education',
    communityId: 'education-volunteering',
    name: 'Digital Education',
    description: 'Technology, digital literacy, safe internet habits, and practical online learning workflows.',
    intendedMembers: 'Educators, digital volunteers, and tech-friendly students.',
    topics: 'Digital literacy, accessible tools, online workshops, safe browsing.',
    rules: 'No piracy links, affiliate ads, or unrelated tech news dumps.',
    language: 'English',
    access: 'approval',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-education-events',
    communityId: 'education-volunteering',
    name: 'Education Events',
    description: 'Announcements, logistics, and coordination for upcoming SUNFLOWR educational sessions and activities.',
    intendedMembers: 'Participants and organisers attending SUNFLOWR sessions.',
    topics: 'Schedules, venue updates, speaker notes, volunteer coordination.',
    rules: 'Low-noise announcement group for event coordination.',
    language: 'English',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-chess-learners',
    communityId: 'chess-community',
    name: 'Chess Learners & Beginners',
    description: 'A patient starting space for learning board fundamentals, tactics, and simple opening principles.',
    intendedMembers: 'Beginners and students picking up chess.',
    topics: 'Piece tactics, common blunders, beginner puzzles, practice tips.',
    rules: 'No condescending feedback; celebrate learning progress.',
    language: 'English',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-chess-enthusiasts',
    communityId: 'chess-community',
    name: 'Chess Enthusiasts',
    description: 'For regular players analyzing classic games, strategies, and deeper positional ideas.',
    intendedMembers: 'Intermediate and experienced community players.',
    topics: 'Classic games, endgame studies, time management, strategy.',
    rules: 'Share positions thoughtfully and keep analysis constructive.',
    language: 'English',
    access: 'approval',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-chess-discussions',
    communityId: 'chess-community',
    name: 'Chess Discussions',
    description: 'Conversations about chess history, mental clarity, concentration, and learning from losses.',
    intendedMembers: 'All chess community members.',
    topics: 'Focus, tournament stories, psychology of decision-making.',
    rules: 'Respectful debate, no betting or spam links.',
    language: 'English',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-chess-meetups',
    communityId: 'chess-community',
    name: 'Chess Activities & Meetups',
    description: 'Local over-the-board meetups, casual study afternoons, and community gatherings.',
    intendedMembers: 'Members interested in meeting in person or joining organised sessions.',
    topics: 'Meetup timing, venue coordination, bringing boards and clocks.',
    rules: 'Confirm attendance politely and arrive on time.',
    language: 'English',
    access: 'approval',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-reading-circle',
    communityId: 'reading-knowledge',
    name: 'Reading Circle',
    description: 'Small shared-reading cycles with gentle pacing and weekly reflection prompts.',
    intendedMembers: 'Consistent readers and newcomers restarting a reading habit.',
    topics: 'Monthly book picks, chapter reflections, reading notes.',
    rules: 'Warn before major spoilers; welcome every reading pace.',
    language: 'English',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-books-discussions',
    communityId: 'reading-knowledge',
    name: 'Books & Discussions',
    description: 'Open conversations dissecting non-fiction, literature, essays, and big ideas.',
    intendedMembers: 'Readers who enjoy discussing takeaways and viewpoints.',
    topics: 'Author themes, disagreements, takeaways applied to daily life.',
    rules: 'No pirated PDF requests or forwarded messages.',
    language: 'English',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-knowledge-exchange',
    communityId: 'reading-knowledge',
    name: 'Knowledge Exchange',
    description: 'Short notes, essays, and curated insights across education, science, history, and society.',
    intendedMembers: 'Curious learners sharing verified articles and summaries.',
    topics: 'Long-form essays, explainer notes, mental models.',
    rules: 'Add a 2-line takeaway whenever sharing an article.',
    language: 'English',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-reading-recommendations',
    communityId: 'reading-knowledge',
    name: 'Reading Recommendations',
    description: 'Ask for your next great read or recommend books that genuinely changed your thinking.',
    intendedMembers: 'Everyone looking for curated book suggestions.',
    topics: 'Biographies, education, fiction, psychology, history.',
    rules: 'Briefly explain who the book suits best.',
    language: 'English',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-life-skills',
    communityId: 'youth-development',
    name: 'Life Skills',
    description: 'Practical habits for time management, financial awareness, decision-making, and emotional balance.',
    intendedMembers: 'Students and young adults navigating independence.',
    topics: 'Budgeting basics, planning, habits, everyday responsibility.',
    rules: 'Keep advice grounded and avoid get-rich-quick claims.',
    language: 'English',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-career-conversations',
    communityId: 'youth-development',
    name: 'Career Conversations',
    description: 'Low-pressure peer and mentor dialogue on choosing paths, skills, and meaningful work.',
    intendedMembers: 'College students, freshers, and generous mentors.',
    topics: 'Internships, curiosity-driven paths, interview reflections.',
    rules: 'No cold-DM harassment or spam recruiting.',
    language: 'English',
    access: 'open',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-communication-confidence',
    communityId: 'youth-development',
    name: 'Communication & Confidence',
    description: 'Encouraging practice group for speaking clearly, active listening, and writing concisely.',
    intendedMembers: 'Anyone building comfort expressing ideas aloud.',
    topics: 'Public speaking, presentations, storytelling, listening.',
    rules: 'Offer supportive, specific feedback only.',
    language: 'English & Hindi',
    access: 'approval',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
  {
    id: 'grp-leadership-growth',
    communityId: 'youth-development',
    name: 'Leadership & Personal Growth',
    description: 'Conversations on teamwork, taking initiative, accountability, and thoughtful leadership.',
    intendedMembers: 'Student coordinators, volunteers, and emerging leaders.',
    topics: 'Organising projects, resolving conflict, long-term reflection.',
    rules: 'Respect confidentiality when members share personal challenges.',
    language: 'English',
    access: 'approval',
    groupStatus: 'open',
    openInviteUrl: '',
    publishStatus: 'published',
  },
];

export const STARTER_PROGRAMS: Program[] = [
  {
    id: 'prog-beyond-marks',
    slug: 'beyond-marks-learning-for-real-life',
    kind: 'session',
    title: 'Beyond Marks: Learning for Real Life',
    category: 'Learning Methods',
    summary:
      'Exploring curiosity, practical thinking, self-directed learning, and habits that matter well beyond exam results.',
    description:
      'Many students graduate with strong grades yet feel unprepared for real-world decisions. This session breaks down practical ways to move from rote memorization to genuine understanding, asking better questions, and building lifelong learning habits.',
    speakerOrOrganiser: 'SUNFLOWR Contributors (Schedule announced via admin)',
    scheduleLabel: 'Administrator-scheduled session',
    format: 'Hybrid',
    venueOrDetails: 'Details shared with registered participants',
    audience: 'High school students, college learners, and parents',
    relatedCommunityId: 'education-volunteering',
    postSessionUpdates: 'Post-session reflections and takeaways will be published here after the session.',
    imageUrl: MEDIA_ASSETS.hero,
    status: 'published',
    featured: true,
  },
  {
    id: 'prog-career-conversations',
    slug: 'career-conversations-choosing-with-clarity',
    kind: 'session',
    title: 'Career Conversations',
    category: 'Career Awareness',
    summary:
      'Practical dialogue unpacking why choosing a career feels overwhelming and how students can explore options calmly.',
    description:
      'Instead of pushing a single formula, Career Conversations invites people from varied backgrounds to explain what their work actually looks like day to day, what skills mattered early on, and how interests evolve.',
    speakerOrOrganiser: 'Invited practitioners & SUNFLOWR mentors',
    scheduleLabel: 'Administrator-scheduled session',
    format: 'Online',
    venueOrDetails: 'Online meeting details provided upon enquiry confirmation',
    audience: 'College students, recent graduates, and curious learners',
    relatedCommunityId: 'youth-development',
    postSessionUpdates: '',
    imageUrl: MEDIA_ASSETS.youth,
    status: 'published',
    featured: true,
  },
  {
    id: 'prog-communication-confidence',
    slug: 'communication-and-confidence',
    kind: 'session',
    title: 'Communication and Confidence',
    category: 'Communication & Public Speaking',
    summary:
      'Practical speaking, active listening, and clarity exercises designed for everyday conversations and group settings.',
    description:
      'Confidence rarely arrives before practice. This interactive session focuses on structuring simple thoughts, overcoming hesitation in groups, listening actively, and giving clear, respectful feedback.',
    speakerOrOrganiser: 'SUNFLOWR Youth Development Circle',
    scheduleLabel: 'Administrator-scheduled session',
    format: 'Hybrid',
    venueOrDetails: 'Session instructions shared after enquiry',
    audience: 'Students, young professionals, and community volunteers',
    relatedCommunityId: 'youth-development',
    postSessionUpdates: '',
    imageUrl: MEDIA_ASSETS.about,
    status: 'published',
    featured: true,
  },
  {
    id: 'prog-digital-education',
    slug: 'understanding-digital-education',
    kind: 'session',
    title: 'Understanding Digital Education',
    category: 'Digital Literacy',
    summary:
      'How digital tools, online courses, and thoughtful habits can expand access to education without causing distraction.',
    description:
      'Digital tools can democratize learning or fragment attention. This session covers practical digital literacy, identifying credible learning resources, safe online habits, and how volunteers can bridge digital gaps.',
    speakerOrOrganiser: 'Digital Education Contributors',
    scheduleLabel: 'Administrator-scheduled session',
    format: 'Online',
    venueOrDetails: 'Online link shared with confirmed attendees',
    audience: 'Volunteers, teachers, and learners',
    relatedCommunityId: 'education-volunteering',
    postSessionUpdates: '',
    imageUrl: MEDIA_ASSETS.education,
    status: 'published',
    featured: true,
  },
  {
    id: 'disc-marks-vs-knowledge',
    slug: 'marks-versus-knowledge-discussion',
    kind: 'discussion',
    title: 'Marks vs. Knowledge: Are we preparing students for real life?',
    category: 'Open Discussion',
    summary:
      'An open round-table examining exam pressure, curiosity, practical competence, and how families measure progress.',
    description:
      'An open, moderated conversation where students, educators, and parents share candid viewpoints on grading systems, independent thinking, and realistic ways learners can cultivate depth alongside academic requirements.',
    speakerOrOrganiser: 'Education Discussions Group',
    scheduleLabel: 'Bi-weekly round-table format',
    format: 'Hybrid',
    venueOrDetails: 'Shared inside Education Discussions group',
    audience: 'Students, teachers, parents, and observers',
    relatedCommunityId: 'education-volunteering',
    postSessionUpdates: '',
    imageUrl: MEDIA_ASSETS.about,
    status: 'published',
    featured: false,
  },
  {
    id: 'disc-degree-career',
    slug: 'does-everyone-need-a-college-degree',
    kind: 'discussion',
    title: 'Does everyone need a college degree? Rethinking career paths',
    category: 'Panel Conversation',
    summary:
      'A balanced look at formal degrees, self-taught skills, vocational learning, and why students struggle to choose paths.',
    description:
      'Bringing multiple lived perspectives into one calm conversation — exploring when degrees add irreplaceable value, where practical experience shines, and how young people can make informed choices without panic.',
    speakerOrOrganiser: 'Youth Development Circle',
    scheduleLabel: 'Monthly open discussion',
    format: 'Online',
    venueOrDetails: 'Coordinates announced via enquiry & community',
    audience: 'High school seniors, undergrads, and career mentors',
    relatedCommunityId: 'youth-development',
    postSessionUpdates: '',
    imageUrl: MEDIA_ASSETS.youth,
    status: 'published',
    featured: false,
  },
  {
    id: 'disc-rural-digital-future',
    slug: 'rural-education-and-technology-future',
    kind: 'discussion',
    title: 'Education in rural areas, youth employment & technology',
    category: 'Student & Expert Dialogue',
    summary:
      'Discussing access gaps, language barriers, social media distraction, and community-led ways to support learning.',
    description:
      'How do geography, connectivity, and local mentorship shape opportunity? This dialogue invites volunteers and educators to share grounded observations rather than abstract slogans.',
    speakerOrOrganiser: 'Education & Volunteering Network',
    scheduleLabel: 'Scheduled open forum',
    format: 'Online',
    venueOrDetails: 'Details shared on request',
    audience: 'Educators, volunteers, and policy-curious youth',
    relatedCommunityId: 'education-volunteering',
    postSessionUpdates: '',
    imageUrl: MEDIA_ASSETS.education,
    status: 'published',
    featured: false,
  },
  {
    id: 'know-coding-basics',
    slug: 'peer-knowledge-practical-coding-demo',
    kind: 'knowledge',
    title: 'Practical Coding & Digital Problem Solving',
    category: 'Skill Demonstration',
    summary:
      'Software developers and tech students walking beginners through foundational concepts and approachable first projects.',
    description:
      'A contributor-led format where experienced practitioners explain their field in plain language, demonstrate a real skill live, and answer newcomer questions honestly.',
    speakerOrOrganiser: 'Volunteer Contributor Proposal Slot',
    scheduleLabel: 'Open for contributor proposals',
    format: 'Online',
    venueOrDetails: 'Submit a proposal via the Contribute Knowledge form',
    audience: 'Beginners and curious students',
    relatedCommunityId: 'education-volunteering',
    postSessionUpdates: '',
    imageUrl: '',
    status: 'published',
    featured: false,
  },
  {
    id: 'know-entrepreneurship-creativity',
    slug: 'experience-sharing-entrepreneurship-creative-skills',
    kind: 'knowledge',
    title: 'Guest Talks: Entrepreneurship, Teaching & Creative Skills',
    category: 'Experience Sharing',
    summary:
      'Entrepreneurs, educators, artists, and volunteers sharing honest lessons from what they built, taught, or learned.',
    description:
      'Have a useful skill, craft, or hard-won career lesson? SUNFLOWR welcomes guest talks, short presentations, peer-learning circles, and practical demonstrations across disciplines.',
    speakerOrOrganiser: 'Invited Community Contributors',
    scheduleLabel: 'Rolling contributor invitations',
    format: 'Hybrid',
    venueOrDetails: 'Proposed via enquiry form',
    audience: 'Open to all learners',
    relatedCommunityId: 'reading-knowledge',
    postSessionUpdates: '',
    imageUrl: '',
    status: 'published',
    featured: false,
  },
  {
    id: 'vol-teaching-mentoring',
    slug: 'teaching-support-and-mentoring',
    kind: 'volunteering',
    title: 'Teaching Support & Mentoring',
    category: 'Direct Education Impact',
    summary: 'Help students strengthen core concepts, build study confidence, and navigate academic or personal questions.',
    description: 'Consistent, patient support makes a measurable difference for learners who lack quiet study environments or accessible mentors.',
    speakerOrOrganiser: 'Education & Volunteering Community',
    scheduleLabel: 'Flexible · Ongoing',
    format: 'Ongoing',
    venueOrDetails: 'Coordinated through Teaching Volunteers group',
    audience: 'Volunteers willing to contribute regular hours',
    relatedCommunityId: 'education-volunteering',
    postSessionUpdates: '',
    imageUrl: '',
    status: 'published',
    featured: false,
  },
  {
    id: 'vol-content-reading-event',
    slug: 'content-reading-digital-event-support',
    kind: 'volunteering',
    title: 'Digital Learning, Content, Reading & Event Support',
    category: 'Skill-Based Volunteering',
    summary: 'Volunteering extends beyond teaching — contribute writing, visual materials, reading support, digital literacy, or session logistics.',
    description: 'Whether you prefer preparing clear notes, encouraging reading habits, guiding digital beginners, or helping organise community sessions, every practical contribution helps.',
    speakerOrOrganiser: 'Education & Volunteering Community',
    scheduleLabel: 'Project-based · Ongoing',
    format: 'Ongoing',
    venueOrDetails: 'Coordinated via enquiry & community groups',
    audience: 'Writers, designers, organizers, and facilitators',
    relatedCommunityId: 'education-volunteering',
    postSessionUpdates: '',
    imageUrl: '',
    status: 'published',
    featured: false,
  },
  {
    id: 'learn-reading-circles',
    slug: 'interactive-reading-and-learning-circles',
    kind: 'learning',
    title: 'Reading Circles, Quizzes & Group Challenges',
    category: 'Experiential Learning',
    summary: 'Interactive teamwork exercises, problem-solving prompts, communication games, and student-led educational quizzes.',
    description: 'Learning sticks best when participants think together rather than listen passively. SUNFLOWR designs low-pressure, practical challenges that build teamwork, clarity, and creative thinking.',
    speakerOrOrganiser: 'Reading & Youth Communities',
    scheduleLabel: 'Integrated into community meetups',
    format: 'Hybrid',
    venueOrDetails: 'Announced under Events & Activities',
    audience: 'Students and young adults',
    relatedCommunityId: 'reading-knowledge',
    postSessionUpdates: '',
    imageUrl: '',
    status: 'published',
    featured: false,
  },
];

export const STARTER_EVENTS: SunflowrEvent[] = [
  {
    id: 'evt-sunflowr-orientation',
    slug: 'welcome-to-sunflowr-community-gathering',
    title: 'SUNFLOWR Community Introduction & Open Conversation',
    category: 'Community Learning Day',
    shortDescription:
      'An open introductory gathering explaining how education sessions, volunteering, and WhatsApp communities connect.',
    fullDescription:
      'Join us for an informal, welcoming introduction to SUNFLOWR. We will outline the first communities, hear what learners and volunteers hope to explore, and open the floor for honest ideas on meaningful educational activities.',
    purpose: 'To bring founding learners, educators, and volunteers into one shared conversation before kicking off regular sessions.',
    schedule: '1. Welcome & introduction to SUNFLOWR\n2. Overview of Education, Chess, Reading & Youth communities\n3. Open Q&A and contributor sign-ups',
    dateLabel: 'Date announced by admin',
    timeLabel: 'To be confirmed',
    format: 'Online',
    venue: 'Online session link sent after enquiry approval',
    speaker: 'SUNFLOWR Coordinating Team',
    participationInfo: 'Open to all curious students, educators, and volunteers. Submit an enquiry below to receive final timing.',
    eventStatus: 'upcoming',
    publishStatus: 'published',
    featured: true,
    relatedCommunityId: 'education-volunteering',
    postUpdates: '',
    imageUrl: MEDIA_ASSETS.hero,
  },
  {
    id: 'evt-career-open-table',
    slug: 'career-guidance-student-conversation',
    title: 'Career Conversations: Asking Better Questions',
    category: 'Career Guidance Session',
    shortDescription:
      'A candid small-group session designed to help college and senior school students think clearly about next steps.',
    fullDescription:
      'Instead of generic motivational advice, participants will explore practical frameworks for evaluating interests, talking to people in real jobs, and separating family expectations from genuine curiosity.',
    purpose: 'Give students a calm, structured space to ask questions they rarely get answered in classrooms.',
    schedule: '1. Framing the career decision\n2. Live stories from varied paths\n3. Small-group Q&A',
    dateLabel: 'Date announced by admin',
    timeLabel: 'To be confirmed',
    format: 'Hybrid',
    venue: 'Venue & online link shared upon confirmation',
    speaker: 'Invited Mentors & Career Guidance Group',
    participationInfo: 'Free to participate. Register interest using the enquiry form on this page.',
    eventStatus: 'upcoming',
    publishStatus: 'published',
    featured: true,
    relatedCommunityId: 'youth-development',
    postUpdates: '',
    imageUrl: MEDIA_ASSETS.youth,
  },
  {
    id: 'evt-chess-reading-meetup',
    slug: 'community-reading-and-chess-afternoon',
    title: 'Weekend Reading Circle & Chess Meetup',
    category: 'Community Meetup',
    shortDescription:
      'An unhurried afternoon combining a 45-minute book conversation with friendly over-the-board chess analysis.',
    fullDescription:
      'Bring a book you enjoyed recently or simply show up to listen and think over a wooden board. Designed for focus, quiet camaraderie, and meeting thoughtful people outside screens.',
    purpose: 'Build offline community connection around two calm, mind-sharpening habits: reading and chess.',
    schedule: '1. Informal introductions\n2. Reading Circle sharing round\n3. Friendly chess boards & analysis',
    dateLabel: 'Date announced by admin',
    timeLabel: 'To be confirmed',
    format: 'Offline',
    venue: 'Local library / courtyard venue confirmed with attendees',
    speaker: 'Reading & Chess Community Hosts',
    participationInfo: 'Beginners warmly welcome. Please submit an enquiry so hosts can confirm seating and boards.',
    eventStatus: 'upcoming',
    publishStatus: 'published',
    featured: true,
    relatedCommunityId: 'chess-community',
    postUpdates: '',
    imageUrl: MEDIA_ASSETS.chess,
  },
];

export const VOLUNTEERING_TABLE_ROWS = [
  { activity: 'Teaching support', contribution: 'Help students learn foundational concepts with patience' },
  { activity: 'Mentoring', contribution: 'Guide students through academic and personal choices' },
  { activity: 'Career guidance', contribution: 'Share practical, honest career knowledge' },
  { activity: 'Digital education', contribution: 'Support digital literacy and safe online learning' },
  { activity: 'Content creation', contribution: 'Prepare clear, accessible educational materials' },
  { activity: 'Reading support', contribution: 'Encourage consistent literacy and reading habits' },
  { activity: 'Community learning', contribution: 'Support local learning circles and discussions' },
  { activity: 'Event support', contribution: 'Help plan and coordinate education programmes' },
];

export const STARTER_MEDIA_ASSETS: MediaAsset[] = [
  {
    id: 'media-hero-community',
    title: 'Community Learning Table (Hero)',
    url: MEDIA_ASSETS.hero,
    altText: 'Students and educators discussing around a sunlit library table',
    category: 'hero',
  },
  {
    id: 'media-about-circle',
    title: 'Courtyard Discussion Circle',
    url: MEDIA_ASSETS.about,
    altText: 'Young volunteers and educators conversing in a university courtyard',
    category: 'about',
  },
  {
    id: 'media-comm-education',
    title: 'Volunteer Mentoring Session',
    url: MEDIA_ASSETS.education,
    altText: 'Young volunteer mentoring school students over open books and tablet',
    category: 'community',
  },
  {
    id: 'media-comm-chess',
    title: 'Library Chess Study Group',
    url: MEDIA_ASSETS.chess,
    altText: 'Students analyzing a wooden chess board in a bright reading room',
    category: 'community',
  },
  {
    id: 'media-comm-reading',
    title: 'Reading & Knowledge Circle',
    url: MEDIA_ASSETS.reading,
    altText: 'Small group of readers discussing books around a wooden table',
    category: 'community',
  },
  {
    id: 'media-comm-youth',
    title: 'Youth Communication Workshop',
    url: MEDIA_ASSETS.youth,
    altText: 'Young mentor leading a communication workshop with college students',
    category: 'community',
  },
];

export const STARTER_ARTICLES: import('../types/sunflowr').Article[] = [
  {
    id: 'art-ngos-volunteer-readiness',
    slug: 'building-meaningful-ngo-volunteer-collaborations',
    title: 'How NGOs and Volunteers Can Build Meaningful, Low-Friction Partnerships',
    summary:
      'A practical guide to scoping clear micro-projects, onboarding first-time volunteers warmly, and turning short workshops into lasting community trust.',
    content: `Strong social-impact work rarely starts with complicated paperwork. It starts with a clear need, a welcoming point of contact, and expectations that respect both the community and the volunteer.

Whether you lead a grassroots NGO, coordinate after-school learning circles, or are stepping up to volunteer for the first time, keeping the first step simple helps more people participate consistently.

1. Define small, concrete roles
Instead of asking people to "volunteer whenever possible," share specific needs — a 45-minute career conversation, two hours helping with reading fluency, or editing simple digital study notes. Clear boundaries make it easier for students and working professionals to say yes and follow through.

2. Share context before day one
A short briefing about the learners' age group, language comfort, and local realities helps volunteers show up prepared and respectful. Listening carefully during the first session builds more trust than bringing a rigid script.

3. Document what worked
After each gathering or drive, capture two or three honest takeaways and share them as a short reflection or article. When NGOs and volunteers publish what they actually learned, the next team starts stronger.

At SUNFLOWR, you can collaborate directly without mandatory accounts — reach out via the Partnership or Volunteer forms, or send an article sharing your field experience.`,
    category: 'NGOs & Impact',
    authorName: 'SUNFLOWR Editorial Team',
    authorRole: 'Editorial Guide',
    authorOrganization: 'SUNFLOWR',
    imageUrl: MEDIA_ASSETS.education,
    readMinutes: 3,
    featured: true,
    status: 'published',
  },
  {
    id: 'art-corporate-csr-campus-impact',
    slug: 'purposeful-corporate-csr-and-institution-partnerships',
    title: 'Connecting Corporate CSR Teams and Educational Institutions Through Shared Learning',
    summary:
      'Practical formats for employee volunteering, career mentoring circles, and campus collaborations that focus on real student growth rather than one-day photo ops.',
    content: `When corporate teams and educational institutions collaborate with genuine curiosity, students gain honest exposure to the working world while professionals reconnect with why their skills matter.

The most memorable initiatives are rarely massive auditorium lectures. They are small, structured spaces where learners feel safe asking practical questions.

High-trust formats that work well:
- Career Conversation Tables: Small groups of 8–12 students talking directly with practitioners about real day-to-day work, early mistakes, and transferable skills.
- Skill-Based Volunteering: Professionals reviewing study notes, leading digital literacy demos, or mentoring college coordinators on project planning.
- Shared Writing & Case Reflections: Publishing short field articles documenting what students asked, what changed, and where institutions need continued support.

If you represent a corporate CSR team, school, college department, or student club, SUNFLOWR makes starting a conversation effortless — submit a short partnership note or share a reflection in our Writers & Articles space.`,
    category: 'Corporate & CSR',
    authorName: 'SUNFLOWR Editorial Team',
    authorRole: 'Editorial Guide',
    authorOrganization: 'SUNFLOWR',
    imageUrl: MEDIA_ASSETS.about,
    readMinutes: 3,
    featured: true,
    status: 'published',
  },
  {
    id: 'art-write-for-sunflowr',
    slug: 'how-to-share-your-first-article-on-sunflowr',
    title: 'Share Your Voice: What You Can Write About on SUNFLOWR',
    summary:
      'No account or formal credentials required — invite your NGO, volunteer circle, CSR team, or student club to publish practical stories and reflections.',
    content: `Every community holds practical lessons that deserve to be written down. A volunteer who figured out how to keep a weekend reading circle lively, a teacher adapting digital tools for a bilingual classroom, or an NGO sharing an honest retrospective — these perspectives help everyone learn faster.

Who can send an article?
- NGOs & Grassroots Organisations sharing program insights, community needs, or lessons learned.
- Volunteers writing about what moved, surprised, or challenged them in the field.
- Corporate & CSR Teams reflecting on employee volunteering, mentoring, and purposeful partnerships.
- Educational Institutions, Faculty & Students sharing classroom experiments, club initiatives, and career questions.

How publishing works:
1. Click "Send Your Article" anywhere in the Articles section — no login needed.
2. Add your title, category, author name, a private contact email or phone number (never shown publicly), and your draft.
3. Our editorial team reviews every submission for clarity, respect, and authenticity before publishing it live.

Keep your tone human, grounded, and honest. Practical clarity beats jargon every time.`,
    category: 'Educational Institutions',
    authorName: 'SUNFLOWR Editorial Team',
    authorRole: 'Editorial Guide',
    authorOrganization: 'SUNFLOWR',
    imageUrl: MEDIA_ASSETS.reading,
    readMinutes: 2,
    featured: true,
    status: 'published',
  },
];

export const STARTER_CIRCLE_PROPOSALS: import('../types/sunflowr').CircleProposal[] = [
  {
    id: 'circle-first-career-map',
    title: 'Choosing a Career Without Panic',
    category: 'Career Clarity',
    description:
      'A calm 45-minute roundtable comparing real day-to-day work across fields, asking better questions to mentors, and separating curiosity from pressure.',
    format: 'Online',
    durationLabel: '45 min',
    proposedBy: 'SUNFLOWR Youth Circle',
    communityId: 'youth-development',
    targetHands: 10,
    handCount: 1,
    status: 'open',
    featured: true,
  },
  {
    id: 'circle-silent-reading-hour',
    title: 'Sunday Reading & 15-Minute Reflection',
    category: 'Reading Circle',
    description:
      '30 minutes of quiet shared reading followed by a relaxed 15-minute round where anyone can share one sentence or idea that stayed with them.',
    format: 'Online',
    durationLabel: '45 min',
    proposedBy: 'Reading & Knowledge Host',
    communityId: 'reading-knowledge',
    targetHands: 8,
    handCount: 1,
    status: 'open',
    featured: true,
  },
  {
    id: 'circle-chess-endgames',
    title: 'Beginner Chess: First 10 Endgame Patterns',
    category: 'Chess Study',
    description:
      'A friendly 30-minute walkthrough covering king-and-pawn basics, common traps, and how to turn a small advantage into a calm win.',
    format: 'Hybrid',
    durationLabel: '30 min',
    proposedBy: 'Chess Community Host',
    communityId: 'chess-community',
    targetHands: 8,
    handCount: 1,
    status: 'open',
    featured: false,
  },
];

