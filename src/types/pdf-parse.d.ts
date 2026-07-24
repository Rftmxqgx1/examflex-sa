declare module "pdf-parse" {
  interface PdfParseResult {
    text: string;
    numpages: number;
    numrender: number;
    info: any;
    metadata: any;
    version: string;
  }
  function pdfParse(
    data: Buffer | Uint8Array | NodeJS.ReadableStream,
    options?: { max?: number; version?: string },
  ): Promise<PdfParseResult>;
  export default pdfParse;
}
