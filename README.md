# Global Trend - Task Management Application

A modern, professional, and minimalist Task Management application built as part of a Full Stack Developer Technical Assignment. This application allows users to efficiently manage their daily tasks with a clean UI and a robust backend.

## Features

### Core Requirements
- **Task Management (CRUD)**: Create, View, Update, and Delete tasks seamlessly.
- **Task Status toggle**: Easily mark tasks as completed or incomplete.
- **Real-time UI Updates**: Optimized task list state management for a smooth user experience (no "hard refreshes").
- **Robust API**: A clean RESTful API with validation using Zod.
- **Loading & Error States**: Comprehensive handling of asynchronous operations with user-friendly feedback.

### Optional Bonuses & Refinements
- **Search & Filtering**: Filter tasks based on their completion status.
- **Task Editing**: Edit existing task titles directly from the interface.
- **Data Persistence**: Full persistence using MongoDB.
- **Containerization**: Ready-to-use Docker environment for easy deployment.
- **Comprehensive Testing**: Unit and integration tests using Jest and React Testing Library.
- **Modern UI/UX**: Professional minimalist design with a neutral color palette, focusing on accessibility and readability.
- **Code Quality**: Strict linting and formatting using Biome to ensure high code standards.

## Tech Stack

- **Frontend**: [Next.js](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [Tailwind CSS 4](https://tailwindcss.com/)
- **Backend**: Next.js API Routes (Node.js)
- **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- **Validation**: [Zod](https://zod.dev/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/)
- **Tooling**: [Biome](https://biomejs.dev/) (Linting & Formatting), [Jest](https://jestjs.io/) (Testing), [Axios](https://axios-http.com/) (HTTP Client)
- **Notifications**: [React Hot Toast](https://react-hot-toast.com/)

## Getting Started

### Prerequisites
- Node.js (v18 or later)
- MongoDB instance (Local or Atlas)
- Docker (optional, for containerized setup)

### Environment Setup
1. Clone the repository.
2. Create a `.env` file in the root directory and add the following variables:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   NEXTAUTH_SECRET=your_nextauth_secret
   NEXTAUTH_URL=http://localhost:3000
   ```

### Installation
```bash
npm install
```

### Running Locally
To start the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Running with Docker
If you prefer using Docker:
```bash
docker-compose up --build
```

### Running Tests
```bash
npm test
```

## API Endpoints

The backend exposes the following REST API endpoints:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks` | Fetch all tasks |
| `POST` | `/api/tasks` | Create a new task |
| `PATCH` | `/api/tasks/:id` | Update a task compliation status|
| `PATCH` | `/api/tasks/updateTitle/:id` | Update a task title|
| `DELETE` | `/api/tasks/:id` | Delete a task |

## Assumptions & Trade-offs
- **Design Priority**: Transitioned from vibrant graphics to a professional, minimalist aesthetic to prioritize clarity and accessibility.
- **Tech Choice**: Used Biome over ESLint/Prettier for significantly faster performance and integrated rule sets.
- **State Management**: Implemented local state updates for task mutations to provide a faster, more responsive user experience compared to re-fetching the entire list.
- **Validation**: Leveraged Zod for schema validation on both the client and server to ensure data integrity.

---

