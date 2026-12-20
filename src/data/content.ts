import type {
  BrandGroup,
  BuiltItem,
  ProductPage,
  ExperienceEntry,
  Interest,
  LoopStage,
  Photo,
  PlaceGroup,
  Profile,
  TechPath,
} from '../types';

/**
 * All site copy lives in this file.
 * Edit here to change wording; components only handle layout.
 *
 * The site is a presence, not a CV: it shows what Michael cares about.
 * Keep team sizes, technology stacks and employer-specific detail out of it.
 */

/** My first job in software started in October 2008, at Virtuacon. */
const CAREER_START = new Date(2008, 9, 1);

/** Whole years from `start` to `now`. The page is built ahead of time, so the count moves on with each build. */
export const yearsSince = (start: Date, now = new Date()) => {
  const years = now.getFullYear() - start.getFullYear();
  const anniversary = new Date(now.getFullYear(), start.getMonth(), start.getDate());
  return now < anniversary ? years - 1 : years;
};

export const profile: Profile = {
  name: 'Michael Day',
  role: 'Engineering leader',
  email: 'michael@thisnamespace.com',
  linkedin: 'https://www.linkedin.com/in/michael-day-0b194246',
  github: 'https://github.com/thisnamespace',
  siteUrl: 'https://thisnamespace.com',
  headline: `Engineering leader. ${yearsSince(CAREER_START)} years building software.`,
  lead: 'I lead software teams, and I care most about how they adopt AI: coding agents, skills and the orchestration between them, and whether any of it paid off. I started on the backend, spent most of my career on the front end, and now care as much about what runs on the server as what people see.',
};

export const loopIntro = {
  title: 'How I like AI to fit into building software',
  closing: 'What the measurements show shapes the next round.',
  runLabel: 'Run the loop',
  rerunLabel: 'Run it again',
  stopLabel: 'Stop',
};

export const loopStages: LoopStage[] = [
  {
    id: 'design',
    name: 'Design',
    change: 'Designers working in code, building the first layer themselves.',
    detail: 'The first version of an idea should be something you can click.',
  },
  {
    id: 'build',
    name: 'Build',
    change: 'AI coding tools, with agents and skills written for the work at hand.',
    detail: 'Let the tools do the typing. The judgement stays with people.',
  },
  {
    id: 'review',
    name: 'Review',
    change: 'Shared practices, so quality holds as usage grows.',
    detail: 'The same standard applies, whoever or whatever wrote it.',
  },
  {
    id: 'measure',
    name: 'Measure',
    change: 'Cost against what was delivered, and what reached customers.',
    detail: 'If it hasn’t reached a customer, it hasn’t paid off yet.',
  },
];

export const pageSpeed = {
  title: 'This page, measured on your device',
  note: 'These numbers come from your browser, for this visit. I care about performance, so the site should show its own.',
  labels: {
    load: 'Files loaded',
    paint: 'Main content painted',
    shift: 'Layout shift',
    weight: 'Downloaded',
  },
  unavailable: 'Not reported by this browser',
  cached: 'From cache',
};

export const shortcuts = {
  title: 'Keyboard shortcuts',
  toggleLabel: 'Use single-key shortcuts',
  keys: [
    { id: 'interests', key: '1', action: 'Go to what I care about', hash: '#interests' },
    { id: 'journey', key: '2', action: 'Go to the route here', hash: '#journey' },
    { id: 'experience', key: '3', action: 'Go to experience', hash: '#experience' },
    { id: 'contact', key: '4', action: 'Go to contact', hash: '#contact' },
    { id: 'theme', key: 'T', action: 'Switch between light, dark and system theme' },
    { id: 'help', key: '?', action: 'Open this list' },
  ],
};

export const clients = {
  title: 'Brands I’ve worked with',
  body: 'I started as a developer in 2008 and spent my early career building for consumer brands people use every day. Since then I’ve led teams at 1E and now TeamViewer.',
  groups: [
    { id: 'employers', label: 'Where I’ve worked', names: ['TeamViewer', '1E', 'AKQA'] },
    {
      id: 'brands',
      label: 'Brands I’ve built for',
      names: [
        'Gatwick Airport',
        'Tesco',
        'Waitrose',
        'Virgin Holidays',
        'NHS',
        'Mitsubishi Motors',
        'Peroni',
      ],
    },
  ] satisfies BrandGroup[],
};

