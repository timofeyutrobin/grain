export type OutputFormat = 'image/png' | 'image/jpeg';

export interface ExportParameters {
    outputFormat: OutputFormat;
}

export function getImageBlob(
    canvas: OffscreenCanvas,
    outputFormat: OutputFormat,
): Promise<Blob> {
    return canvas.convertToBlob({
        type: outputFormat,
        quality: outputFormat === 'image/jpeg' ? 0.95 : undefined,
    });
}

export function getImageBitmap(canvas: OffscreenCanvas): ImageBitmap {
    return canvas.transferToImageBitmap();
}
