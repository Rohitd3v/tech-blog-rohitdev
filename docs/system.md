# Tech Blog Management System Documentation

## 🔹 System Overview

**Project Purpose:**
The Tech Blog Management System is a comprehensive platform designed for creating, managing, and publishing technical blog posts. It provides a robust admin interface for content creators and a fast, SEO-optimized public-facing blog for readers. The system aims to offer a seamless experience for both content management and consumption.

**Tech Stack:**
*   **Frontend Framework:** Next.js 14 (App Router)
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS
*   **UI Components:** Shadcn UI
*   **ORM:** Prisma
*   **Database:** Supabase Postgres
*   **Authentication:** Supabase Auth (email/passwordless magic links)
*   **Storage:** Supabase Storage (for images)
*   **Deployment:** Vercel

**High-Level Architecture Diagram (ASCII):**

```
+----------------+      +----------------+      +------------------+      +---------------------+
|    Admin UI    | <--->| Next.js Server |----->|  Service Layer   |----->|  Supabase Auth      |
| (React/Next.js)|      |  (API Routes)  |      | (Business Logic) |      |  (Authentication)   |
+----------------+      +----------------+      +------------------+      +---------------------+
        ^                        |                    |
        |                        V                    V
        |               +----------------+      +---------------------+
        +---------------|   Prisma ORM   |<---->| Supabase Postgres   |
                        +----------------+      |    (Database)       |
                               |                +---------------------+
                               V                          |
                        +----------------+                  V
                        |  Supabase      |        +---------------------+
                        |  Storage       |<------>|   Public Website    |
                        +----------------+        | (Next.js Static/ISR)|
                                                  +---------------------+
```

## 🔹 How data flows

**Diagram for Admin → API → Service → DB → Public Website:**

```
+------------------+   +-------------------+   +------------------+   +---------------------+
| Admin Dashboard  |-->| Next.js API Route |-->|  Service Layer   |-->|  Supabase Postgres  |
| (Client Component)|   |   (Controller)    |   | (Business Logic) |   |    (Prisma ORM)     |
+------------------+   +-------------------+   +------------------+   +---------------------+
         ^                                                                      |
         |                                                                      |
         | (Authentication)                                                     V
         |                                                            +---------------------+
         +------------------------------------------------------------+  Public Website     |
                                                                      | (Next.js - SSG/ISR) |
                                                                      +---------------------+
```

**Data Flow Explanation:**
1.  **Admin Actions:** An administrator interacts with the **Admin Dashboard UI** (built with React/Next.js client components).
2.  **API Call:** These actions trigger API calls to **Next.js API Routes** (Route Handlers), which act as thin **controllers**.
3.  **Authentication & Authorization:** The API routes first verify the admin's session.
4.  **Service Layer:** If authenticated, the API route calls the appropriate function in the **Service Layer** (e.g., `createPost` in `post.service.ts`). This layer contains all core business logic.
5.  **Database Interaction:** The service layer uses **Prisma ORM** to interact with the **Supabase Postgres Database** for all CRUD operations.
6.  **Image Uploads:** For cover images, the client-side UI directly uploads to **Supabase Storage**. The resulting URL is then stored in the database via the API route and service layer.
7.  **Public Website Generation:** The **Public Website** (Next.js) fetches data from the database for static generation (SSG/ISR).

**Revalidation Logic:**
*   For public pages (e.g., blog posts, category listings), Next.js's App Router `fetch` function can be configured with a `revalidate` option (e.g., `fetch(..., { next: { revalidate: 60 } })`). This tells Next.js to re-fetch data for that page every 60 seconds (or other specified interval) and re-generate the static HTML in the background, serving stale data first, then fresh data on subsequent requests.
*   Alternatively, `revalidatePath` or `revalidateTag` can be used to explicitly trigger revalidation from an API route (e.g., after an admin publishes a post).

**Caching Strategy:**
*   **Next.js Data Cache:** Next.js automatically caches data fetched using the `fetch` API. This caching is crucial for SSG and ISR.
*   **CDN Caching:** When deployed to Vercel, static assets and generated pages benefit from global CDN caching, reducing latency.
*   **Browser Caching:** Standard HTTP caching headers are leveraged for client-side assets (JS, CSS, images).

## 🔹 Prisma Models Explanation