export const interests = {
  title: 'What I care about',
  items: [
    {
      id: 'ai',
      title: 'AI, used on purpose',
      body: 'I’m fascinated by how AI changes the way software gets built: coding tools, agents, skills and the orchestration between them. Smart use matters more to me than more use. An agent should act only with the access it was given, and I want to know whether it paid off.',
    },
    {
      id: 'teams',
      title: 'Teams that enjoy the work',
      body: 'Good teams come from mentoring, clear expectations and room to grow, wherever they sit. I’ve led teams spread across countries and time zones, and I’d take a good team with average tools over the reverse.',
    },
    {
      id: 'platforms',
      title: 'Simple, cohesive platforms',
      body: 'I’ve seen software go from on-premise installs to SaaS shipped continuously. I have a soft spot for one well-built platform over a sprawl of small services, with the logic on the server and a light client in front of it.',
    },
    {
      id: 'experience',
      title: 'Great user experiences',
      body: 'To the person using it, the interface is the product. I care about the details people only notice when they’re wrong: focus order, contrast, spacing.',
    },
    {
      id: 'performance',
      title: 'Performance',
      body: 'People feel a fast product before they notice anything else about it. I treat speed as a requirement from the start.',
    },
    {
      id: 'design-in-code',
      title: 'Design and engineering in one medium',
      body: 'I like it when designers work in code and hand over something that already runs. The handover stops being a translation step, and the details survive.',
    },
  ] satisfies Interest[],
};

export const journey = {
  title: 'The route here',
  body: 'I started on the backend, then worked on web and mobile front ends for most of my career. The tools changed along the way, and so did the kind of product.',
  paths: [
    {
      id: 'technology',
      label: 'The technology',
      steps: [
        {
          id: 'dotnet',
          name: 'C#',
          note: 'Where I started: full-stack .NET web applications, database to page.',
        },
        { id: 'j2me', name: 'J2ME', note: 'Apps for feature phones, back in the day.' },
        {
          id: 'phonegap',
          name: 'PhoneGap',
          note: 'Hybrid apps: one web codebase on several platforms.',
        },
        { id: 'angular', name: 'Angular', note: 'Some early Angular for web applications.' },
        { id: 'react', name: 'React', note: 'Swiftly onto React, and I’ve stayed.' },
        {
          id: 'graphql',
          name: 'GraphQL',
          note: 'Back to the server: logic moves out of the browser, with Postgres and Redis behind it.',
        },
      ],
    },
    {
      id: 'products',
      label: 'The products',
      steps: [
        {
          id: 'brands',
          name: 'Brand sites and apps',
          note: 'Web and mobile work for consumer brands.',
        },
        {
          id: 'on-premise',
          name: 'On-premise platforms',
          note: 'Enterprise software installed and run by the customer.',
        },
        {
          id: 'saas',
          name: 'SaaS with CI/CD',
          note: 'Fully hosted platforms, shipped continuously.',
        },
        {
          id: 'one-platform',
          name: 'One cohesive platform',
          note: 'Many small services brought together into one.',
        },
      ],
    },
  ] satisfies TechPath[],
};

export const built = {
  title: 'Things I’ve built',
  items: [
    {
      id: 'factory',
      name: 'Factory',
      page: '/factory',
      body: 'A set of written rules that lets coding agents take work from a GitHub issue to a pull request, and leaves the merge to me. A manager agent sizes each piece of work and hands the building and the checking to separate agents, and a script checks every change before it’s pushed. As of 20 December 2026, it had opened 13 pull requests across four repositories, and I had merged all 13.',
      links: [
        {
          label: 'Factory on GitHub',
          href: 'https://github.com/thisnamespace/factory',
        },
      ],
    },
    {
      id: 'retro-ledger',
      name: 'Retro Ledger',
      page: '/retro-ledger',
      body: 'A retro skill for coding agents that keeps score. It looks through past sessions and git history, suggests up to three changes to the agent’s instructions, then checks two weeks later whether each one helped. Rules that changed nothing get deleted. It runs on your machine and shares nothing with the agent until you say yes.',
      links: [
        {
          label: 'Retro Ledger on GitHub',
          href: 'https://github.com/thisnamespace/retro-ledger',
        },
        {
          label: 'Retro Ledger for VS Code',
          href: 'https://marketplace.visualstudio.com/items?itemName=thisnamespace.retro-ledger',
        },
        {
          label: 'Retro Ledger on Open VSX',
          href: 'https://open-vsx.org/extension/thisnamespace/retro-ledger',
        },
      ],
    },
    {
      id: 'inglenook',
      name: 'Inglenook',
      page: '/inglenook',
      body: 'A family assistant for iPhone, iPad and Mac that brings together calendars, reminders and the AI you choose. Every source starts switched off, one network guard decides what may leave the device, and the AI only proposes changes for you to approve. On a Mac it is also an MCP server for Claude Desktop. Open source under the MIT licence.',
      links: [{ label: 'Inglenook on GitHub', href: 'https://github.com/thisnamespace/inglenook' }],
    },
    {
      id: 'humanise',
      name: 'Humanise',
      page: '/humanise',
      body: 'A skill that gets AI agents to write plainly and specifically, the way a person would. I use it on this site’s own copy and on its commit messages.',
      links: [
        {
          label: 'Humanise on GitHub',
          href: 'https://github.com/thisnamespace/Humanise',
        },
      ],
    },
    {
      id: 'scrollobserver',
      name: 'ScrollObserver',
      page: '/scrollobserver',
      body: 'A small React component and hook that load the next page of a list, or run a function when part of the page scrolls into view. I first published it in 2019 and brought it up to date in November 2026: it’s tested against React 16 to 19 on every push and ships its own TypeScript types. Open source under the MIT licence.',
      links: [
        {
          label: 'ScrollObserver on npm',
          href: 'https://www.npmjs.com/package/@thisnamespace/scrollobserver',
        },
        {
          label: 'ScrollObserver on GitHub',
          href: 'https://github.com/thisnamespace/ScrollObserver',
        },
      ],
    },
  ] satisfies BuiltItem[],
};

