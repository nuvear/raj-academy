import { useState } from "react";
import { Plus, ChevronDown } from "lucide-react";
import type { CourseModule, Lesson } from "@shared/learning";
import {
  TextField,
  OrderActions,
  ConfirmDialog,
  newId,
  moveItem,
} from "./EditorPrimitives";
import LessonEditor from "./LessonEditor";

type ChangeModules = (
  change: (modules: CourseModule[]) => CourseModule[]
) => void;

export default function CurriculumEditor({
  modules,
  change,
  onUploadBusy,
}: {
  modules: CourseModule[];
  change: ChangeModules;
  onUploadBusy: (busy: boolean) => void;
}) {
  const [removal, setRemoval] = useState<{
    moduleId: string;
    lessonId?: string;
    title: string;
  } | null>(null);
  const [expandedLessons, setExpandedLessons] = useState<Set<string>>(
    new Set()
  );
  const updateModule = (id: string, patch: Partial<CourseModule>) =>
    change(current =>
      current.map(module =>
        module.id === id ? { ...module, ...patch } : module
      )
    );
  const updateLesson = (
    moduleId: string,
    lessonId: string,
    patch: Partial<Lesson>
  ) =>
    change(current =>
      current.map(module =>
        module.id === moduleId
          ? {
              ...module,
              lessons: module.lessons.map(lesson =>
                lesson.id === lessonId ? { ...lesson, ...patch } : lesson
              ),
            }
          : module
      )
    );
  function addLesson(moduleId: string) {
    const lesson: Lesson = {
      id: newId("lesson"),
      title: "Untitled lesson",
      kind: "reading",
      minutes: 5,
      description: "",
      content: "",
      completionRule: "manual",
    };
    change(current =>
      current.map(module =>
        module.id === moduleId
          ? { ...module, lessons: [...module.lessons, lesson] }
          : module
      )
    );
    setExpandedLessons(current => new Set([...current, lesson.id]));
  }
  function toggleLesson(id: string) {
    setExpandedLessons(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function confirmRemove() {
    if (!removal) return;
    change(current =>
      removal.lessonId
        ? current.map(module =>
            module.id === removal.moduleId
              ? {
                  ...module,
                  lessons: module.lessons.filter(
                    lesson => lesson.id !== removal.lessonId
                  ),
                }
              : module
          )
        : current.filter(module => module.id !== removal.moduleId)
    );
    setRemoval(null);
  }
  return (
    <section
      className="teacher-editor-section"
      aria-labelledby="curriculum-heading"
    >
      <div className="teacher-section-intro">
        <span className="eyebrow">02 / The journey</span>
        <h2 className="serif" id="curriculum-heading">
          Modules & lessons
        </h2>
        <p>
          Build a sequence with intention. Move a lesson or module without
          changing its identity.
        </p>
      </div>
      {!modules.length && (
        <div className="teacher-inset-empty">
          <p>
            Every journey needs a first chapter. Add a module, then give it a
            lesson.
          </p>
        </div>
      )}
      <div className="teacher-module-stack">
        {modules.map((module, moduleIndex) => (
          <article className="teacher-module" key={module.id}>
            <header className="teacher-module-header">
              <span className="eyebrow">
                Module {String(moduleIndex + 1).padStart(2, "0")}
              </span>
              <OrderActions
                name={module.title || "module"}
                index={moduleIndex}
                length={modules.length}
                move={direction =>
                  change(current =>
                    moveItem(
                      current,
                      current.findIndex(item => item.id === module.id),
                      direction
                    )
                  )
                }
                remove={() =>
                  setRemoval({ moduleId: module.id, title: module.title })
                }
              />
            </header>
            <div className="teacher-form-grid">
              <TextField
                label="Module title"
                value={module.title}
                onChange={event =>
                  updateModule(module.id, { title: event.target.value })
                }
                required
              />
              <TextField
                label="Module description"
                value={module.description}
                onChange={event =>
                  updateModule(module.id, { description: event.target.value })
                }
              />
            </div>
            <div className="teacher-lesson-stack">
              {module.lessons.map((lesson, lessonIndex) => {
                const expanded = expandedLessons.has(lesson.id);
                return (
                  <section className="teacher-lesson" key={lesson.id}>
                    <header className="teacher-lesson-header">
                      <button
                        type="button"
                        className="teacher-lesson-toggle"
                        aria-expanded={expanded}
                        aria-controls={`edit-${lesson.id}`}
                        onClick={() => toggleLesson(lesson.id)}
                      >
                        <span className="teacher-small">
                          {String(lessonIndex + 1).padStart(2, "0")}
                        </span>
                        <span>
                          {lesson.title || "Untitled lesson"}
                          <small>
                            {lesson.kind} · {lesson.minutes} min
                          </small>
                        </span>
                        <ChevronDown
                          size={17}
                          className={expanded ? "teacher-chevron-open" : ""}
                        />
                      </button>
                      <OrderActions
                        name={lesson.title || "lesson"}
                        index={lessonIndex}
                        length={module.lessons.length}
                        move={direction =>
                          change(current =>
                            current.map(item =>
                              item.id === module.id
                                ? {
                                    ...item,
                                    lessons: moveItem(
                                      item.lessons,
                                      item.lessons.findIndex(
                                        value => value.id === lesson.id
                                      ),
                                      direction
                                    ),
                                  }
                                : item
                            )
                          )
                        }
                        remove={() =>
                          setRemoval({
                            moduleId: module.id,
                            lessonId: lesson.id,
                            title: lesson.title,
                          })
                        }
                      />
                    </header>
                    {expanded && (
                      <div id={`edit-${lesson.id}`}>
                        <LessonEditor
                          lesson={lesson}
                          update={patch =>
                            updateLesson(module.id, lesson.id, patch)
                          }
                          onUploadBusy={onUploadBusy}
                        />
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
            <button
              type="button"
              className="teacher-add-button"
              onClick={() => addLesson(module.id)}
            >
              <Plus size={16} /> Add lesson
            </button>
          </article>
        ))}
      </div>
      <button
        type="button"
        className="button button-secondary"
        onClick={() =>
          change(current => [
            ...current,
            {
              id: newId("module"),
              title: "Untitled module",
              description: "",
              lessons: [],
            },
          ])
        }
      >
        <Plus size={17} /> Add module
      </button>
      <ConfirmDialog
        open={Boolean(removal)}
        onOpenChange={open => {
          if (!open) setRemoval(null);
        }}
        title={`Remove ${removal?.lessonId ? "this lesson" : "this module"}?`}
        description={`“${removal?.title || "Untitled"}” ${removal?.lessonId ? "will be removed from this draft" : "and all of its lessons will be removed from this draft"}. Resources gated by a removed lesson become ungated. The published course is unchanged until you save and publish.`}
        confirmLabel="Remove from draft"
        onConfirm={confirmRemove}
      />
    </section>
  );
}
