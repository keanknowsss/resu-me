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

**Zoom**:
How large the Preview shows its pages, as a percentage of the size that fits the window. It changes
only the view, never the resume or the Export, and lasts for the current visit.
_Avoid_: scale, magnification

**Template**:
A named way of presenting a resume: its visual arrangement, its page size, and which sections and
fields it uses. Changing the template never changes the resume's content; what the new template does
not use is kept, but not shown.
_Avoid_: theme, layout, design, style

**Template picker**:
The screen where the user chooses the template for their resume.
_Avoid_: selection page, gallery, switcher

**Section**:
A named part of the resume: Summary, Experience, Education, Strengths, Certifications, Skills,
Achievements, Projects, Languages.
_Avoid_: block, panel, pane

**Page**:
One sheet of the resume, in the size its template sets. A resume has as many pages as its content
needs; content flows onto the next page only when the current one is full.
_Avoid_: paper, sheet

**Export**:
Producing the resume as a PDF file the user downloads, with selectable text and the same look as
the Preview.
_Avoid_: print, download, save

**Autosave**:
Keeping the resume in the user's browser as they edit, so it is restored when they come back.
"Saved" means every change so far is kept.
_Avoid_: persistence, storage, cache

**Clear**:
Emptying every section of the resume at once, after the user confirms. The result is a blank
resume, not the Sample resume.
_Avoid_: reset, delete, erase

**Action**:
One completed change to the resume: a field edit finished by leaving the field, a toggle, an entry
or item added or removed, or a Clear. Keystrokes are not actions.
_Avoid_: change, edit, step

**Undo**:
Reverting the most recent action, up to the last five, during the current visit. Changing the
template is not an action, and it leaves nothing to undo.
_Avoid_: revert, rollback

### Editing

**Form**:
The editing surface for one section, shown beside the Menu, or by turns with the Preview on a narrow
window.
_Avoid_: panel, editor, tab

**Menu**:
The column of Section buttons beside the Form (on a phone, a list that opens over it), used to choose
which Section's Form is shown.
_Avoid_: sidebar, nav, tab bar

**Entry**:
One item in a repeatable section — one work experience, one degree, one certification.
_Avoid_: item, record, row

**Sample resume**:
The pre-filled example resume shown when there is no saved resume. It is content, not test data.
_Avoid_: mock data, fixture, seed

**Test resume**:
The suite-owned resume data used by the browser tests. It is typed into the Forms at test time and
never ships with the app.
_Avoid_: fixture, mock data, seed

**Description**:
The formatted text of an experience, education or project entry: paragraphs and bullets, with bold
and italic. The user decides what goes in it, such as duties, results or technologies.
_Avoid_: responsibilities, highlights, duties, technologies

### Work experience

**Employer**:
The organisation a work experience entry was held at.
_Avoid_: company, workplace

**Current role**:
An experience, education or project entry the person is still in. It has no end date and displays
as "Present".
_Avoid_: present job, current position, ongoing role

### Education

**Institution**:
The school or university an education entry was taken at.
_Avoid_: school, university

**Program**:
The degree or course of study in an education entry.
_Avoid_: degree, course

### Other sections

**Strength**:
A titled, one-line description of something the person is notably good at. A resume has at most
three.
_Avoid_: quality, trait

**Certification**:
A credential earned from an issuer in a given year.
_Avoid_: license, seminar, course

**Issuer**:
The organisation that awarded a certification.
_Avoid_: issued by, provider

**Skill**:
A short label for one competency, with an optional category such as "Backend". It has no level.
_Avoid_: tag, keyword

**Achievement**:
A recognition the person received: an award name and a description of it.
_Avoid_: award, accomplishment

**Project**:
A piece of work the person had a named role in, with a date range and a description.
_Avoid_: assignment, engagement

**Language**:
A spoken or written language the person knows, with their proficiency in it.
_Avoid_: tongue, locale

**Website**:
A link to the person's work or profile elsewhere, such as a portfolio or a GitHub page. A resume can
have several. LinkedIn is separate.
_Avoid_: profile, social link, URL