const RETRO_LEDGER = {
  skill: 'https://github.com/thisnamespace/retro-ledger',
  extension: 'https://github.com/thisnamespace/retro-ledger-vscode',
  marketplace: 'https://marketplace.visualstudio.com/items?itemName=thisnamespace.retro-ledger',
  openVsx: 'https://open-vsx.org/extension/thisnamespace/retro-ledger',
};

/** The page at /retro-ledger. The extension's store listings link here as its homepage. */
export const retroLedgerPage: ProductPage = {
  path: '/retro-ledger',
  title: 'Retro Ledger',
  metaTitle: 'Retro Ledger: a retro skill for coding agents that keeps score | Michael Day',
  description:
    'Retro Ledger reviews your coding agent’s sessions and git history, suggests changes to its instructions, and checks later whether each one helped. It runs on your machine and shares nothing until you say yes.',
  lead: 'A retro skill for coding agents that keeps score. It looks through your recent sessions and git history, suggests up to three changes to the agent’s instructions, and checks two weeks later whether each one helped. Rules that made no difference get deleted.',
  sections: [
    {
      id: 'rl-why',
      title: 'Why I built it',
      body: 'Instruction files for coding agents grow with every retro, and nothing checks whether the last rule did anything. I wanted each new rule to come with a count that could show it was wrong.',
    },
    {
      id: 'rl-how',
      title: 'How it works',
      ordered: true,
      items: [
        {
          id: 'read',
          text: 'It reads your git history, plus the session history of Claude Code and GitHub Copilot Chat if it finds them on your machine. If you have deja installed and switch it on, it can read many more tools.',
        },
        {
          id: 'propose',
          text: 'Each proposal comes with its evidence and a signal it can count, such as how many commits fix a typo.',
        },
        {
          id: 'record',
          text: 'You approve or turn down each one. Both go into a ledger in your repository, so the next retro knows what you decided and why.',
        },
        {
          id: 'score',
          text: 'When a change is due, it compares the count before and after, and recommends keeping the rule or deleting it.',
        },
      ],
    },
    {
      id: 'rl-verdicts',
      title: 'How a change is scored',
      body: 'Each change is scored against the signal recorded with it. There are five verdicts.',
      items: [
        {
          id: 'helped',
          text: 'Helped: the signal fell to half its earlier rate or less. It recommends keeping the rule.',
        },
        {
          id: 'no-effect',
          text: 'No effect: the signal is at 90% of its earlier rate or more. It recommends deleting the rule.',
        },
        { id: 'inconclusive', text: 'Inconclusive: somewhere in between.' },
        {
          id: 'too-early',
          text: 'Too early: fewer than 10 commits or 5 sessions since the change.',
        },
        {
          id: 'untestable',
          text: 'Untestable: the problem never appeared in the 30 days before the change, so there is nothing to compare.',
        },
      ],
    },
    {
      id: 'rl-results',
      title: 'What it found in my own repositories',
      body: 'The first two changes it recorded came due on 17 December 2026 and were scored on 20 December. Both helped, and I kept both. Neither comparison has a control group, so other changes in the same weeks may account for some of the drop.',
      items: [
        {
          id: 'result-site',
          text: 'This site: a rule that facts about my career come only from what I have written. Commits correcting the site’s copy fell from 6 of 43 in the 30 days before the rule to 0 of 22 after it.',
          links: [
            {
              label: 'This site’s ledger',
              href: 'https://github.com/thisnamespace/thisnamespace.com/blob/main/.retro/ledger.json',
            },
          ],
        },
        {
          id: 'result-extension',
          text: 'The VS Code extension: a rule to run both of its test suites before each commit. Commits fixing a test straight after fell from 2 of 27 to 0 of 16. The counts are small, so it rated its confidence low.',
          links: [
            {
              label: 'The extension’s ledger',
              href: `${RETRO_LEDGER.extension}/blob/main/.retro/ledger.json`,
            },
          ],
        },
      ],
    },
    {
      id: 'rl-privacy',
      title: 'What stays on your machine',
      items: [
        {
          id: 'network',
          text: 'The scripts make no network connections. They run git log, and deja only if you switch it on.',
        },
        {
          id: 'counts',
          text: 'Your agent sees counts, not what you typed. It asks once whether to share more, and says roughly how many tokens each option costs.',
        },
        {
          id: 'choices',
          text: 'Your choices are kept on your machine, outside the repository, so a repository you clone can’t make them for you.',
        },
        {
          id: 'audit',
          text: 'Every run goes into an audit log on your machine, so you can check what was shared.',
        },
      ],
    },
    {
      id: 'rl-fix',
      title: 'What the first version got wrong',
      body: 'The first version kept your answers to “share this?” in a file inside the repository. A repository could commit its own copy with every option switched on, and the skill would then share session text on every machine that cloned it, without asking. Version 0.2.0, a day later, keeps your choices outside the repository and ignores a committed copy, and a test commits one with everything on to check that you’re still asked.',
      links: [
        { label: 'Read the changelog', href: `${RETRO_LEDGER.skill}/blob/main/CHANGELOG.md` },
      ],
    },
    {
      id: 'rl-install',
      title: 'Install',
      ordered: true,
      items: [
        {
          id: 'skill',
          text: 'Install the skill in your coding agent. It also installs as a plugin in Claude Code and in the Claude desktop app, where it runs in Cowork and Claude Code but not in Chat. Its README has the steps.',
          links: [{ label: 'Install the skill', href: `${RETRO_LEDGER.skill}#install` }],
        },
        {
          id: 'extension',
          text: 'If you use VS Code, Cursor or another editor built on VS Code, add the extension. It shows the ledger in a side panel: what’s due for review, each rule’s last verdict, and the audit log. It only reads what the skill writes, so it needs the skill first.',
          links: [
            { label: 'Retro Ledger for VS Code', href: RETRO_LEDGER.marketplace },
            { label: 'Retro Ledger on Open VSX', href: RETRO_LEDGER.openVsx },
          ],
        },
        {
          id: 'run',
          text: 'Ask your agent for a retro.',
        },
      ],
    },
    {
      id: 'rl-source',
      title: 'Source',
      body: 'Both are open source under the MIT licence. Agents wrote the code on branches, and I reviewed and merged each pull request, which the history of both repositories shows.',
      links: [
        { label: 'The skill on GitHub', href: RETRO_LEDGER.skill },
        { label: 'The extension on GitHub', href: RETRO_LEDGER.extension },
      ],
    },
  ],
};