**Why we chose this structure:**
This schema design prioritizes clarity, performance, and flexibility. Each entity (User, Post, Category, Tag, View) is distinct, and relationships are explicitly defined to leverage Prisma's type-safety and query capabilities. The many-to-many relationships between `Post` and `Category`/`Tag` are handled naturally by Prisma. The `View` model allows for simple view counting without denormalizing `Post` data.

1.  **`User` Model:**
    *   Represents an administrator or author of blog posts.
    *   **Fields:**
        *   `id`: Unique identifier (CUID, auto-generated).
        *   `email`: User's email, must be unique (used for Supabase Auth).
        *   `name`: Optional name of the user.
        *   `posts`: Relation to `Post` model (one-to-many).
        *   `createdAt`: Timestamp for creation.
        *   `updatedAt`: Timestamp for last update.
    *   **Relations:** One-to-many with `Post` (a user can write many posts).

2.  **`Post` Model:**
    *   Represents a single blog post.
    *   **Fields:**
        *   `id`: Unique identifier (CUID, auto-generated).
        *   `title`: The title of the post.
        *   `slug`: A URL-friendly unique identifier derived from the title (e.g., "my-first-post").
        *   `content`: Rich text content of the post (JSON type, from Tiptap editor).
        *   `coverImage`: URL to the post's cover image (optional).
        *   `published`: Boolean indicating if the post is publicly visible.
        *   `author`: Relation to `User` model (many-to-one).
        *   `authorId`: Foreign key to `User.id`.
        *   `categories`: Relation to `Category` model (many-to-many).
        *   `tags`: Relation to `Tag` model (many-to-many).
        *   `views`: Relation to `View` model (one-to-many).
        *   `createdAt`: Timestamp for creation.
        *   `updatedAt`: Timestamp for last update.
    *   **Indexing:** `authorId` is indexed for efficient lookups.
    *   **Relations:**
        *   Many-to-one with `User` (many posts can have one author).
        *   Many-to-many with `Category` (a post can belong to many categories).
        *   Many-to-many with `Tag` (a post can have many tags).
        *   One-to-many with `View` (a post can have many views).

3.  **`Category` Model:**
    *   Represents a category for grouping posts.
    *   **Fields:**
        *   `id`: Unique identifier (CUID, auto-generated).
        *   `name`: Name of the category (unique).
        *   `slug`: URL-friendly unique identifier for the category.
        *   `posts`: Relation to `Post` model (many-to-many).
        *   `createdAt`: Timestamp for creation.
        *   `updatedAt`: Timestamp for last update.
    *   **Relations:** Many-to-many with `Post`.

4.  **`Tag` Model:**
    *   Represents a tag for posts.
    *   **Fields:**
        *   `id`: Unique identifier (CUID, auto-generated).
        *   `name`: Name of the tag (unique).
        *   `slug`: URL-friendly unique identifier for the tag.
        *   `posts`: Relation to `Post` model (many-to-many).
        *   `createdAt`: Timestamp for creation.
        *   `updatedAt`: Timestamp for last update.
    *   **Relations:** Many-to-many with `Post`.

5.  **`View` Model:**
    *   Records individual views for a post.
    *   **Fields:**
        *   `id`: Unique identifier (CUID, auto-generated).
        *   `post`: Relation to `Post` model (many-to-one).
        *   `postId`: Foreign key to `Post.id`.
        *   `count`: Integer, defaults to 1 for each view.
        *   `createdAt`: Timestamp for creation.
    *   **Indexing:** `postId` is indexed for efficient lookups.
    *   **Relations:** Many-to-one with `Post` (many views belong to one post).

## 🔹 API Routes Documentation

All API routes are protected by checking for a valid Supabase session. Unauthorized requests will receive a `401 Unauthorized` response.

**1. `/api/posts`**
*   **`GET /api/posts`**:
    *   **Description:** Retrieves all blog posts.
    *   **Permissions:** Admin only.
    *   **Response:** `200 OK`, array of `Post` objects.
    ```json
    [
      {
        "id": "clt...",
        "title": "My First Post",
        "slug": "my-first-post",
        "content": { ... Tiptap JSON ... },
        "coverImage": null,
        "published": true,
        "authorId": "user-id",
        "createdAt": "...",
        "updatedAt": "..."
      }
    ]
    ```
