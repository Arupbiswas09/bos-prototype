# The one record page

Every major record renders through this shell: Organisation, Person, Job, Engagement, Work
Item, Document. Workbook sheet 4 section 8 defines the layout.

```
Header          name, type, status, owner, key actions, last updated
Summary         stage, priority, due date, owner, next step, missing information
Main content    details, timeline, tasks, documents, meetings, comments, approvals
Right panel     assistant summary, suggested actions, linked records, open approvals
Timeline        the history: created, status changed, document uploaded, approved
```

Same rule as the data table: one implementation, extended rather than forked.
