# RESU.ME

A browser-based resume builder: the user edits the resume one section at a time in a form, and the
resume is rendered beside it, updating as they type.

## Language

### The document

**Resume**:
The document being produced — one person's professional history, written for a job application.
_Avoid_: CV, document, output

**Preview**:
The rendered, printable view of the resume, updated live while the user edits. It is a view of the
resume, not a second copy of it.
_Avoid_: paper, page, render, output

**Template**:
The visual arrangement of a resume — columns, type sizes, spacing — independent of its content.
_Avoid_: theme, layout, design, style

**Section**:
A named part of the resume: Summary, Experience, Education, Strengths, Certifications, Skills,
Achievements.
_Avoid_: block, panel, pane

### Editing

**Form**:
The editing surface for one section, shown in the left pane.
_Avoid_: panel, editor, tab

**Entry**:
One item in a repeatable section — one work experience, one degree, one certification.
_Avoid_: item, record, row

**Sample resume**:
The pre-filled example resume shown when the app first loads. It is content, not test data.
_Avoid_: mock data, fixture, seed

**Test resume**:
The suite-owned resume data used by the browser tests. It is typed into the Forms at test time and
never ships with the app.
_Avoid_: fixture, mock data, seed

### Work experience

**Employer**:
The organisation a work experience entry was held at.
_Avoid_: company, workplace

**Current role**:
A work experience entry the person still holds. It has no end date and displays as "Present".
_Avoid_: present job, current position, ongoing role

**Responsibilities**:
The scannable list of duties in a work experience entry, one per line.
_Avoid_: duties, tasks, bullet points

**Highlights**:
A single prose paragraph in a work experience entry, for context or achievements that do not fit a
one-line responsibility.
_Avoid_: summary (that is the personal Summary section)
