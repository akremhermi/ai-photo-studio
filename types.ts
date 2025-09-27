export interface EditedImageResult {
  imageDataUrl: string | null;
  textResponse: string | null;
  mimeType: string | null;
}

export interface Filter {
  name: string;
  css: string;
}
