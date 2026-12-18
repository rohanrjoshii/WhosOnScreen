/**
 * WhosOnScreen – SCRFD Face Detector (ONNX Runtime Web)
 *
 * Runs the SCRFD-500M model to detect faces in a video frame.
 * Returns bounding boxes, confidence scores, and 5-point landmarks
 * (left eye, right eye, nose tip, left mouth corner, right mouth corner).
 *
 * Model: SCRFD-500M (~2.5MB ONNX) — lightweight face detector. Verify the
 * upstream model license before redistributing the binary.
 * Runtime: onnxruntime-web (WASM backend).
 *
 * Designed to run inside the offscreen document (has canvas + DOM access).
 */

let session = null;
let ort = null;
let initPromise = null;
let inferQueue = Promise.resolve();

const DEFAULT_MAX_DIM = 384;
const SCORE_THRESHOLD = 0.3;
const NMS_THRESHOLD = 0.45;
const INV_128 = 1 / 128.0;

let inferCanvas = null;
let inferCtx = null;
let tempCanvas = null;
let tempCtx = null;
const tensorBufferCache = new Map();

function getInferCanvas(w, h) {
  if (!inferCanvas) {
    inferCanvas = document.createElement('canvas');
    inferCtx = inferCanvas.getContext('2d', { willReadFrequently: true });
  }
  if (inferCanvas.width !== w || inferCanvas.height !== h) {
    inferCanvas.width = w;
    inferCanvas.height = h;
  }
  return inferCtx;
}

function getTempCanvas(w, h) {
  if (!tempCanvas) {
    tempCanvas = document.createElement('canvas');
    tempCtx = tempCanvas.getContext('2d', { willReadFrequently: true });
  }
  if (tempCanvas.width !== w || tempCanvas.height !== h) {
    tempCanvas.width = w;
    tempCanvas.height = h;
  }
  return { canvas: tempCanvas, ctx: tempCtx };
}

function getTensorBuffer(size) {
  let buf = tensorBufferCache.get(size);
  if (!buf) {
    buf = new Float32Array(size);
    if (tensorBufferCache.size > 6) tensorBufferCache.clear();
    tensorBufferCache.set(size, buf);
  }
  return buf;
}

function enqueueInference(fn) {
  const run = inferQueue.then(fn, fn);
  inferQueue = run.catch(() => {});
  return run;
}

/**
 * Initialize the ONNX session (called once, kept alive).
 */
export async function initDetector() {
  if (session) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    ort = await import('onnxruntime-web/wasm');

    // Use WASM backend (universally supported, no GPU required)
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.simd = true;
    ort.env.wasm.wasmPaths = chrome.runtime.getURL('');

    const modelUrl = chrome.runtime.getURL('models/scrfd_500m.onnx');
    session = await ort.InferenceSession.create(modelUrl, {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    });
  })();

  try {
    await initPromise;
  } finally {
    initPromise = null;
  }
}

/**
 * Detect faces in an image using aspect-matched multiple-of-32 inference sizing.
 *
 * @param {ImageData|HTMLCanvasElement} input - The image to detect faces in
 * @param {number} originalWidth - Original image width (for coordinate scaling)
 * @param {number} originalHeight - Original image height (for coordinate scaling)
 * @param {{ maxDim?: number }} [options] - Inference options (default maxDim 384)
 * @returns {Promise<Array<{ bbox: number[], score: number, landmarks: number[][] }>>}
 */
export async function detectFaces(input, originalWidth, originalHeight, options = {}) {
  if (!session) await initDetector();
  if (!(input instanceof HTMLCanvasElement) && !(input instanceof ImageData)) {
    throw new Error('detectFaces: input must be ImageData or HTMLCanvasElement');
  }

  const maxDim = options.maxDim || DEFAULT_MAX_DIM;

  // Serialize shared canvas, tensor buffer, and ORT session access end-to-end
  return enqueueInference(async () => {
    let drawSource;
    let srcW;
    let srcH;

    if (input instanceof HTMLCanvasElement) {
      drawSource = input;
      srcW = input.width;
      srcH = input.height;
    } else {
      const tmp = getTempCanvas(input.width, input.height);
      tmp.ctx.putImageData(input, 0, 0);
      drawSource = tmp.canvas;
      srcW = input.width;
      srcH = input.height;
    }

    const scale = Math.min(maxDim / srcW, maxDim / srcH);
    const scaledW = Math.max(1, Math.round(srcW * scale));
    const scaledH = Math.max(1, Math.round(srcH * scale));
    const inferW = Math.max(128, Math.ceil(scaledW / 32) * 32);
    const inferH = Math.max(128, Math.ceil(scaledH / 32) * 32);
    const padX = (inferW - scaledW) * 0.5;
    const padY = (inferH - scaledH) * 0.5;

    const resizedCtx = getInferCanvas(inferW, inferH);
    resizedCtx.fillStyle = '#000';
    resizedCtx.fillRect(0, 0, inferW, inferH);
    resizedCtx.drawImage(drawSource, padX, padY, scaledW, scaledH);

    const pixels = resizedCtx.getImageData(0, 0, inferW, inferH).data;
    const channelSize = inferW * inferH;
    const inputArray = getTensorBuffer(3 * channelSize);

    for (let i = 0; i < channelSize; i++) {
      const pi = i << 2;
      inputArray[i] = (pixels[pi] - 127.5) * INV_128;
      inputArray[channelSize + i] = (pixels[pi + 1] - 127.5) * INV_128;
      inputArray[2 * channelSize + i] = (pixels[pi + 2] - 127.5) * INV_128;
    }

    const inputTensor = new ort.Tensor('float32', inputArray, [1, 3, inferH, inferW]);
    const results = await session.run({ [session.inputNames[0]]: inputTensor });

    const detections = parseSCRFDOutputs(
      results,
      scale,
      padX,
      padY,
      originalWidth,
      originalHeight,
      inferW,
      inferH
    );

    const finalDetections = nms(detections, NMS_THRESHOLD);
    console.log(
      `[wos:detector] SCRFD detected ${finalDetections.length} face(s) in frame (${originalWidth}×${originalHeight} @ ${inferW}×${inferH}): ` +
      (finalDetections.map(f => `score=${f.score.toFixed(2)} [${f.bbox.map(Math.round).join(',')}]`).join('; ') || 'no faces')
    );

    return finalDetections;
  });
}

