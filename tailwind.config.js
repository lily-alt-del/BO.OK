/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      spacing: {
        30: '7.5rem',      
        50: '12.5rem',     
        65: '16.25rem',    
        160: '40rem',      
        165: '41.25rem',   
      },
    },
  },
  plugins: [],
};
