export const API = process.env.NEXT_PUBLIC_API_URL;

export const errorMessage = (error: any) =>
  error?.response?.data?.message || "Something went wrong";
