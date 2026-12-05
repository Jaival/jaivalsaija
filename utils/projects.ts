import { getBlog } from '@/utils/blog';
import userData, { type Project } from '@/utils/data';
import { getCi, type CiStatus } from '@/utils/github';

export interface Status {
  label: string;
  state: 'ok' | 'fail' | 'wip';
}

export interface LiveProject {
  project: Project;
  /** Number in display order, from 1. */
  number: number;
  ci?: CiStatus;
  /**
   * The newest release from the blog for a project with a releaseSeries,
   * else its live CI result on main, else the one set by hand in data.ts.
   */
  status?: Status;
}

/** The projects from utils/data.ts with their live CI and status. */
export async function getProjects(): Promise<LiveProject[]> {
  const blog = await getBlog();
  return Promise.all(
    userData.projects.map(async (project, i) => {
      const ci =
        (project.githubUrl && (await getCi(project.githubUrl))) || undefined;
      const release =
        project.releaseSeries &&
        blog.series(project.releaseSeries).findLast(part => part.release)
          ?.release;
      const status: Status | undefined = release
        ? { label: `v${release} released`, state: 'ok' }
        : ci
          ? ci.passing
            ? { label: 'ci passing', state: 'ok' }
            : { label: 'ci failing', state: 'fail' }
          : project.status;
      return { project, number: i + 1, ci, status };
    }),
  );
}
