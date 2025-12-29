declare global {
  namespace NodeJS {
    interface ProcessEnv {
      API_KEY: string;
      NODE_ENV: 'development' | 'production';
    }
  }
}

// This export is necessary to mark the file as a module
export {};