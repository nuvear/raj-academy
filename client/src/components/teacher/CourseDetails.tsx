import type { CourseDocument } from "@shared/learning";
import { TextField } from "./EditorPrimitives";

export default function CourseDetails({
  document,
  update,
}: {
  document: CourseDocument;
  update: (patch: Partial<CourseDocument>) => void;
}) {
  return (
    <section
      className="teacher-editor-section"
      aria-labelledby="course-details-heading"
    >
      <div className="teacher-section-intro">
        <span className="eyebrow">01 / The invitation</span>
        <h2 className="serif" id="course-details-heading">
          Course details
        </h2>
        <p>Help a learner see where this course will take them.</p>
      </div>
      <div className="teacher-form-grid">
        <TextField
          label="Title"
          value={document.title}
          onChange={event => update({ title: event.target.value })}
          maxLength={250}
          required
        />
        <TextField
          label="Subtitle"
          value={document.subtitle}
          onChange={event => update({ subtitle: event.target.value })}
          maxLength={1000}
          placeholder="One sentence that opens the door"
        />
        <div className="teacher-span-full">
          <TextField
            label="Course description"
            multiline
            rows={5}
            maxLength={30000}
            value={document.description}
            onChange={event => update({ description: event.target.value })}
            hint="Explain the learning journey, who it is for, and what they’ll be able to do."
          />
        </div>
        <TextField
          label="Instructor"
          maxLength={250}
          value={document.instructor}
          onChange={event => update({ instructor: event.target.value })}
          placeholder="Your name or teaching team"
        />
        <TextField
          label="Level"
          maxLength={100}
          value={document.level}
          onChange={event => update({ level: event.target.value })}
          placeholder="For curious beginners"
        />
        <TextField
          label="Estimated hours"
          type="number"
          min={0}
          max={10000}
          step={0.25}
          value={document.estimatedHours}
          onChange={event =>
            update({ estimatedHours: Number(event.target.value) })
          }
        />
        <label className="teacher-check-field">
          <input
            type="checkbox"
            checked={document.demo}
            onChange={event => update({ demo: event.target.checked })}
          />
          <span>
            <strong>Demonstration course</strong>
            <small>
              Clearly label illustrative teaching content for learners.
            </small>
          </span>
        </label>
      </div>
    </section>
  );
}
