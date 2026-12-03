// The sidebar beside a lesson: every path, with the current one opened to
// its courses and lessons, the current lesson highlighted and finished
// lessons lightly struck through. It collapses to a single button, and
// the choice is remembered.

import { paths } from "../content/catalog.ts";
import type { LessonMeta, PathMeta } from "../content/schema.ts";
import { Link } from "../router/router.tsx";
import { setSidebarCollapsed, useSidebarCollapsed } from "../state/layout.ts";
import { useCompleted } from "../state/progress.ts";
import { Icon } from "./Icon.tsx";
import "./PathNav.css";

export function lessonRoute(lesson: LessonMeta) {
  return {
    name: "lesson",
    courseId: lesson.courseId,
    slug: lesson.slug,
  } as const;
}

/** "Path 2", counted from the order of the catalog. */
export function pathLabel(path: PathMeta): string {
  return `Path ${paths.indexOf(path) + 1}`;
}

export function PathNav({
  lesson,
  path,
}: {
  readonly lesson: LessonMeta;
  readonly path: PathMeta;
}) {
  const collapsed = useSidebarCollapsed();
  const completed = useCompleted();

  return (
    <nav
      className="path-nav"
      aria-label="Paths and lessons"
      data-collapsed={collapsed}
    >
      <div className="path-nav-header">
        {collapsed ? null : (
          <Link to={{ name: "home" }} className="path-nav-home">
            All paths
          </Link>
        )}
        <button
          type="button"
          className="path-nav-toggle"
          aria-expanded={!collapsed}
          aria-controls="path-nav-list"
          aria-label={
            collapsed ? "Show paths and lessons" : "Hide paths and lessons"
          }
          onClick={() => setSidebarCollapsed(!collapsed)}
        >
          <Icon name="sidebar" />
        </button>
      </div>
      <ol id="path-nav-list" className="path-nav-list" hidden={collapsed}>
        {paths.map((each) => (
          <li key={each.id}>
            <Link
              to={{ name: "path", pathId: each.id }}
              className="path-nav-path"
              data-current={each === path}
            >
              <span className="path-nav-number">{pathLabel(each)}</span>
              <span>{each.title}</span>
            </Link>
            {each === path ? (
              <ol className="path-nav-courses">
                {each.courses.map((course) => (
                  <li key={course.id}>
                    <Link
                      to={{ name: "course", courseId: course.id }}
                      className="path-nav-course"
                    >
                      {course.title}
                    </Link>
                    <ol className="path-nav-lessons">
                      {course.lessons.map((item) => {
                        const done = completed.has(item.id);
                        return (
                          <li key={item.id}>
                            <Link
                              to={lessonRoute(item)}
                              className="path-nav-lesson"
                              aria-current={
                                item === lesson ? "page" : undefined
                              }
                              data-completed={done}
                            >
                              {item.title}
                              {done ? (
                                <span className="visually-hidden">
                                  , completed
                                </span>
                              ) : null}
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  </li>
                ))}
              </ol>
            ) : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