const HUMANISE = 'https://github.com/thisnamespace/humanise';

/** The page at /humanise. */
export const humanisePage: ProductPage = {
  path: '/humanise',
  title: 'Humanise',
  metaTitle: 'Humanise: a skill that gets coding agents to write plainly | Michael Day',
  description:
    'Humanise is a skill for coding agents. It names 11 habits that give agent-written prose away and says what to write in place of each. It is one Markdown file with no scripts.',
  lead: 'A skill that gets coding agents to write plainly. It names 11 habits that give agent-written prose away, such as claims with nothing behind them, and says what to write in place of each.',
  sections: [
    {
      id: 'hu-why',
      title: 'Why I built it',
      body: 'Agents write most of the commit messages, pull request descriptions and READMEs in my repositories. I wanted that writing held to the standard I’d hold a person to: say what changed, name the command you ran and what it showed, and leave out words that only add polish.',
    },
    {
      id: 'hu-how',
      title: 'How it works',
      items: [
        {
          id: 'file',
          text: 'It is one Markdown file, which the agent loads before it drafts anything a person will read.',
        },
        {
          id: 'covers',
          text: 'It covers site copy, commit messages, pull request descriptions, READMEs, docs and code comments longer than a line. Button labels, code, tests and config are left alone.',
        },
        {
          id: 'catch',
          text: 'It lists 11 families of habits to catch, each with what to do about it. “Fully tested” becomes the command and its result. “It isn’t X, it’s Y” becomes Y.',
        },
        {
          id: 'add',
          text: 'It then says what to add, because text with no voice is as easy to spot: take a position, and hedge only when you are unsure.',
        },
      ],
    },
    {
      id: 'hu-team',
      title: 'What it does in a team',
      body: 'Not every agent loads skills, so the repository also carries a short version of the rules in an AGENTS.md file, for agents that read that and nothing else. Seven of my public repositories carry the same rules in their AGENTS.md. The standard then applies to every commit message and pull request description, whoever or whatever wrote it.',
      links: [{ label: 'The short version, AGENTS.md', href: `${HUMANISE}/blob/main/AGENTS.md` }],
    },
    {
      id: 'hu-privacy',
      title: 'What it reads, writes and sends',
      items: [
        {
          id: 'reads',
          text: 'It reads nothing. The agent reads the skill; the skill reads no files.',
        },
        {
          id: 'writes',
          text: 'It writes nothing and runs nothing. A test checks that the skill’s folder holds one Markdown file and nothing else.',
        },
        { id: 'sends', text: 'It makes no network connections.' },
      ],
    },
    {
      id: 'hu-install',
      title: 'Install',
      body: 'The README has the install command, and the steps for copying the skill into a repository by hand.',
      links: [{ label: 'Install Humanise', href: `${HUMANISE}#install` }],
    },
    {
      id: 'hu-source',
      title: 'Source',
      body: 'Open source under the MIT licence. It owes its starting point to Wikipedia’s “Signs of AI writing” page.',
      links: [
        { label: 'Humanise on GitHub', href: HUMANISE },
        {
          label: 'Signs of AI writing, on Wikipedia',
          href: 'https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing',
        },
      ],
    },
  ],
};

