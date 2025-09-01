declare global {
  interface Window {
    gapi: {
      load: (api: string, callback: () => void) => void;
      auth2: {
        init: (options: { client_id: string }) => void;
      };
    };
  }
}

export {};