*   **`POST /api/posts`**:
    *   **Description:** Creates a new blog post.
    *   **Permissions:** Admin only.
    *   **Request Body:**
        ```json
        {
          "title": "New Blog Post Title",
          "content": { ... Tiptap JSON ... },
          "published": false,
          "categoryIds": ["category-id-1", "category-id-2"],
          "tagIds": ["tag-id-1"]
        }
        ```
    *   **Response:** `201 Created`, the newly created `Post` object.

**2. `/api/posts/[id]`**
*   **`GET /api/posts/[id]`**:
    *   **Description:** Retrieves a single blog post by ID.
    *   **Permissions:** Admin only.
    *   **Response:** `200 OK`, `Post` object (or `404 Not Found` if post doesn't exist).
*   **`PATCH /api/posts/[id]`**:
    *   **Description:** Updates an existing blog post by ID.
    *   **Permissions:** Admin only.
    *   **Request Body:** Partial `Post` object with fields to update.
    ```json
    {
      "title": "Updated Title",
      "published": true
    }
    ```
    *   **Response:** `200 OK`, the updated `Post` object.
*   **`DELETE /api/posts/[id]`**:
    *   **Description:** Deletes a blog post by ID.
    *   **Permissions:** Admin only.
    *   **Response:** `200 OK`, `{ "message": "Post deleted" }`.

**3. `/api/categories`**
*   **`GET /api/categories`**:
    *   **Description:** Retrieves all categories.
    *   **Permissions:** Public (used by admin, but no session check on purpose for public blog use in future).
    *   **Response:** `200 OK`, array of `Category` objects.
*   **`POST /api/categories`**:
    *   **Description:** Creates a new category.
    *   **Permissions:** Admin only.
    *   **Request Body:**
        ```json
        { "name": "Web Development" }
        ```
    *   **Response:** `201 Created`, the newly created `Category` object.

**4. `/api/categories/[id]`**
*   **`PATCH /api/categories/[id]`**:
    *   **Description:** Updates an existing category by ID.
    *   **Permissions:** Admin only.
    *   **Request Body:**
        ```json
        { "name": "Frontend Dev" }
        ```
    *   **Response:** `200 OK`, the updated `Category` object.
*   **`DELETE /api/categories/[id]`**:
    *   **Description:** Deletes a category by ID.
    *   **Permissions:** Admin only.
    *   **Response:** `200 OK`, `{ "message": "Category deleted" }`.

**5. `/api/tags`**
*   **`GET /api/tags`**:
    *   **Description:** Retrieves all tags.
    *   **Permissions:** Public (used by admin, but no session check on purpose for public blog use in future).
    *   **Response:** `200 OK`, array of `Tag` objects.
*   **`POST /api/tags`**:
    *   **Description:** Creates a new tag.
    *   **Permissions:** Admin only.
    *   **Request Body:**
        ```json
        { "name": "JavaScript" }
        ```
    *   **Response:** `201 Created`, the newly created `Tag` object.

**6. `/api/tags/[id]`**
*   **`PATCH /api/tags/[id]`**:
    *   **Description:** Updates an existing tag by ID.
    *   **Permissions:** Admin only.
    *   **Request Body:**
        ```json
        { "name": "React.js" }
        ```
    *   **Response:** `200 OK`, the updated `Tag` object.
*   **`DELETE /api/tags/[id]`**:
    *   **Description:** Deletes a tag by ID.
    *   **Permissions:** Admin only.
    *   **Response:** `200 OK`, `{ "message": "Tag deleted" }`.

## 🔹 Admin Dashboard Workflow

**How to Create, Edit, and Delete Posts:**

1.  **Login:** Navigate to `/login` and enter your email. A magic link will be sent to your inbox. Click the link to log in and be redirected to the admin dashboard.
2.  **Navigate to Posts:** From the admin sidebar, click on "Posts".
3.  **Create New Post:**
    *   Click the "New Post" button.
    *   Fill in the `Title`.
    *   Use the rich text editor to write your `Content`.
    *   Select one or more `Categories` and `Tags` using the dropdown multi-selects.
    *   Toggle the `Publish` switch to make the post live immediately or save as a draft.
    *   Click "Save Post".
4.  **Edit Existing Post:**
    *   On the "Posts" listing page, locate the post you wish to edit.
    *   Click the "..." (More options) icon next to the post and select "Edit".
    *   Modify any fields (title, content, categories, tags, published status).
    *   Click "Save Post".
5.  **Delete Post:**
    *   On the "Posts" listing page, locate the post you wish to delete.
    *   Click the "..." (More options) icon next to the post and select "Delete".
    *   Confirm the deletion (no confirmation dialog currently, this is a planned improvement).

**How Image Uploads Work:**
Currently, image uploads are not fully implemented. The `PostForm` has a `coverImage` field, but the actual upload functionality to Supabase Storage needs to be added.

**Proposed Image Upload Workflow (Future Implementation):**
1.  **Client-side Selection:** User selects an image file from their local machine.
2.  **Supabase Storage Upload:** The client-side code (`PostForm`) sends the image file directly to Supabase Storage using the `@supabase/supabase-js` client library. This upload should be authenticated and potentially authorized by a Supabase Storage policy.
3.  **Get Public URL:** Upon successful upload, Supabase Storage returns a public URL for the image.
4.  **Store URL in Database:** This public URL is then included in the `coverImage` field when the post data is submitted to the `/api/posts` API route, which stores it in the Postgres database via Prisma.

## 🔹 Developer Notes

**Naming Conventions:**
*   **Files/Folders:** `kebab-case` (e.g., `my-component.tsx`, `api/posts`).
*   **React Components:** `PascalCase` (e.g., `PostForm`, `TiptapEditor`).
*   **Variables/Functions:** `camelCase` (e.g., `fetchPosts`, `newCategoryName`).
*   **Prisma Models:** `PascalCase` (singular, e.g., `Post`, `Category`).
*   **Database Fields:** `camelCase` in Prisma schema, but Postgres columns will typically be `snake_case` by Prisma's convention (e.g., `authorId` -> `author_id`).
*   **Environment Variables:** `SCREAMING_SNAKE_CASE` (e.g., `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`).

**Folder Naming Rules:**
*   `src/app/(admin)`: Grouped routes for the admin dashboard. The `(admin)` is a route group that does not affect the URL path.
*   `src/app/(blog)`: Grouped routes for the public blog.
*   `src/app/api`: Next.js Route Handlers for API endpoints (Controllers).
*   `src/services`: Backend business logic (Service Layer).
*   `src/components/ui`: Shadcn UI components.
*   `src/components/admin`: Custom components specific to the admin dashboard.
*   `src/components/blog`: Custom components specific to the public blog.
*   `src/lib`: Utility functions, Prisma client, Supabase client.
*   `prisma`: Prisma schema and migration files.
*   `public`: Static assets.

**How to Extend the System:**
*   **New Features:**
    1.  Add new business logic to the appropriate file in the `src/services` directory.
    2.  Create new API routes in `src/app/api` that act as controllers, calling your new service functions.
    3.  Build new pages/components in the `src/app` and `src/components` directories to consume the new API routes.
    4.  Update the Prisma schema if new data models are needed and run `npx prisma migrate dev`.
*   **UI Components:** Use `npx shadcn@latest add <component-name>` to add new UI components.
*   **Rich Text Editor:** Extend Tiptap with more extensions (e.g., images, links, tables) by importing and adding them to the `extensions` array in `Editor.tsx`.
*   **Supabase Features:** Integrate more Supabase services (e.g., Realtime for live updates, Edge Functions for serverless logic).

**Future Improvements:**
*   **Image Upload:** Implement robust image upload to Supabase Storage with previews and error handling.
*   **Rich Text Editor Enhancements:** Add more Tiptap features (image embedding, links, tables, code blocks).
*   **SEO Optimization:** More granular SEO controls (meta descriptions, keywords, canonical URLs).
*   **Search:** Implement advanced search capabilities using Postgres full-text search or a dedicated search service.
*   **Admin User Management:** Allow admins to manage other admin users (roles/permissions).
*   **Comments:** Add a commenting system for public posts.
*   **Deployment CI/CD:** Set up automated deployments with Vercel and Supabase.
*   **Testing:** Implement unit, integration, and end-to-end tests.
*   **Accessibility:** Further improve accessibility for all users.
*   **Frontend Validation:** More comprehensive client-side validation for forms.

**Warnings/Pitfalls:**
*   **Environment Variables:** Always ensure sensitive information is kept in `.env` and not committed to version control.
*   **Authentication:** Properly secure API routes and storage buckets with appropriate policies.
*   **Data Consistency:** Be mindful of data relationships when deleting entries (e.g., deleting a category with associated posts). Prisma's cascade deletes can help but should be used carefully.
*   **Next.js Caching:** Understand how `fetch` caching and `revalidate` options work in Next.js App Router to avoid stale data issues.
*   **Tiptap JSON vs HTML:** Consistently use JSON for storing rich text content in the database and convert to HTML only for display or SEO purposes.
*   **Supabase Row Level Security (RLS):** For production, implement RLS policies on your Supabase tables to ensure users only access data they are authorized to see.

## 🔹 Deployment Notes

**Required Environment Variables:**
*   `DATABASE_URL`: The connection string to your Supabase Postgres database.
*   `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase Project URL (found in Project Settings -> API).
*   `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase Project Anon Key (found in Project Settings -> API).

**Supabase Configuration:**
1.  **Create Project:** Create a new project on [Supabase](https://app.supabase.com/).
2.  **Database Password:** Note your database password.
3.  **Get API Keys:** Go to Project Settings > API to find `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4.  **Enable Email Auth:** In Supabase, go to Authentication > Providers and enable "Email" sign-in.
5.  **Set up Redirect URL:** In Supabase Authentication settings, add `YOUR_VERCEL_APP_URL/auth/callback` to the redirect URLs list.
6.  **Storage Buckets:** If implementing image uploads, create a new storage bucket (e.g., `blog-images`) and configure RLS policies for it.

**How to Push DB Schema (Migrations):**
1.  **Install Prisma CLI:** Ensure `prisma` is installed as a dev dependency (`npm install -D prisma`).
2.  **Configure `DATABASE_URL`:** Set the `DATABASE_URL` in your local `.env` file to point to your Supabase Postgres database.
3.  **Generate Migration:** Run `npx prisma migrate dev --name init` (for the initial migration) or `npx prisma migrate dev --name <migration-name>` for subsequent changes. This will create a migration file and apply it to your database.
4.  **Push to Prod:** For production deployments, use `npx prisma migrate deploy` in your CI/CD pipeline.

**What to Do if DB Sleeps (Supabase Free Tier):**
*   Supabase free tier projects may "sleep" after a period of inactivity. This means your database takes a few seconds to wake up on the first request.
*   **Solution:** Regularly access your database (e.g., set up a simple cron job or use a monitoring tool that pings your API endpoint periodically) to keep it awake. Upgrading to a paid tier also resolves this.

**Migrating to Paid Tier Later:**
*   Supabase offers seamless upgrades from the free tier to various paid plans directly through their dashboard. Your data and configuration will be preserved. Consider upgrading as your traffic and data needs grow to ensure performance and avoid database sleeping.

## 🔹 “Things to Remember” Section

*   **How posts are formatted:** Posts are stored in the database as JSON (Tiptap editor output), not raw HTML. This allows for flexible rendering and future-proofing.
*   **How images are uploaded:** Currently not implemented, but the plan is direct client-to-Supabase Storage upload, storing the public URL in the `coverImage` field of the `Post` model.
*   **How tags/categories are linked:** `Post`s have a many-to-many relationship with `Category` and `Tag` models. This is handled by Prisma's implicit many-to-many relation tables.
*   **How routes are structured:**
    *   Public blog: `/`, `/post/[slug]`, `/category/[slug]`, `/tag/[slug]`.
    *   Admin dashboard: `/admin/dashboard`, `/admin/posts`, `/admin/posts/new`, `/admin/posts/[id]/edit`, `/admin/categories`, `/admin/tags`.
    *   API routes: `/api/posts`, `/api/posts/[id]`, `/api/categories`, `/api/categories/[id]`, `/api/tags`, `/api/tags/[id]`.
    *   Auth: `/login` (for email input), `/auth/callback` (for Supabase redirect).
*   **How admin auth works:** Uses Supabase Auth with email magic links. Middleware (`middleware.ts`) protects all `/admin` routes, redirecting unauthenticated users to `/login`.
*   **How caching/revalidation works:** Next.js App Router's `fetch` caching with `revalidate` options is used for public pages to ensure fast load times and fresh content. `generateStaticParams` is used for SSG.