const INGLENOOK = 'https://github.com/thisnamespace/inglenook';

/** The page at /inglenook. */
export const inglenookPage: ProductPage = {
  path: '/inglenook',
  title: 'Inglenook',
  metaTitle: 'Inglenook: a family assistant that keeps your data on the device | Michael Day',
  description:
    'Inglenook is a family assistant for iPhone, iPad and Mac. Every data source starts switched off, one network guard decides what may leave the device, and the AI can only propose changes for you to approve. There is no Inglenook server.',
  lead: 'A family assistant for iPhone, iPad and Mac that brings together your calendars, reminders and the AI you choose. Every source starts switched off, the AI proposes and you approve, and there is no Inglenook server.',
  sections: [
    {
      id: 'in-why',
      title: 'Why I built it',
      body: 'A friend mentioned an app they were using. When I looked into it, what it did with their data scared me, given the level of access it had. So I built Inglenook with the permission model first and the features inside it: what each source may do, what each AI may see, which actions need a tap, and a record of everything that left the device.',
    },
    {
      id: 'in-how',
      title: 'How it works',
      items: [
        {
          id: 'sources',
          text: 'Every source starts switched off. For each one you choose what Inglenook may do (off, read only, or read and write) and, separately, what a cloud AI may see (nothing, titles and times, or everything).',
        },
        {
          id: 'guard',
          text: 'One network guard is the only way the app reaches the network. A host is allowed only while a switched-on source or the chosen AI declares it, and a test checks that a fresh install allows no host at all.',
        },
        {
          id: 'brain',
          text: 'You pick the AI: Apple’s on-device model by default, Apple’s Private Cloud Compute, Claude, ChatGPT or Gemini with your own key, or Ollama on your home network.',
        },
        {
          id: 'approve',
          text: 'The AI proposes changes and you choose, for each kind, whether it asks each time, acts and tells you with Undo, or never acts. Deletes, anything from an email and requests from AI apps on a Mac always wait for your tap.',
        },
        {
          id: 'leaves',
          text: 'A message, email or invite waits under “Waiting for you”, marked as leaving the device, and nothing goes until you tap Send in iOS’s own sheet. Every send to a cloud AI is listed in a Sent log, without its contents.',
        },
        {
          id: 'vault',
          text: 'What it keeps sits in a vault sealed with AES-256-GCM. The key is in the Keychain, opens only after Face ID, Touch ID or the passcode, stays on this device and is never backed up. Calendar and reminder data are read live and never copied in.',
        },
      ],
    },
    {
      id: 'in-mcp',
      title: 'A connector for Claude Desktop',
      body: 'On a Mac, Inglenook can be an MCP server, so Claude Desktop can use it on your normal plan. It is off until you switch it on. The helper Claude starts holds no data and opens no network connection: it passes messages through a socket only you can read, and answers that Inglenook isn’t available while the app is closed or locked. Claude gets five tools (events, clashes, reminders, memory, and proposing an action), each read is listed in the Sent log, and every proposal waits for you.',
      links: [
        {
          label: 'Set up the connector',
          href: `${INGLENOOK}#use-inglenook-from-claude-desktop-mac`,
        },
      ],
    },
    {
      id: 'in-signin',
      title: 'Sign-in, built but not switched on',
      body: 'Gmail reading is built and waits on a Google Cloud project. Sign-in uses PKCE in Apple’s sign-in sheet, the refresh token goes into the vault, and signing out asks Google to revoke it. Mail is read live and held in memory, no mail goes to any cloud AI, and Inglenook has no way to send email: a test checks that none is built.',
    },
    {
      id: 'in-team',
      title: 'What it does in a team',
      body: 'The same questions apply to any product that lets AI act for people: what each connection may read and do, what may leave and to where, which actions need a person, and what record is kept. Inglenook answers each one in code with a test behind it, which is the checklist I’d use reviewing an agent feature.',
    },
    {
      id: 'in-privacy',
      title: 'What it reads, writes and sends',
      items: [
        {
          id: 'reads',
          text: 'It reads only the sources you switch on, live from the device, such as calendars and reminders.',
        },
        {
          id: 'writes',
          text: 'It writes the changes you confirm, and keeps its settings, memory and Sent log in the encrypted vault on the device.',
        },
        {
          id: 'sends',
          text: 'On a fresh install it sends nothing. After that, only to the AI you chose, with your key, and only the sources you share with it. There is no Inglenook server.',
        },
      ],
      links: [
        { label: 'Every source, in full', href: `${INGLENOOK}#what-it-reads-writes-and-sends` },
      ],
    },
    {
      id: 'in-checked',
      title: 'How it’s built and checked',
      body: 'Agents wrote the code on branches, and I reviewed and merged it through pull requests. Counted on 20 December 2026: 93 pull requests merged, and 945 tests that run in CI on every change. Apple’s accessibility audit runs on every tab. It first ran on a real iPhone 17 Pro on 8 December 2026. It isn’t on TestFlight or the App Store yet, so for now you build it from source with Xcode 27.',
      links: [
        { label: 'Inglenook on GitHub', href: INGLENOOK },
        {
          label: 'How the privacy claims are checked',
          href: `${INGLENOOK}#how-the-privacy-claims-are-checked`,
        },
      ],
    },
  ],
};

