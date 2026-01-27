# HRMS Lite Frontend

A professional React application for managing employees and attendance records.

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Routing**: React Router DOM

## Setup Instructions

### Prerequisites
- Node.js 16+ and npm/yarn

### Installation

1. Navigate to the frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```bash
cp .env.example .env
```

Update the `VITE_API_URL` to point to your backend:
```
VITE_API_URL=http://localhost:8000/api
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` folder, ready for deployment.

## Project Structure

```
src/
├── components/        # Reusable React components
├── pages/            # Page components
├── services/         # API and utility services
├── App.jsx          # Main App component
├── main.jsx         # Entry point
└── index.css        # Global styles
```

## Features

- Employee Management (Add, View, Delete)
- Attendance Tracking (Mark and View)
- Dashboard with Statistics
- Date-based Attendance Filtering
- Employee Performance Statistics
- Responsive Design
- Error Handling with User Feedback
- Loading States

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## Environment Variables

- `VITE_API_URL` - Backend API base URL (default: http://localhost:8000/api)

## API Integration

The frontend communicates with the FastAPI backend through RESTful APIs. All API calls are made through the Axios client defined in `src/services/api.js`.
