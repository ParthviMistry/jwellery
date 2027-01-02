# Error Handling

## Backend

Services throw an exception, and `GlobalExceptionHandler` turns it into the standard response with `success: false`. It also tries to save the error to the database.

| Exception | Status |
|---|---|
| `BadRequestException` | 400 |
| `ForbiddenAccessException` | 403 |
| `NotFoundException` | 404 |
| `ConflictException` | 409 |
| anything unexpected | 500 |

Outside development, the message is replaced with a general one, so the user does not see the exact reason.

## Frontend

- Services call `checkApiResponse`, which throws an error with the server's message.
- `getApiError` in `src/services/purchases.js` gets a readable message from a failed request.
- Show the error on the page or in a toast. Do not fall back to sample data in the admin.
