let stream = null;
let scanning = false;
let zxingReader = null;

const scannerBox = document.getElementById("scanner");
const video = document.getElementById("video");
const scanHelp = document.getElementById("scan-help");

// Start scanning. onFound(code) runs once when a barcode is read.
async function startScan(onFound) {
  scannerBox.hidden = false;
  scanHelp.textContent = "Point the camera at the barcode";
  try {
    if ("BarcodeDetector" in window) {
      await scanWithBuiltIn(onFound);
    } else if (window.ZXing) {
      await scanWithZXing(onFound);
    } else {
      throw new Error("No scanner available");
    }
  } catch (err) {
    scanHelp.textContent = "Camera not available. Type the barcode instead.";
    console.error(err);
  }
}

// Path 1: the browser's built-in reader (Android Chrome)
async function scanWithBuiltIn(onFound) {
  stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "environment" }
  });
  video.srcObject = stream;
  await video.play();

  const detector = new BarcodeDetector({
    formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"]
  });
  scanning = true;

  async function tick() {
    if (!scanning) return;
    try {
      const codes = await detector.detect(video);
      if (codes.length > 0) {
        finishScan(onFound, codes[0].rawValue);
        return;
      }
    } catch (err) {
      console.error(err);
    }
    setTimeout(tick, 300);
  }
  tick();
}

// Path 2: the ZXing library (laptops and other browsers)
function scanWithZXing(onFound) {
  zxingReader = new ZXing.BrowserMultiFormatReader();
  scanning = true;
  return zxingReader.decodeFromVideoDevice(null, "video", (result) => {
    if (result && scanning) {
      finishScan(onFound, result.getText());
    }
  });
}

function finishScan(onFound, code) {
  if (navigator.vibrate) navigator.vibrate(100);
  stopScan();
  onFound(code);
}

function stopScan() {
  scanning = false;
  if (zxingReader) {
    zxingReader.reset();
    zxingReader = null;
  }
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }
  video.srcObject = null;
  scannerBox.hidden = true;
}