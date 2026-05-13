import React, { useState, useRef, useEffect } from 'react';
import { Printer, Settings, User, CreditCard, Hash, Calendar, Upload, Phone, Globe, ShieldCheck, PenTool, Eraser, CheckCircle2, Download, RefreshCw, AlertTriangle, X } from 'lucide-react';

// Datos iniciales fuera del componente para referencia estática
const INITIAL_DATA = {
  companyName: 'GASFITER Y ELECTRIC SEC',
  website: 'www.gasfiteryelectrisec.cl',
  phone: '+569 7569 4762',
  docNumber: '0001',
  date: new Date().toISOString().split('T')[0],
  warrantyUntil: '',
  technician: '',
  client: { name: '', phone: '', rut: '', email: '', address: '' },
  items: [
    { id: 1, description: 'Cambio de sellos', price: '0' },
    { id: 2, description: '', price: '0' },
    { id: 3, description: '', price: '0' },
    { id: 4, description: '', price: '0' },
    { id: 5, description: '', price: '0' },
    { id: 6, description: '', price: '0' },
  ],
  abono: '0',
  taxRate: 19
};

// Componente de Lienzo para Firma (Mouse y Táctil)
const SignaturePad = ({ label }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1e293b';
  }, []);

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDrawing = (e) => {
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
      canvasRef.current.getContext('2d').closePath();
      setIsDrawing(false);
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="flex-1 text-center group relative">
      <div className="relative bg-slate-50/50 rounded-lg border-b-2 border-slate-200 overflow-hidden">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseOut={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-24 cursor-crosshair touch-none"
        />
        <button
          onClick={clearCanvas}
          className="absolute top-2 right-2 p-1.5 bg-white shadow-sm rounded-full text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity print:hidden border border-slate-100"
        >
          <Eraser size={14} />
        </button>
      </div>
      <p className="text-[10px] font-black text-slate-400 uppercase mt-2 tracking-widest">{label}</p>
    </div>
  );
};

