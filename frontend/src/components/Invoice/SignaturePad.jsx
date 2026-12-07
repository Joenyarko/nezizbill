// frontend/src/components/Invoice/SignaturePad.jsx
import React, { useRef, useState, useEffect } from 'react';
import { PenTool, Eraser, Upload } from 'lucide-react';

export default function SignaturePad({ value, onChange }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const uploadInputRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
  }, []);

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const clientY = e.clientY || e.touches?.[0]?.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    const dataUrl = canvas.toDataURL('image/png');
    onChange(dataUrl);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange('');
  };

  const handleUploadSignature = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      onChange(event.target?.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{
      padding: '0.875rem',
      marginTop: '1rem',
      background: 'var(--bg-subtle)',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border-color)',
      maxWidth: '100%',
      boxSizing: 'border-box'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '0.75rem',
        flexWrap: 'wrap',
        gap: '0.5rem'
      }}>
        <label className="form-label" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <PenTool size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} /> Authorized Digital Signature
        </label>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={clearCanvas}
            className="btn btn-outline btn-sm"
            title="Clear signature"
          >
            <Eraser size={14} /> Clear
          </button>
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadSignature}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            className="btn btn-secondary btn-sm"
            style={{ whiteSpace: 'nowrap' }}
          >
            <Upload size={14} /> Upload Image
          </button>
        </div>
      </div>

      {value ? (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          background: '#ffffff',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
          minHeight: '120px'
        }}>
          <img src={value} alt="Signature Preview" style={{ maxHeight: '70px', maxWidth: '240px', objectFit: 'contain' }} />
          <div style={{ fontSize: '0.6875rem', color: '#64748b', marginTop: '0.5rem' }}>Signature Attached</div>
        </div>
      ) : (
        <div style={{
          position: 'relative',
          background: '#ffffff',
          borderRadius: 'var(--radius-md)',
          border: '1px dashed var(--border-color)',
          overflow: 'hidden'
        }}>
          <canvas
            ref={canvasRef}
            width={500}
            height={130}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            style={{ width: '100%', maxWidth: '100%', height: '130px', cursor: 'crosshair', display: 'block', touchAction: 'none' }}
          />
          <div style={{
            position: 'absolute',
            bottom: '8px',
            right: '12px',
            fontSize: '0.6875rem',
            color: '#94a3b8',
            pointerEvents: 'none'
          }}>
            Draw your signature here with finger or mouse
          </div>
        </div>
      )}
    </div>
  );
}