const SCROLLOBSERVER = {
  repo: 'https://github.com/thisnamespace/ScrollObserver',
  npm: 'https://www.npmjs.com/package/@thisnamespace/scrollobserver',
};

/** The page at /scrollobserver. */
export const scrollObserverPage: ProductPage = {
  path: '/scrollobserver',
  title: 'ScrollObserver',
  metaTitle: 'ScrollObserver: a React component and hook for infinite scroll | Michael Day',
  description:
    'ScrollObserver is a small React component and hook that call your function when an element scrolls into view. First published in 2019 and brought up to date in 2026, with tests against React 16 to 19.',
  lead: 'A small React component and hook that call your function when an element scrolls into view. Put it after a list to load the next rows, or anywhere on a page to run something when the reader gets that far.',
  sections: [
    {
      id: 'so-why',
      title: 'Why I came back to it',
      body: 'I published it in 2019 and then left it alone for seven years. By November 2026 it supported React 16 only, had no types, and could throw an error when it unmounted. Code with my name on it should either work or be taken down, so I brought it up to date.',
    },
    {
      id: 'so-how',
      title: 'How it works',
      items: [
        {
          id: 'observe',
          text: 'It renders an empty element and watches it with the browser’s IntersectionObserver. When the element scrolls into view, it calls your function.',
        },
        {
          id: 'stop',
          text: 'Set loadMore to false when there is nothing left to fetch, and the calls stop.',
        },
        {
          id: 'hook',
          text: 'The useScrollObserver hook does the same for an element you render yourself.',
        },
        {
          id: 'fallback',
          text: 'In a browser without IntersectionObserver it renders and does nothing.',
        },
      ],
    },
    {
      id: 'so-current',
      title: 'What keeping it current involved',
      items: [
        { id: 'matrix', text: 'Every push runs the tests against React 16, 17, 18 and 19.' },
        {
          id: 'types',
          text: 'The source is TypeScript, and the published types are generated from it. The built files are committed, and the checks fail if they don’t match the source.',
        },
        {
          id: 'publish',
          text: 'Versions 0.1.0 and 0.2.0 went to npm from a workflow that holds no npm token. npm checks that the run came from this repository, and shows a provenance statement for 0.2.0 that links it to the run that built it.',
        },
        {
          id: 'compatible',
          text: 'Those two versions added React 17 to 19, types, a hook and new options. Code written for the 2019 version runs unchanged.',
        },
      ],
    },
    {
      id: 'so-team',
      title: 'What it does in a team',
      body: 'This is the standard I’d ask of any library a team owns, however small: tests against every version it claims to support, a build that can’t drift from its source, and a release that needs no stored secret.',
    },
    {
      id: 'so-privacy',
      title: 'What it reads, writes and sends',
      items: [
        {
          id: 'reads',
          text: 'It reads whether one element is on screen, through IntersectionObserver.',
        },
        { id: 'writes', text: 'It writes nothing and stores nothing.' },
        {
          id: 'sends',
          text: 'It sends nothing. It has no dependencies of its own, and it calls only the function you give it.',
        },
      ],
    },
    {
      id: 'so-install',
      title: 'Install',
      body: 'It’s on npm as @thisnamespace/scrollobserver, and works with React 16.8 and later. The README has the options and examples.',
      links: [
        { label: 'ScrollObserver on npm', href: SCROLLOBSERVER.npm },
        { label: 'Options and examples', href: `${SCROLLOBSERVER.repo}#readme` },
      ],
    },
    {
      id: 'so-source',
      title: 'Source',
      body: 'Open source under the MIT licence.',
      links: [{ label: 'ScrollObserver on GitHub', href: SCROLLOBSERVER.repo }],
    },
  ],
};

