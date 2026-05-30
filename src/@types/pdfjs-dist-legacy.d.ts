declare module "pdfjs-dist/legacy/build/pdf" {
  export const getDocument: (src: {
    data: Uint8Array | Buffer | ArrayBuffer;
  }) => {
    promise: Promise<{
      numPages: number;
      getPage(pageNumber: number): Promise<{
        getTextContent(): Promise<{
          items: Array<{ str?: string }>;
        }>;
      }>;
    }>;
  };
}
