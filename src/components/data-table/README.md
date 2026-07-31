# The one data table

There is exactly one table component in this product, and this is it.

It handles filter, sort, saved views, column choice, inline edit where allowed, bulk actions,
import and export. Organisations, People, Jobs, Applications, Work Items, Documents and every
other list uses it.

**A second one is a defect, the same as a failing test.** Twenty four product areas are
coming. If each brings its own table, the product ends up with twenty four subtly different
tables and no way to add a feature to all of them at once.

If this component cannot do what your screen needs, extend it. Do not fork it.