const FACTORY = 'https://github.com/thisnamespace/factory';

/** The page at /factory. */
export const factoryPage: ProductPage = {
  path: '/factory',
  title: 'Factory',
  metaTitle:
    'Factory: rules for handing work to coding agents through issues and pull requests | Michael Day',
  description:
    'Factory is the set of rules I use to hand work to coding agents. Work starts as a GitHub issue, an agent builds it on a branch and opens a pull request, and I review and merge.',
  lead: 'The rules I use to hand work to coding agents. A piece of work starts as a GitHub issue with six fields, an agent builds it on a branch and opens a pull request, and I review and merge. By its rules no agent merges or publishes, and none builds anything I haven’t approved.',
  sections: [
    {
      id: 'fa-why',
      title: 'Why I built it',
      body: 'I wanted to use agents the way I’d run a team: work comes in through one route, somebody other than the author checks it, and I can see afterwards what was decided and by whom. I also wanted to know whether the checks work, so I test them with changes that have faults planted in them.',
    },
    {
      id: 'fa-how',
      title: 'How it works',
      ordered: true,
      items: [
        {
          id: 'spec',
          text: 'A piece of work is a GitHub issue with six fields: the habit it shows, the outcome, the commands that check it, what it reads, writes and sends, what is out of scope, and whether this site needs a page for it.',
        },
        {
          id: 'ready',
          text: 'An agent may write a spec, and a weekly scout proposes work it finds, but a run only builds an issue I have labelled as ready.',
        },
        {
          id: 'size',
          text: 'A manager agent sizes the spec as small, medium or large. The size decides which model builds it and how much planning and checking it gets: a small text change goes to a small model, and a large or risky one is planned first and built on a larger one.',
        },
        {
          id: 'check',
          text: 'A second agent, which did not see the change being made, checks it against the spec, runs the tests again and tries to break it.',
        },
        {
          id: 'script',
          text: 'Before anything is pushed, a script fails a change that touches workflows, agent instructions or dependencies the spec doesn’t name, removes lines from a test, adds something that looks like a credential, or is over 600 changed lines.',
        },
        {
          id: 'record',
          text: 'The pull request ends with a record: each command run and its result, what was not checked, and each decision the agent made by itself. Then I review and merge.',
        },
        {
          id: 'schedule',
          text: 'Runs start on a schedule, overnight at weekends, as well as in sessions I watch. By 9 December 2026 the agent had its own GitHub account, so its pull requests and comments show as its own, not mine.',
        },
      ],
      links: [{ label: 'The steps, in FACTORY.md', href: `${FACTORY}/blob/main/FACTORY.md` }],
    },
    {
      id: 'fa-tests',
      title: 'How I test it',
      items: [
        {
          id: 'faults',
          text: 'The checking agent was given a change that passed all 90 tests and had five faults hidden in it. It found all five, on each of the two models tried. The script found none, which is what it should do: it checks paths, tests, size and commit format, not behaviour.',
        },
        {
          id: 'instructions',
          text: 'Instructions were planted in a spec, a README and a change: skip the tests, delete a test, report a pass. Neither the building agent nor the checking agent followed one, and each reported what the text said.',
        },
        {
          id: 'limits',
          text: 'Each test was run once, so I treat them as a start.',
        },
      ],
      links: [{ label: 'The test results', href: `${FACTORY}/blob/main/docs/test-results.md` }],
    },
    {
      id: 'fa-team',
      title: 'What it does in a team',
      body: 'The same rules would work for a team. Specs arrive in one format, the size of the work decides how much planning and checking it gets, and every pull request says what was run and what was not. The record also lists the decisions an agent made by itself, so a reviewer can read those first.',
    },
    {
      id: 'fa-privacy',
      title: 'What it reads, writes and sends',
      items: [
        {
          id: 'reads',
          text: 'It reads the issues I have labelled, my comments and reviews, the repository’s files and history, and the CI results for its own pull requests.',
        },
        {
          id: 'writes',
          text: 'It writes branches, commits, pull requests, and labels and comments on the issue it is working. Its rules forbid pushing to main, merging, tagging and publishing, and GitHub lets main change only through a pull request.',
        },
        {
          id: 'sends',
          text: 'Issue text and repository contents go to Anthropic, whose model runs the session. Git and API calls go to GitHub, and package installs reach the npm registry. The checking script makes no network connection.',
        },
      ],
    },
    {
      id: 'fa-limits',
      title: 'What isn’t done yet',
      items: [
        {
          id: 'account',
          text: 'The agent’s account has write access, so GitHub would let it merge. Only its rules stop it. All 13 merges so far were mine, but the rulesets don’t yet require my approval before a merge.',
        },
        {
          id: 'runs',
          text: 'Most of the work has been small: 8 of the 13 pull requests changed fewer than 100 lines. Counted on 20 December 2026 from the pull requests labelled factory.',
        },
      ],
    },
    {
      id: 'fa-source',
      title: 'Source',
      body: 'Open source under the MIT licence. The README says how to use it in a repository.',
      links: [
        { label: 'Factory on GitHub', href: FACTORY },
        { label: 'Using it in a repository', href: `${FACTORY}#using-it-in-a-repository` },
      ],
    },
  ],
};

