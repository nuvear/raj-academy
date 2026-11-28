export {};

declare global {
  interface Window {
    __ACADEMY_CONFIG__?: {
      firebase?: {
        apiKey: string;
        authDomain: string;
        projectId: string;
        appId: string;
      };
      basePath?: string;
    };
  }
}
