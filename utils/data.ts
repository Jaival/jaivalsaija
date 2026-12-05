import { postPath } from '@/utils/blog/paths';
import { cv, type CvEntry } from '@/utils/cv';
import type { SeriesId } from '@/content/series';

export interface Stage {
  /** Jobs that run together go in one stage: 'lint · types · tests'. */
  name: string;
  /** What starts this stage, shown on the arrow before it: 'tag'. */
  on?: string;
}

export interface Pipeline {
  stages: Stage[];
  /** Nothing ships yet: the stages are drawn dashed and marked planned. */
  planned?: boolean;
}

// Enhanced type definitions for better type safety
export interface Project {
  title: string;
  /**
   * First and last commit month, "MM/YYYY – MM/YYYY", or "– present" while
   * work goes on. The data test checks the form.
   */
  dates: string;
  /** The main tools, shown after the title. */
  stack: string[];
  description: string;
  /** Small thumbnail at the right of the row. Rows without one show none. */
  imgUrl?: string;
  githubUrl?: string;
  websiteUrl?: string;
  /** Button text for websiteUrl, e.g. 'Marketplace'. Defaults to 'Live site'. */
  websiteLabel?: string;
  /** What it is, one or two words in the margin: 'web', 'desktop', 'agent'. */
  kind: string;
  /** The lead story on /projects. One project at most; else the first. */
  featured?: boolean;
  /**
   * How the project gets built, tested and released, as stages left to
   * right; the last one is what ships. Only what the repo's workflows
   * actually do: a recruiter's engineer will click through.
   */
  pipeline: Pipeline;
  /**
   * The badge on a home card when there is no release and no CI to show:
   * a release (releaseSeries) wins, then the live CI result on main (see
   * utils/github.ts). Set by hand: 'ok' for a green check, 'wip' for work
   * still in progress. Never 'ci passing' by hand: that comes from GitHub.
   */
  status?: { label: string; state: 'ok' | 'wip' };
  /**
   * A blog series whose release posts name this project's versions. The
   * home card then shows the newest one as "vX.Y.Z released", in place of
   * `status`, so the badge can't fall behind the blog.
   */
  releaseSeries?: SeriesId;
}

/** One step of the /aboutme story, shown as a commit on a rail. */
export interface StoryCommit {
  /** When, as the commit's date: '2014', '2017 → 2021', '2023 → now'. */
  when: string;
  /** Where or what, after the date: 'Ganpat University'. */
  where: string;
  /** The commit message: one plain sentence, no conventional-commit prefix. */
  title: string;
  text: string;
}

export interface About {
  /** The two headline lines; the second is set in the primary colour. */
  headline: [string, string];
  title: string;
  facts: { label: string; value: string }[];
  /** Oldest first. The last one is HEAD. */
  story: StoryCommit[];
}

/** What a recruiter filters on before reading anything else. */
export interface Availability {
  /** Short label/value pairs. Plain text, so ATS and screen readers get it. */
  facts: { label: string; value: string }[];
}

export interface SocialLinks {
  linkedin: string;
  github: string;
}

export interface UserData {
  githubUsername: string;
  name: string;
  designation: string;
  /**
   * The home headline in two lines, what I do, true in the present tense.
   * The second line is set in the primary colour.
   */
  headline: [string, string];
  avatarUrl: string;
  email: string;
  address: string;
  projects: Project[];
  about: About;
  availability: Availability;
  /**
   * Older work that /cv shows after the CV's jobs, but the PDF
   * leaves out. Same shape and date format as the CV's entries.
   */
  earlierWork: CvEntry[];
  /** My master CV PDF, copied in as is. */
  resumeUrl: string;
  socialLinks: SocialLinks;
}