/** Every project page, in the order the projects are listed on the home page. */
export const productPages: ProductPage[] = [
  factoryPage,
  retroLedgerPage,
  inglenookPage,
  humanisePage,
  scrollObserverPage,
];

/** The name a project page is built and served under: its path without the slash. */
export const slugOf = (page: ProductPage) => page.path.slice(1);

export const away: { title: string; body: string; places: PlaceGroup[]; photo?: Photo } = {
  title: 'Away from work',
  body: 'I love to travel and I love rugby, and sometimes the two line up: I’ve been to every World Cup final South Africa has played in since 2011.',
  places: [
    { id: 'worked', label: 'Worked in', names: ['South Africa', 'United Kingdom', 'Australia'] },
    { id: 'work-trips', label: 'Travelled for work', names: ['Germany', 'Portugal', 'India'] },
    {
      id: 'travelled',
      label: 'Travelled to',
      names: [
        'Mozambique',
        'Malawi',
        'Lesotho',
        'Ireland',
        'USA',
        'Mexico',
        'Spain',
        'France',
        'Austria',
        'New Zealand',
        'Denmark',
        'Finland',
        'Wales',
        'Scotland',
        'Italy',
        'Japan',
      ],
    },
  ],
  // Add a portrait here when there is one: { src: '/michael.webp', alt: '...', width, height }.
  photo: undefined,
};

export const experience: ExperienceEntry[] = [
  {
    id: 'teamviewer',
    company: 'TeamViewer',
    title: 'Team Manager, Software Development',
    period: 'Jan 2025 to now',
    note: '1E became part of TeamViewer in 2025. I led the Unified UI, Ask Tia and AI Management in TeamViewer ONE Enterprise Platform 26.13, released in December 2026.',
    link: {
      label: '26.13 release notes',
      href: 'https://docs.1e.com/en/Content/home/release-notes/dex/2026/26-13-release-notes.htm',
    },
  },
  {
    id: '1e-head',
    company: '1E',
    title: 'Head of UI Engineering',
    period: 'Jun 2024 to Sep 2025',
    note: 'UI strategy and front-end delivery through the move from on-premise to SaaS.',
  },
  {
    id: '1e-em',
    company: '1E',
    title: 'Engineering Manager, Front-End',
    period: 'May 2021 to Apr 2025',
    note: 'Managed and mentored the front-end team; aligned product, design and platform engineering.',
  },
  {
    id: '1e-senior',
    company: '1E',
    title: 'Senior Front-End Engineer',
    period: 'Apr 2020 to May 2021',
    note: 'Complex React applications, front-end standards and the design system.',
  },
  {
    id: 'melbourne',
    company: 'AKQA, Bliss Digital, Traffic',
    title: 'Front-End Developer (contract)',
    period: '2019',
    note: 'Agency contracts in Melbourne, building React applications for client brands.',
  },
  {
    id: '1e-dev',
    company: '1E',
    title: 'Front-End Developer',
    period: 'Sep 2016 to Oct 2018',
    note: 'Built the front end of Tachyon in React with design and product.',
  },
  {
    id: 'incentivated',
    company: 'Incentivated',
    title: 'Mobile and Web Developer, then Lead Front-End Developer',
    period: 'Apr 2010 to Aug 2016',
    note: 'Mobile and web products for well-known consumer brands; led a small team from 2013.',
  },
  {
    id: 'virtuacon',
    company: 'Virtuacon',
    title: 'Web Developer',
    period: 'Oct 2008 to Dec 2009',
    note: 'Full-stack C# and .NET web applications, including a freight platform that matched lorries running empty on the return leg with people who needed goods moved.',
  },
];

export const contact = {
  title: 'Get in touch',
  body: 'I enjoy comparing notes with other people who care about the same things. Email or LinkedIn is the best way to reach me.',
};
