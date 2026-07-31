# Routing

App Router, with route groups that must never mix.

```
(product)/     what customers use
(platform)/    ATCON's own control panel. Staff only, never a customer
(auth)/        sign in, callback, invitation acceptance
```

Nothing in `(product)` may import from `(platform)`. A customer reaching the control panel is
the worst bug this product can have, so the separation is structural rather than a permission
check somebody might forget to add.

Server components by default. Add `'use client'` only where you need state or an event
handler.