/**
 * Parse SCRFD-500M model outputs into detections.
 */
function parseSCRFDOutputs(outputs, scale, padX, padY, origW, origH, inferW, inferH) {
  const strides = [8, 16, 32];
  const detections = [];
  const outputNames = Object.keys(outputs);

  for (let si = 0; si < strides.length; si++) {
    const stride = strides[si];
    const featH = Math.ceil(inferH / stride);
    const featW = Math.ceil(inferW / stride);

    // Find the score, bbox, and kps tensors for this stride
    let scoreData, bboxData, kpsData;

    if (outputNames.length === 9) {
      // Named outputs: try common naming patterns
      const scoreKey = outputNames.find(n => n.includes('score') && n.includes(String(stride))) ||
                       outputNames[si * 3];
      const bboxKey = outputNames.find(n => n.includes('bbox') && n.includes(String(stride))) ||
                      outputNames[si * 3 + 1];
      const kpsKey = outputNames.find(n => n.includes('kps') && n.includes(String(stride))) ||
                     outputNames[si * 3 + 2];

      scoreData = outputs[scoreKey]?.data;
      bboxData = outputs[bboxKey]?.data;
      kpsData = outputs[kpsKey]?.data;
    } else if (outputNames.length >= 6) {
      // Fallback: outputs ordered by stride index
      scoreData = outputs[outputNames[si]]?.data;
      bboxData = outputs[outputNames[si + strides.length]]?.data;
      kpsData = outputNames.length >= 9
        ? outputs[outputNames[si + strides.length * 2]]?.data
        : null;
    }

    if (!scoreData || !bboxData) continue;

    const numAnchors = scoreData.length / (featH * featW);

    for (let h = 0; h < featH; h++) {
      for (let w = 0; w < featW; w++) {
        for (let a = 0; a < numAnchors; a++) {
          const idx = (h * featW + w) * numAnchors + a;
          const score = scoreData[idx];

          if (score < SCORE_THRESHOLD) continue;

          const anchorX = (w + 0.5) * stride;
          const anchorY = (h + 0.5) * stride;

          // Decode bbox (distance from anchor)
          const bboxIdx = idx * 4;
          const x1 = anchorX - bboxData[bboxIdx] * stride;
          const y1 = anchorY - bboxData[bboxIdx + 1] * stride;
          const x2 = anchorX + bboxData[bboxIdx + 2] * stride;
          const y2 = anchorY + bboxData[bboxIdx + 3] * stride;

          // Map back to original image coordinates
          const ox1 = Math.max(0, (x1 - padX) / scale);
          const oy1 = Math.max(0, (y1 - padY) / scale);
          const ox2 = Math.min(origW, (x2 - padX) / scale);
          const oy2 = Math.min(origH, (y2 - padY) / scale);

          const bw = ox2 - ox1;
          const bh = oy2 - oy1;
          if (bw < 12 || bh < 12) continue;

          // Decode landmarks (5 points × 2 coords)
          const landmarks = [];
          if (kpsData) {
            const kpsIdx = idx * 10;
            for (let p = 0; p < 5; p++) {
              const lx = (anchorX + kpsData[kpsIdx + p * 2] * stride - padX) / scale;
              const ly = (anchorY + kpsData[kpsIdx + p * 2 + 1] * stride - padY) / scale;
              landmarks.push([
                Math.max(0, Math.min(origW, lx)),
                Math.max(0, Math.min(origH, ly)),
              ]);
            }
          }

          detections.push({
            bbox: [ox1, oy1, bw, bh],
            score,
            landmarks: landmarks.length === 5 ? landmarks : null,
          });
        }
      }
    }
  }

  return detections;
}

/**
 * Non-Maximum Suppression.
 */
function nms(detections, threshold) {
  if (detections.length === 0) return [];

  // Sort by score descending
  detections.sort((a, b) => b.score - a.score);

  const kept = [];
  const suppressed = new Set();

  for (let i = 0; i < detections.length; i++) {
    if (suppressed.has(i)) continue;
    kept.push(detections[i]);

    for (let j = i + 1; j < detections.length; j++) {
      if (suppressed.has(j)) continue;
      if (iou(detections[i].bbox, detections[j].bbox) > threshold) {
        suppressed.add(j);
      }
    }
  }

  return kept;
}

/**
 * Intersection over Union for two [x, y, w, h] boxes.
 */
function iou(a, b) {
  const x1 = Math.max(a[0], b[0]);
  const y1 = Math.max(a[1], b[1]);
  const x2 = Math.min(a[0] + a[2], b[0] + b[2]);
  const y2 = Math.min(a[1] + a[3], b[1] + b[3]);

  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const areaA = a[2] * a[3];
  const areaB = b[2] * b[3];

  return inter / (areaA + areaB - inter + 1e-6);
}

/**
 * Check if the detector is ready.
 */
export function isDetectorReady() {
  return session !== null;
}
