# FormFlow 📄

A full-stack document processor that extracts text from uploaded PDFs and images using OCR.

## Tech Stack

- **Frontend:** Next.js 14, TypeScript, Tailwind CSS
- **Backend:** Express.js, TypeScript, Tesseract.js, pdf-parse

## Project Structure

\```
FormFlow/
├── backend/ ← Express.js API (runs on port 4000)
└── frontend/ ← Next.js app (runs on port 3000)
\```

## Getting Started

### 1. Clone the repository

\```bash
git clone https://github.com/YOUR_USERNAME/formflow.git
cd formflow
\```

### 2. Start the Backend

\```bash
cd backend
npm install
npm run dev
\```

### 3. Start the Frontend

\```bash
cd frontend
npm install
npm run dev
\```

### 4. Open the app

Visit [http://localhost:3000](http://localhost:3000)

## API Endpoints

| Method | Endpoint      | Description                                              |
| ------ | ------------- | -------------------------------------------------------- |
| POST   | `/api/upload` | Upload file + user details, returns extracted text & age |

## Features

- Upload PDF or image files
- OCR text extraction via Tesseract.js
- PDF text extraction via pdf-parse
- Age calculation from date of birth
- Input validation on both frontend and backend
