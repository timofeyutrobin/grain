import { getLut } from '@/lib/lutService';
import {
    ExportParameters,
    getImageBitmap,
    getImageBlob,
} from '@/lib/rendering/main/imageExport';
import { RenderPipeline } from '@/lib/rendering/main/RenderPipeline';
import { RenderParameters } from '@/lib/rendering/main/types';
import {
    databaseWrapper,
    DatabaseWrapper,
    openDatabase,
} from '@/lib/storage/db';

export type RenderWorkerRequest =
    | {
          type: 'create';
      }
    | {
          type: 'setImage';
          image: ImageBitmap;
      }
    | {
          type: 'render';
          params: RenderParameters;
          exportParameters: ExportParameters;
      };

export type RenderWorkerResponse =
    | {
          type: 'ready';
          blob: Blob;
          imageBitmap: ImageBitmap;
      }
    | {
          type: 'error';
          error: unknown;
      };

export interface RendererWorker extends Omit<
    Worker,
    'postMessage' | 'onmessage' | 'addEventListener' | 'removeEventListener'
> {
    postMessage(message: RenderWorkerRequest, transfer?: Transferable[]): void;
    onmessage:
        | ((this: Worker, ev: MessageEvent<RenderWorkerRequest>) => any)
        | null;
    addEventListener<T extends RenderWorkerRequest | RenderWorkerResponse>(
        type: 'message',
        listener: (this: RendererWorker, ev: MessageEvent<T>) => any,
        options?: boolean | AddEventListenerOptions,
    ): void;
    removeEventListener<T extends RenderWorkerRequest | RenderWorkerResponse>(
        type: 'message',
        listener: (this: RendererWorker, ev: MessageEvent<T>) => any,
        options?: boolean | EventListenerOptions,
    ): void;
}

const ctx = self as unknown as RendererWorker;

let renderer: RenderPipeline | null = null;

// Промежуточный OffscreenCanvas используется из-за того, что Chromium браузеры
// игнорируют EXIF метаданные об ориентации изображения в методе createImageBitmap,
// при использовании свойств sx, sy, sw, sh (кроп изображения).
// Из-за этого разбиение изображения на тайлы внутри RenderPipeline может быть кривым.
// https://issues.chromium.org/issues/40773069
// Созданный нами OffscreenCanvas отрисовывает исходное изображение через OffscreenCanvasRenderingContext2D.drawImage(),
// а затем передается как аргумент в RenderPipeline.render().
// В таком случае RenderPipeline.renderTiles() выдает предсказуемый результат.
const sourceCanvas: OffscreenCanvas = new OffscreenCanvas(0, 0);
const sourceCanvasCtx: OffscreenCanvasRenderingContext2D | null =
    sourceCanvas.getContext('2d');

let database: DatabaseWrapper | null = null;

ctx.addEventListener<RenderWorkerRequest>('message', async (event) => {
    switch (event.data.type) {
        case 'create': {
            if (renderer) {
                break;
            }
            openDatabase((db) => {
                database = databaseWrapper(db);
                renderer = new RenderPipeline();
            });
            break;
        }
        case 'setImage': {
            if (!renderer || !sourceCanvasCtx) {
                break;
            }
            const image = event.data.image;
            sourceCanvas.width = image.width;
            sourceCanvas.height = image.height;
            sourceCanvasCtx.clearRect(
                0,
                0,
                sourceCanvas.width,
                sourceCanvas.height,
            );
            sourceCanvasCtx.drawImage(image, 0, 0);
            image.close();
            break;
        }
        case 'render': {
            if (!renderer || !sourceCanvas) {
                break;
            }
            let imageBitmap: ImageBitmap | null = null;
            let lut: ImageBitmap | null = null;
            try {
                lut = await getLut(database, event.data.params.color.lutUrl);
                await renderer.render(sourceCanvas, lut, event.data.params);
                const blob = await getImageBlob(
                    renderer.canvas,
                    event.data.exportParameters.outputFormat,
                );
                imageBitmap = getImageBitmap(renderer.canvas);
                postMessage(
                    { type: 'ready', blob, imageBitmap },
                    { transfer: [imageBitmap] },
                );
            } catch (error) {
                imageBitmap?.close();
                postMessage({ type: 'error', error });
            } finally {
                lut?.close();
            }

            break;
        }
        default: {
            throw new SyntaxError(
                'Unknown message type passed to rendererWorker.',
            );
        }
    }
});
