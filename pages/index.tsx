import { useState, useRef } from 'react';
import {
  toBase64DataURI,
  toPythonBytes,
  toNodeBuffer,
  toHexString,
  toRGBArray,
  toBinaryString,
  toASCIIArt,
  toSVGData,
  toJSONPixels,
  ConversionResult
} from '../utils/imageConverters';
import styles from '../styles/Home.module.css';

export default function Home() {
  const [imageData, setImageData] = useState<string>('');
  const [conversions, setConversions] = useState<ConversionResult[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<string>('');
  const [copiedIndex, setCopiedIndex] = useState<number>(-1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formats: Array<{
    id: string;
    name: string;
    func: ((arg: string) => ConversionResult) | ((arg: HTMLCanvasElement) => ConversionResult);
  }> = [
    { id: 'base64', name: 'Base64 Data URI', func: toBase64DataURI },
    { id: 'python', name: 'Python Bytes', func: toPythonBytes },
    { id: 'node', name: 'Node.js Buffer', func: toNodeBuffer },
    { id: 'hex', name: 'Hex String', func: toHexString },
    { id: 'rgb', name: 'RGB Array', func: toRGBArray },
    { id: 'binary', name: 'Binary String', func: toBinaryString },
    { id: 'ascii', name: 'ASCII Art', func: toASCIIArt },
    { id: 'svg', name: 'SVG Data', func: toSVGData },
    { id: 'json', name: 'JSON Pixels', func: toJSONPixels }
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        setImageData(dataUrl);
        setConversions([]);
        setSelectedFormat('');
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleConvert = (formatId: string) => {
    if (!imageData || !canvasRef.current) return;

    const format = formats.find(f => f.id === formatId);
    if (!format) return;

    let result: ConversionResult;
    if (['hex', 'rgb', 'ascii', 'svg', 'json'].includes(formatId)) {
      result = (format.func as (arg: HTMLCanvasElement) => ConversionResult)(canvasRef.current);
    } else {
      result = (format.func as (arg: string) => ConversionResult)(imageData);
    }

    setSelectedFormat(formatId);
    setConversions([result]);
  };

  const handleConvertAll = () => {
    if (!imageData || !canvasRef.current) return;

    const results: ConversionResult[] = formats.map(format => {
      if (['hex', 'rgb', 'ascii', 'svg', 'json'].includes(format.id)) {
        return (format.func as (arg: HTMLCanvasElement) => ConversionResult)(canvasRef.current!);
      } else {
        return (format.func as (arg: string) => ConversionResult)(imageData);
      }
    });

    setSelectedFormat('all');
    setConversions(results);
  };

  const copyToClipboard = async (code: string, index: number) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(-1), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const downloadCode = (code: string, format: string) => {
    const extensions: { [key: string]: string } = {
      javascript: 'js',
      python: 'py',
      json: 'json',
      xml: 'svg',
      text: 'txt'
    };

    const result = conversions[0];
    const ext = extensions[result.language] || 'txt';
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `image_code_${format}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Image to Code Converter</h1>
        <p>Convert images into various code formats that agents can use to reconstruct them</p>
      </header>

      <div className={styles.uploadSection}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className={styles.fileInput}
          id="fileInput"
        />
        <label htmlFor="fileInput" className={styles.uploadButton}>
          Choose Image
        </label>
        {imageData && <span className={styles.fileName}>Image loaded ✓</span>}
      </div>

      {imageData && (
        <>
          <div className={styles.previewSection}>
            <h2>Preview</h2>
            <img src={imageData} alt="Uploaded" className={styles.preview} />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </div>

          <div className={styles.formatSelector}>
            <h2>Select Format</h2>
            <div className={styles.formatGrid}>
              {formats.map(format => (
                <button
                  key={format.id}
                  onClick={() => handleConvert(format.id)}
                  className={`${styles.formatButton} ${selectedFormat === format.id ? styles.active : ''}`}
                >
                  {format.name}
                </button>
              ))}
            </div>
            <button onClick={handleConvertAll} className={styles.convertAllButton}>
              Convert to All Formats
            </button>
          </div>

          {conversions.length > 0 && (
            <div className={styles.resultsSection}>
              <h2>Generated Code</h2>
              {conversions.map((result, index) => (
                <div key={index} className={styles.resultCard}>
                  <div className={styles.resultHeader}>
                    <div>
                      <h3>{formats[selectedFormat === 'all' ? index : formats.findIndex(f => f.id === selectedFormat)].name}</h3>
                      <p className={styles.description}>{result.description}</p>
                    </div>
                    <div className={styles.actions}>
                      <button
                        onClick={() => copyToClipboard(result.code, index)}
                        className={styles.actionButton}
                      >
                        {copiedIndex === index ? '✓ Copied' : 'Copy'}
                      </button>
                      <button
                        onClick={() => downloadCode(result.code, formats[index].id)}
                        className={styles.actionButton}
                      >
                        Download
                      </button>
                    </div>
                  </div>
                  <pre className={styles.codeBlock}>
                    <code>{result.code}</code>
                  </pre>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div className={styles.infoSection}>
        <h2>Supported Formats</h2>
        <div className={styles.infoGrid}>
          <div className={styles.infoCard}>
            <h3>🔤 Base64 Data URI</h3>
            <p>Direct browser-compatible format. Most common for web usage.</p>
          </div>
          <div className={styles.infoCard}>
            <h3>🐍 Python Bytes</h3>
            <p>PIL/Pillow compatible format for Python image processing.</p>
          </div>
          <div className={styles.infoCard}>
            <h3>📦 Node.js Buffer</h3>
            <p>Server-side JavaScript buffer for Node.js applications.</p>
          </div>
          <div className={styles.infoCard}>
            <h3>🔢 Hex String</h3>
            <p>Raw pixel data in hexadecimal RGBA format.</p>
          </div>
          <div className={styles.infoCard}>
            <h3>🎨 RGB Array</h3>
            <p>Structured nested arrays of pixel values [R,G,B,A].</p>
          </div>
          <div className={styles.infoCard}>
            <h3>💾 Binary String</h3>
            <p>Raw binary byte representation of image data.</p>
          </div>
          <div className={styles.infoCard}>
            <h3>📝 ASCII Art</h3>
            <p>Visual text representation (approximation only).</p>
          </div>
          <div className={styles.infoCard}>
            <h3>🖼️ SVG Data</h3>
            <p>Scalable vector format with embedded raster image.</p>
          </div>
          <div className={styles.infoCard}>
            <h3>📋 JSON Pixels</h3>
            <p>Structured JSON with metadata and pixel array.</p>
          </div>
        </div>
      </div>

      <footer className={styles.footer}>
        <p>All conversions happen in your browser. No data is uploaded to servers.</p>
      </footer>
    </div>
  );
}