// Static user data - safe for client components
const userData: UserData = {
  githubUsername: 'Jaival',
  // Name, email and city come from the CV, so the two never disagree.
  name: cv.name,
  designation: 'Junior DevOps & Cloud Engineer',
  headline: ['I make deploys boring.', 'So you can ship on Friday.'],
  avatarUrl: '/headshot.webp',
  email: cv.email,
  address: cv.location,
  // Eight picked by hand, in this order. Everything else is one click away
  // through the GitHub link under the rows.
  projects: [
    {
      title: 'mdgloss',
      dates: '09/2026 – present',
      stack: ['Tauri 2', 'Rust', 'React', 'TypeScript'],
      description:
        'A reader-first markdown app for Windows, macOS and the web. Highlight, comment and bookmark as you read, without the markdown files ever changing. In progress, built with Tauri 2, React and TypeScript.',
      githubUrl: 'https://github.com/Jaival/mdgloss',
      kind: 'desktop app',
      pipeline: {
        stages: [
          { name: 'lint · types · tests' },
          { name: 'fmt · clippy · tests' },
          { name: 'draft release · macOS, Windows', on: 'tag' },
        ],
      },
    },
    {
      title: 'jobhunt-agent',
      dates: '09/2026 – present',
      stack: ['Claude Code', 'MCP (Gmail, Indeed)', 'Python'],
      description:
        'An LLM agent for my own job search, run every day as a Claude Code scheduled task. It pulls new ads from job APIs, Indeed and Gmail alerts, scores them against my CV and, on weekdays, drafts a tailored CV and cover letter for the best ones. Its rules treat ad text as untrusted input, so prompt-injection attempts get reported instead of followed, and every claim has to come from my master CV. The Python builder then enforces the rest in code: it refuses drafts with placeholders, letters outside 250-350 words or a CV over two pages. Nothing is ever sent automatically.',
      githubUrl: 'https://github.com/Jaival/jobhunt-agent',
      websiteUrl: postPath('jobhunt-agent-setup'),
      websiteLabel: 'Setup guide',
      kind: 'agent',
      featured: true,
      pipeline: {
        stages: [
          { name: 'pytest · sample workspace end to end' },
          { name: 'scheduled task · daily', on: 'my machine' },
        ],
      },
      releaseSeries: 'jobhunt-agent',
    },
    {
      title: 'Kubernetes Learning Lab',
      dates: '10/2026 – present',
      stack: ['kind', 'Helm', 'Prometheus', 'Grafana'],
      description:
        "Where I'm learning Kubernetes, starting from Docker. Fourteen modules on a local three-node kind cluster, from Pods and Gateway API routing to RBAC, Helm, Prometheus, and Argo CD with GitHub Actions, ending in a capstone app deployed through GitOps. I started in October 2026: the course material is in the repo, and my exercise work goes in module by module.",
      githubUrl: 'https://github.com/Jaival/kubernetes-learning-lab',
      kind: 'course',
      pipeline: {
        stages: [{ name: 'GitHub Actions' }, { name: 'Argo CD · capstone' }],
        planned: true,
      },
      status: { label: 'in progress', state: 'wip' },
    },
    {
      title: 'react-rough-notation',
      dates: '12/2024 – present',
      stack: ['React', 'TypeScript', 'GitHub Actions', 'npm'],
      description:
        'My maintained fork of the React wrapper for Rough Notation, which draws hand-drawn highlights on a web page. Releases use npm trusted publishing over OIDC, so there is no npm token stored anywhere.',
      githubUrl: 'https://github.com/Jaival/react-rough-notation',
      websiteUrl:
        'https://www.npmjs.com/package/@jaivalsaija/react-rough-notation',
      websiteLabel: 'npm',
      kind: 'npm package',
      pipeline: {
        stages: [
          { name: 'tests · CodeQL' },
          { name: 'npm publish · provenance', on: 'version bump' },
          { name: 'git tag' },
        ],
      },
    },
    {
      title: 'jaivalsaija.dev',
      dates: '11/2022 – present',
      stack: ['Next.js', 'TypeScript', 'GitHub Actions', 'Vercel'],
      description:
        'This site: my portfolio and a blog where every post is an MDX file in the repo, so publishing is a git push. Four colour themes, light and dark, each checked for WCAG AA contrast by a test that reads the CSS.',
      githubUrl: 'https://github.com/Jaival/jaivalsaija',
      websiteUrl: '/site',
      websiteLabel: 'How it ships',
      kind: 'web',
      pipeline: {
        stages: [
          { name: 'types · lint · tests · build' },
          { name: 'CodeQL · Lighthouse' },
          { name: 'Vercel preview', on: 'PR' },
          { name: 'Vercel production', on: 'merge' },
        ],
      },
    },
    {
      title: 'NextGleis',
      dates: '08/2026 – 10/2026',
      stack: ['Expo', 'React Native', 'TypeScript', 'Node.js on Vercel'],
      description:
        "An Android departure board for German buses and trains, with live delays and platform changes. A small serverless proxy turns Deutsche Bahn's XML into JSON and keeps the API keys off the device. Built with Expo and React Native.",
      githubUrl: 'https://github.com/Jaival/NextGleis',
      kind: 'android app',
      pipeline: {
        stages: [
          { name: 'types · lint · tests · npm audit' },
          { name: 'proxy to Vercel · smoke test', on: 'merge' },
          { name: 'Android build on EAS', on: 'tag' },
        ],
      },
    },
    {
      title: 'Invoicely',
      dates: '12/2023 – present',
      stack: ['Next.js', 'Postgres (Neon)', 'Drizzle', 'Better Auth', 'Docker'],
      description:
        'An invoicing app for freelancers, in development and built to learn the full stack. So far: Google sign-in, email verification and organizations. Next.js, Postgres on Neon, Drizzle and Better Auth.',
      imgUrl: '/projects/invoicely.png',
      githubUrl: 'https://github.com/Jaival/invoicely',
      websiteUrl: 'https://invoicely-roan.vercel.app',
      kind: 'web',
      pipeline: {
        stages: [
          { name: 'lint · types · unit · db tests' },
          { name: 'migrations match schema' },
          { name: 'Playwright e2e' },
          { name: 'Neon branch migrate', on: 'build' },
          { name: 'Vercel' },
        ],
      },
    },
    {
      title: 'Taskly',
      dates: '02/2021 – 10/2026',
      stack: ['Flutter', 'Riverpod', 'Firebase'],
      description:
        'A task and project manager for small teams. Boards, shared projects with editor and viewer roles, repeating tasks, and offline support, running in the browser and on Android. Started as my 2020 internship project at Apexa and rewritten on Flutter, Riverpod and Firebase.',
      imgUrl: '/projects/taskly.webp',
      githubUrl: 'https://github.com/Jaival/taskly-flutter',
      websiteUrl: 'https://jaival.github.io/taskly-flutter/',
      kind: 'mobile + web',
      pipeline: {
        stages: [
          { name: 'release-please PR' },
          {
            name: 'Android, iOS, macOS, Windows, web · attested',
            on: 'release',
          },
          { name: 'GitHub Pages', on: 'main' },
        ],
      },
    },
  ],
  about: {
    headline: ['How I got here.', 'One commit at a time.'],
    title:
      "I'm a DevOps engineer. I like deployments that are boring, and servers that stay up without anyone watching them.",
    facts: [
      { label: 'Now', value: 'M.Sc. · RPTU' },
      { label: 'Before', value: 'Maven Infosoft' },
      { label: 'Focus', value: 'AWS · CI/CD' },
      { label: 'Learning', value: 'kind · Helm' },
    ],
    story: [
      {
        when: '2014',
        where: 'age 15',
        title: 'Computers, mostly because of games',
        text: "For a while the plan was to become a game developer. That didn't happen, but the interest stayed, and I ended up in a bachelor's program at Ganpat University that specialized in cloud-based applications.",
      },
      {
        when: '2017 → 2021',
        where: 'Ganpat University',
        title: 'Cloud is the part that held me',
        text: 'I wanted to know how it worked underneath and what actually happens when something goes down. I finished with a CGPA of 8.67, in the top 10% of my class, and by the final year I was the one on my project team handling the infrastructure, the CI/CD, and the database choice.',
      },
      {
        when: '2021',
        where: 'Maven Infosoft',
        title: 'About 50 incidents in six months',
        text: 'My first job was at Maven Infosoft, running AWS for a .NET CMS product across dev, stage and production. I was usually the only infrastructure person there, so alerts came to me first. About 50 incidents in my first six months, most of them solved by reading logs and untangling networking. After the bad ones we sat down with the developers and worked out the root cause, so the same bug would not come back a month later.',
      },
      {
        when: '2021',
        where: 'first cost review',
        title: 'io1 to gp2: storage cost down about 90%',
        text: 'In a cost review after my first month, I found two service databases on 100 GB of Provisioned IOPS (io1) storage. They cost more than the main database and had no need for it. Moving them to General Purpose SSD (gp2) cut their storage cost by about 90%, and later I moved both to Aurora Serverless v1. I also wrote the deployment runbooks, which had not existed before, and rewrote the update SOPs.',
      },
      {
        when: '2023 → now',
        where: 'RPTU Kaiserslautern',
        title: "Master's, and a kind cluster on the side",
        text: "Now I'm at RPTU in Kaiserslautern for my Master's, on distributed systems and network security. Next to it I build small apps with CI on every change, and most of what I build now involves AI tools: jobhunt-agent runs my job search every day, inside guardrails I wrote. I've also started a Kubernetes course on a local kind cluster, which is where Helm, Prometheus and Argo CD come in.",
      },
    ],
  },
  availability: {
    // Home's status rows. Only "Looking for" and the permit's end date are
    // site-only; the rest is the CV's own words (utils/cv.ts).
    facts: [
      {
        label: 'Looking for',
        value:
          'Working student or junior role · DevOps, cloud, platform · anywhere in Germany',
      },
      { label: 'Hours', value: cv.status.hours },
      { label: 'Start', value: cv.status.start },
      { label: 'Permit', value: `${cv.status.permit}, valid until 07/2028` },
    ],
  },
  earlierWork: [
    {
      title: 'Mobile App Developer (In-house)',
      org: 'Institute of Computer Technology, Ganpat University, India',
      dates: '05/2019 – 06/2019',
      context:
        'A scheduling app so professors and students could book meetings without the email back and forth.',
      bullets: [
        'Built it with a 4-person student team, from the interface to a test phase with professors.',
      ],
    },
  ],
  resumeUrl: '/cv.pdf',
  socialLinks: {
    linkedin: 'https://www.linkedin.com/in/jaivalsaija/',
    github: 'https://github.com/Jaival',
  },
};

export default userData;