const App = () => {
  const [docType, setDocType] = useState('Cotización');
  const [logo, setLogo] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);
  
  const primaryBlue = '#004aad';
  const secondaryOrange = '#ff914d';

  const [data, setData] = useState(INITIAL_DATA);
  const fileInputRef = useRef(null);

  // Cargar datos guardados al iniciar
  useEffect(() => {
    const saved = localStorage.getItem('gasfiter_sec_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setData(parsed);
      } catch (e) {
        console.error("Error al cargar datos", e);
      }
    }
  }, []);

  // Guardar datos automáticamente ante cualquier cambio
  useEffect(() => {
    if (data !== INITIAL_DATA) {
      localStorage.setItem('gasfiter_sec_data', JSON.stringify(data));
    }
  }, [data]);

  const parseMoney = (value) => {
    if (!value) return 0;
    const cleanValue = String(value).replace(/\./g, '').replace(/\s/g, '');
    return parseFloat(cleanValue) || 0;
  };

  const formatCLP = (value) => {
    return Math.round(value).toLocaleString('es-CL');
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogo(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const updateItem = (id, field, value) => {
    setData(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const updateClient = (field, value) => {
    setData(prev => ({ ...prev, client: { ...prev.client, [field]: value } }));
  };

  // Función para resetear realmente el formulario
  const confirmReset = () => {
    localStorage.removeItem('gasfiter_sec_data');
    setData({
      ...INITIAL_DATA,
      date: new Date().toISOString().split('T')[0]
    });
    setShowResetModal(false);
    // Recargamos para limpiar los lienzos de firma de forma efectiva
    window.location.reload();
  };

  const netPrice = data.items.reduce((acc, item) => acc + parseMoney(item.price), 0);
  const ivaAmount = (netPrice * data.taxRate) / 100;
  const total = netPrice + ivaAmount;
  const balance = total - parseMoney(data.abono);

  const handleAction = () => {
    window.print();
  };

  const DefaultLogo = () => (
    <svg viewBox="0 0 100 100" className="w-full h-full p-1">
      <circle cx="50" cy="50" r="48" fill="white" stroke={primaryBlue} strokeWidth="2" />
      <path d="M30 70 L70 30" stroke={primaryBlue} strokeWidth="6" strokeLinecap="round" />
      <path d="M35 35 L65 65" stroke={secondaryOrange} strokeWidth="6" strokeLinecap="round" />
      <path d="M50 20 L50 40 M40 30 L60 30" stroke={primaryBlue} strokeWidth="4" strokeLinecap="round" />
      <text x="50" y="55" textAnchor="middle" fontSize="10" fontWeight="bold" fill={primaryBlue}>SEC</text>
    </svg>
  );

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 flex justify-center print:bg-white print:py-0 print:px-0" style={{ fontFamily: "'Roboto', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&display=swap" rel="stylesheet" />
      
      {/* Modal de Confirmación para Reiniciar */}
      {showResetModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={32} />
              </div>
              <h2 className="text-xl font-black text-slate-800 mb-2">¿Nueva Cotización?</h2>
              <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                Esta acción borrará todos los datos actuales del cliente, trabajos y firmas para empezar un documento en blanco. No se puede deshacer.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowResetModal(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmReset}
                  className="flex-1 px-4 py-2.5 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-200"
                >
                  Sí, Limpiar
                </button>
              </div>
            </div>
            <button onClick={() => setShowResetModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-4xl w-full">
        
        {/* PANEL DE CONTROL */}
        <div className="mb-6 flex flex-wrap gap-4 items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-200 print:hidden">
          <div className="flex gap-4 items-center">
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button 
                onClick={() => setDocType('Cotización')}
                className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${docType === 'Cotización' ? 'bg-white shadow text-blue-700' : 'text-slate-500'}`}
              >
                Cotización
              </button>
              <button 
                onClick={() => setDocType('Factura')}
                className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${docType === 'Factura' ? 'bg-white shadow text-blue-700' : 'text-slate-500'}`}
              >
                Factura
              </button>
            </div>
            <button 
              onClick={() => setShowResetModal(true)}
              className="flex items-center gap-2 text-slate-400 hover:text-red-500 transition-colors px-3 py-1.5 text-xs font-bold uppercase tracking-tighter group"
            >
              <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-500" /> Nueva / Limpiar
            </button>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={handleAction}
              className="flex items-center gap-2 bg-white border-2 text-blue-700 px-6 py-2 rounded-lg hover:bg-slate-50 transition-all font-bold"
              style={{ borderColor: primaryBlue }}
            >
              <Printer size={18} /> Imprimir
            </button>
            <button 
              onClick={handleAction}
              className="flex items-center gap-2 text-white px-6 py-2 rounded-lg hover:opacity-90 transition-all font-bold shadow-lg"
              style={{ backgroundColor: primaryBlue }}
            >
              <Download size={18} /> Descargar PDF
            </button>
          </div>
        </div>

        <div className="bg-white shadow-2xl rounded-sm overflow-hidden print:shadow-none border border-slate-100">
          
          <div className="p-8 flex flex-col md:flex-row justify-between items-start gap-6 border-b-8" style={{ borderColor: primaryBlue }}>
            <div className="flex items-start gap-5">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-28 h-28 bg-white rounded-xl flex items-center justify-center border-2 border-dashed border-slate-200 cursor-pointer overflow-hidden group print:border-none"
              >
                {logo ? (
                  <img src={logo} alt="Logo" className="w-full h-full object-contain p-1" />
                ) : (
                  <div className="relative w-full h-full group">
                    <DefaultLogo />
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
                      <Upload size={20} className="text-blue-600" />
                    </div>
                  </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
              </div>
              <div>
                <h1 className="text-3xl font-black tracking-tight leading-none" style={{ color: primaryBlue }}>{data.companyName}</h1>
                <p className="text-[11px] font-black text-slate-400 mt-2 uppercase tracking-[0.3em]">Instalaciones y Mantenciones SEC</p>
                <div className="mt-5 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold" style={{ color: primaryBlue }}>
                    <Globe size={16} /> <span className="underline decoration-2 underline-offset-4 tracking-tight">{data.website}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                    <Phone size={16} className="text-orange-500" /> WhatsApp: {data.phone}
                  </div>
                </div>
              </div>
            </div>
            <div className="text-right flex flex-col items-end justify-start h-full">
              <div className="inline-block px-6 py-2 rounded-lg text-white font-black text-2xl mb-4 shadow-md" style={{ backgroundColor: primaryBlue }}>
                {docType.toUpperCase()}
              </div>
              <div className="text-slate-400 font-black text-sm tracking-widest flex items-center gap-2 mb-1">
                FOLIO # <input value={data.docNumber} onChange={(e) => setData({...data, docNumber: e.target.value})} className="w-20 text-right bg-slate-50 border-none outline-none rounded font-black text-slate-700 px-1" />
              </div>
              <div className="flex items-center justify-end gap-2 text-slate-400 text-xs font-bold uppercase">
                <Calendar size={14} /> 
                <input type="date" value={data.date} onChange={(e) => setData({...data, date: e.target.value})} className="border-none outline-none focus:bg-slate-50 rounded text-right bg-transparent" />
              </div>
            </div>
          </div>

          <div className="p-8 md:p-10 relative">
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none print:hidden">
              <div className="w-[500px] h-[500px]"><DefaultLogo /></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10 relative z-10">
              <div className="bg-slate-50/80 p-6 rounded-2xl border border-slate-100 shadow-sm">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-5 flex items-center gap-2 border-b-2 pb-2" style={{ color: primaryBlue, borderImage: `linear-gradient(to right, ${primaryBlue}, transparent) 1` }}>
                  <User size={14} /> Información del Cliente
                </h3>
                <div className="space-y-6">
                  {[
                    { label: 'Nombre:', field: 'name' },
                    { label: 'Teléfono:', field: 'phone' },
                    { label: 'Rut:', field: 'rut' },
                    { label: 'E-mail:', field: 'email' },
                    { label: 'Dirección:', field: 'address' }
                  ].map((item) => (
                    <div key={item.field} className="flex items-center gap-3">
                      <span className="text-[10px] font-black text-slate-400 w-20 tracking-tighter uppercase">{item.label}</span>
                      <input 
                        className="flex-1 bg-transparent border-b border-slate-200 text-sm font-bold text-slate-700 focus:border-blue-500 outline-none transition-colors py-1.5" 
                        value={data.client[item.field]} 
                        onChange={(e) => updateClient(item.field, e.target.value)} 
                        placeholder="..."
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-6 relative z-10">
                <div className="bg-white p-6 rounded-2xl border-2 shadow-sm" style={{ borderColor: `${primaryBlue}20` }}>
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-5 flex items-center gap-2 border-b-2 pb-2" style={{ color: secondaryOrange, borderImage: `linear-gradient(to right, ${secondaryOrange}, transparent) 1` }}>
                    <PenTool size={14} /> Gestión de Obra
                  </h3>
                  <div className="space-y-6">
                    <div>
                      <span className="text-[10px] font-black text-slate-400 block mb-1 uppercase tracking-tighter">Nombre del Técnico Responsable:</span>
                      <input 
                        className="w-full bg-slate-50 px-4 py-2.5 rounded-lg border border-slate-100 text-sm font-bold text-slate-900 outline-none focus:ring-4 ring-blue-50 transition-all" 
                        value={data.technician} 
                        onChange={(e) => setData({...data, technician: e.target.value})}
                        placeholder="Ej: Juan Pérez"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-black text-slate-400 block mb-1 uppercase tracking-tighter flex items-center gap-1">
                        <ShieldCheck size={12} className="text-orange-500" /> Garantía válida hasta:
                      </span>
                      <input 
                        type="date"
                        className="w-full bg-slate-50 px-4 py-2.5 rounded-lg border border-slate-100 text-sm font-bold text-slate-900 outline-none focus:ring-4 ring-orange-50 transition-all" 
                        value={data.warrantyUntil} 
                        onChange={(e) => setData({...data, warrantyUntil: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-10 relative z-10">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 px-2">Recuadro de Detalles del Trabajo:</h3>
              <div className="border-2 border-slate-100 rounded-2xl overflow-hidden shadow-sm bg-white">
                <table className="w-full text-left">
                  <thead style={{ backgroundColor: `${primaryBlue}05` }}>
                    <tr>
                      <th className="py-4 px-6 font-black text-slate-500 text-[10px] uppercase border-b border-slate-100">Descripción Detallada del Servicio</th>
                      <th className="py-4 px-6 font-black text-slate-500 text-[10px] uppercase border-b border-slate-100 text-right w-48">Monto CLP ($)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((item) => (
                      <tr key={item.id} className="border-b border-slate-50 last:border-none group transition-colors hover:bg-blue-50/30">
                        <td className="py-3 px-6">
                          <input 
                            value={item.description}
                            onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                            className="w-full bg-transparent border-none outline-none text-sm font-bold text-slate-700 placeholder:text-slate-200"
                            placeholder="Describa la tarea..."
                          />
                        </td>
                        <td className="py-3 px-6">
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-slate-300 font-bold">$</span>
                            <input 
                              type="text"
                              value={item.price}
                              onChange={(e) => updateItem(item.id, 'price', e.target.value)}
                              className="w-full text-right bg-transparent border-none outline-none text-sm font-black text-slate-800"
                              placeholder="0"
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row justify-between gap-12 mt-12 relative z-10">
              <div className="flex-1 flex gap-8 items-end print:gap-4">
                <SignaturePad label="Firma del Cliente" />
                <SignaturePad label="Firma del Técnico SEC" />
              </div>

              <div className="w-full lg:w-80 space-y-3 bg-white p-6 rounded-2xl border-2 border-slate-100 shadow-xl relative">
                <div className="flex justify-between text-sm px-2">
                  <span className="font-bold text-slate-400 uppercase text-[10px]">Precio Total Neto:</span>
                  <span className="font-bold text-slate-700">$ {formatCLP(netPrice)}</span>
                </div>
                <div className="flex justify-between text-sm px-2">
                  <span className="font-bold text-slate-400 uppercase text-[10px]">IVA Chile ({data.taxRate}%):</span>
                  <span className="font-bold text-slate-700">$ {formatCLP(ivaAmount)}</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-black text-xs uppercase" style={{ color: primaryBlue }}>TOTAL GENERAL:</span>
                  <span className="text-2xl font-black" style={{ color: primaryBlue }}>$ {formatCLP(total)}</span>
                </div>
                
                <div className="flex justify-between items-center px-2 py-3 border-t border-dashed border-slate-200 mt-2">
                  <span className="text-[10px] font-black text-orange-600 uppercase flex items-center gap-1">
                    <CreditCard size={12} /> ABONO RECIBIDO:
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="text-orange-400 font-bold">$</span>
                    <input 
                      type="text"
                      value={data.abono}
                      onChange={(e) => setData({...data, abono: e.target.value})}
                      className="w-28 text-right bg-orange-50 border border-orange-100 px-2 py-1.5 rounded-md text-sm font-black text-orange-600 outline-none focus:ring-2 ring-orange-200"
                      placeholder="0"
                    />
                  </div>
                </div>
                
                <div className="flex justify-between p-4 rounded-xl shadow-lg mt-4" style={{ backgroundColor: primaryBlue }}>
                  <span className="text-[10px] font-black text-blue-200 uppercase tracking-tighter">Saldo Pendiente:</span>
                  <span className="text-xl font-black text-white leading-none">$ {formatCLP(balance)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-10 bg-slate-900 text-center space-y-5 relative">
            <div className="absolute top-0 left-0 w-full h-1" style={{ background: `linear-gradient(to right, ${primaryBlue}, ${secondaryOrange})` }} />
            <div className="flex justify-center flex-wrap gap-10 text-[11px] font-black text-slate-400 uppercase tracking-widest">
              <span className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors cursor-default group">
                <Phone size={14} style={{ color: secondaryOrange }} /> WhatsApp: {data.phone}
              </span>
              <span className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors cursor-default group">
                <Globe size={14} style={{ color: primaryBlue }} /> {data.website}
              </span>
            </div>
            <div className="max-w-2xl mx-auto space-y-3">
              <p className="text-[9px] text-slate-500 font-bold leading-relaxed">
                GASFITER Y ELECTRIC SEC — ESPECIALISTAS CERTIFICADOS — TODO TRABAJO CUENTA CON RESPALDO TÉCNICO Y SE RIGE BAJO LAS NORMATIVAS VIGENTES DE SEGURIDAD ELÉCTRICA Y SANITARIA EN CHILE.
              </p>
              <div className="flex justify-center gap-4 pt-2">
                <div className="w-8 h-8 rounded border border-slate-700 flex items-center justify-center opacity-30"><ShieldCheck size={16} /></div>
                <div className="w-8 h-8 rounded border border-slate-700 flex items-center justify-center opacity-30"><CheckCircle2 size={16} /></div>
              </div>
            </div>
          </div>
        </div>
        
        <p className="mt-8 text-center text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] print:hidden">
          Documento Generado para Gasfiter y Electric SEC • Chile
        </p>
      </div>
    </div>
  );
};

export default App;