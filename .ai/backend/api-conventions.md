# API Conventions

- Routes are `/api/<Controller>/<Action>`, such as `GET /api/Shape/GetAllShapes` and `PUT /api/Shape/UpdateShape/{id}`. Product actions are named differently (`ProductInsert`, `ProductUpdate`), so check the controller.
- JSON uses camelCase, and enums are sent as text.
- Responses use one wrapper: `success`, `statusCode`, `message`, `data`, plus `errors` when there are details. The exception is a request that fails the DTO checks, such as a missing required field: it gets the standard ASP.NET 400 response, with messages in `errors` by field name.
- Paged endpoints return `items` and `totalPages` inside `data`, and take `pageNumber` and `pageSize`.
- Images go through `POST /api/Upload/UploadImage/{folder}`.
- There is no authentication or versioning yet.

In the frontend, use `apiClient` from `@/services` and `checkApiResponse` from `@/utils/common`, which returns `data` or throws an error with the server's message.

Check the controllers in `../Regnor-Backend/src/Jewelry.API/Controllers/` before using an endpoint. Swagger is at `http://localhost:5284/swagger` in development.
