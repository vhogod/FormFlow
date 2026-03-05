// This is what the backend sends back on SUCCESS
export interface ApiSuccessResponse {
  success: true;
  data: {
    fullName: string;
    age: number;
    rawText: string;
  };
}

// This is what the backend sends back on FAILURE
export interface ApiErrorResponse {
  success: false;
  errors: string[];
}

// A union type — the response is EITHER a success OR an error
export type ApiResponse = ApiSuccessResponse | ApiErrorResponse;

// The data we store in sessionStorage to pass between pages
export interface ResultData {
  fullName: string;
  age: number;
  rawText: string;
}