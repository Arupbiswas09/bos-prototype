# Talking to the API

Types come from `@atcon/business-os-contract`, generated from the OpenAPI contract in the
`business-os-api` repository.

**Never hand write a response type.** If you are declaring an interface that mirrors an API
response, something is wrong: either the contract is not published, or it is not being
consumed. Fix that instead of working around it.

The web app never touches the database. Everything goes through the API, so the contract
stays honest and the permission checks cannot be bypassed by a page that queries directly.
