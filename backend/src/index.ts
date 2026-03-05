import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import multer from "multer";
import Tesseract from "tesseract.js";
import pdfParse from "pdf-parse";
import path from "path";


//  CREATE THE EXPRESS APP

// Think of `app` as your server. Every request from the frontend comes here.
const app = express();
const PORT = 4000;


//  MIDDLEWARE

// Middleware is code that runs on EVERY request before it hits your route handler.

// cors() allows your frontend (running on port 3000) to talk to this backend (port 4000).
// Without this, browsers would block the request as a security measure.
app.use(cors({ origin: "http://localhost:3000" }));

// Allows Express to parse incoming JSON request bodies
app.use(express.json());


//  FILE UPLOAD CONFIGURATION (MULTER)

// Multer handles file uploads. `memoryStorage` keeps the file in RAM (as a Buffer)
// instead of saving it to disk. A Buffer is basically raw bytes in memory.
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max file size
  fileFilter: (
    _req: Request,
    file: Express.Multer.File,
    cb: multer.FileFilterCallback
  ) => {
    // Only allow PDF files and common image formats
    const allowedMimeTypes = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/tiff",
      "image/bmp",
      "image/webp",
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true); // Accept the file
    } else {
      cb(new Error("Invalid file type. Only PDF and images are allowed."));
    }
  },
});


//  CALCULATE AGE

// Takes a date string like "1990-05-15" and returns how old the person is today.
function calculateAge(dateOfBirth: string): number {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);

  // Basic validation: if the date is invalid, throw an error
  if (isNaN(birthDate.getTime())) {
    throw new Error("Invalid date of birth format.");
  }

  let age = today.getFullYear() - birthDate.getFullYear();

  // This is the tricky part: if the person's birthday hasn't happened yet
  // THIS year, subtract 1 from the age.
  // e.g. today is March 2026 and birthday is December 1990 → age is still 35, not 36
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  if (age < 0 || age > 150) {
    throw new Error("Date of birth is out of a valid range.");
  }

  return age;
}


//  HELPER: EXTRACT TEXT FROM FILE

// This function looks at the file type and uses the right tool:
// - PDF → pdf-parse library
// - Image → Tesseract.js (OCR = Optical Character Recognition)
async function extractText(file: Express.Multer.File): Promise<string> {
  const isPdf = file.mimetype === "application/pdf";

  if (isPdf) {
    // pdf-parse reads the PDF's text layer directly.
    // `file.buffer` is the raw bytes of the uploaded file (because we used memoryStorage).
    const data = await pdfParse(file.buffer);
    return data.text.trim();
  } else {
    // Tesseract.js performs OCR — it "reads" the image like a human would.
    // It looks at the pixels and tries to identify letters and words.
    const result = await Tesseract.recognize(
      file.buffer,
      "eng", // Language: English
      {
        // Logger can be uncommented to see progress in terminal:
        // logger: (m) => console.log(m),
      }
    );
    return result.data.text.trim();
  }
}


//  INPUT VALIDATION HELPER

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

function validateInputs(
  firstName: unknown,
  lastName: unknown,
  dateOfBirth: unknown,
  file: Express.Multer.File | undefined
): ValidationResult {
  const errors: string[] = [];

  // Check first name
  if (!firstName || typeof firstName !== "string" || firstName.trim() === "") {
    errors.push("First name is required.");
  } else if (firstName.trim().length < 2) {
    errors.push("First name must be at least 2 characters.");
  } else if (!/^[a-zA-Z\s'-]+$/.test(firstName.trim())) {
    errors.push("First name can only contain letters, spaces, hyphens, and apostrophes.");
  }

  // Check last name
  if (!lastName || typeof lastName !== "string" || lastName.trim() === "") {
    errors.push("Last name is required.");
  } else if (lastName.trim().length < 2) {
    errors.push("Last name must be at least 2 characters.");
  } else if (!/^[a-zA-Z\s'-]+$/.test(lastName.trim())) {
    errors.push("Last name can only contain letters, spaces, hyphens, and apostrophes.");
  }

  // Check date of birth
  if (!dateOfBirth || typeof dateOfBirth !== "string") {
    errors.push("Date of birth is required.");
  } else {
    const date = new Date(dateOfBirth);
    if (isNaN(date.getTime())) {
      errors.push("Date of birth must be a valid date.");
    } else if (date > new Date()) {
      errors.push("Date of birth cannot be in the future.");
    }
  }

  // Check file
  if (!file) {
    errors.push("A file (PDF or image) is required.");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}


//  THE MAIN ROUTE: POST /api/upload

// `upload.single("file")` is middleware that extracts the uploaded file
// from the multipart/form-data request and puts it on `req.file`.
app.post(
  "/api/upload",
  upload.single("file"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      // Destructure the text fields from the form body
      const { firstName, lastName, dateOfBirth } = req.body;
      const file = req.file; // The uploaded file (or undefined if none)

      //  VALIDATION 
      const validation = validateInputs(firstName, lastName, dateOfBirth, file);
      if (!validation.isValid) {
        res.status(400).json({
          success: false,
          errors: validation.errors,
        });
        return;
      }

      // PROCESSING 
      // At this point all inputs are valid, so we can safely proceed.
      const trimmedFirst = (firstName as string).trim();
      const trimmedLast = (lastName as string).trim();

      // Capitalize helper: "john" → "John"
      const capitalize = (s: string) =>
        s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

      const fullName = `${capitalize(trimmedFirst)} ${capitalize(trimmedLast)}`;
      const age = calculateAge(dateOfBirth as string);

      // Extract text from the file (this can take a few seconds for OCR)
      const rawText = await extractText(file!);

      //  RESPONSE 
      res.status(200).json({
        success: true,
        data: {
          fullName,
          age,
          rawText: rawText || "No text could be extracted from this file.",
        },
      });
    } catch (error) {
      // Catch any unexpected errors and return a friendly message
      const message =
        error instanceof Error ? error.message : "An unexpected error occurred.";
      res.status(500).json({
        success: false,
        errors: [message],
      });
    }
  }
);


// 8. GLOBAL ERROR HANDLER (for multer errors )

// If multer rejects a file (wrong type, too large), this catches it.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(400).json({
    success: false,
    errors: [err.message],
  });
});
