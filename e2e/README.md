# End to end tests

Playwright. These prove the journeys a person actually takes, against a running app.

The first ones to write, in this order:

1. Sign in and land on a dashboard shaped by your role
2. Create an organisation, find it in the list, open it
3. A user of another company cannot see it, from the browser rather than the API
4. Every screen works at 390px wide

Number 3 matters even though the API has its own isolation suite: it proves the isolation
survives the whole way to the screen, including anything a page renders from a cache.
