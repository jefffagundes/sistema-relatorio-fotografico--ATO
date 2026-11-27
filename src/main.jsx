import React, { useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Upload, Trash2, FileDown, Plus, ImagePlus, MapPin, FileText, CalendarDays, Images } from 'lucide-react';
import './style.css';

const today = (() => { const d = new Date(); const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return local.toISOString().slice(0,10); })();
const initialPhotos = [];

function App() {
  const [protocol, setProtocol] = useState('');
  const [street, setStreet] = useState('');
  const [location, setLocation] = useState('');
  const [subject, setSubject] = useState('ATO – Aviso de Término de Obras');
  const [date, setDate] = useState(today);
  const [complement, setComplement] = useState('Atendimento à Legislação Municipal - Decreto Nº 58.756/19.');
  const [photos, setPhotos] = useState(initialPhotos);
  const [generating, setGenerating] = useState(false);
  const fileRef = useRef(null);
  const pages = useMemo(() => {
    const chunks = [];
    for (let i = 0; i < photos.length; i += 4) chunks.push(photos.slice(i, i + 4));
    return chunks.length ? chunks : [[]];
  }, [photos]);

  function addFiles(files) {
    const valid = Array.from(files || []).filter(f => f.type.startsWith('image/'));
    const additions = valid.map(file => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file), caption: 'PANORÂMICA DA VIA' }));
    setPhotos(old => [...old, ...additions]);
    if (fileRef.current) fileRef.current.value = '';
  }
  function updateCaption(id, caption) { setPhotos(old => old.map(p => p.id === id ? {...p, caption} : p)); }
  function removePhoto(id) { setPhotos(old => { const p = old.find(x => x.id === id); if (p) URL.revokeObjectURL(p.url); return old.filter(x => x.id !== id); }); }
  function fmtDate(value) { if (!value) return ''; const [y,m,d] = value.split('-'); return `${d}/${m}/${y}`; }

  async function exportPdf() {
    if (!photos.length) { alert('Adicione pelo menos uma fotografia antes de gerar o PDF.'); return; }
    setGenerating(true);
    try {
      await document.fonts.ready;
      const nodes = Array.from(document.querySelectorAll('.paper-page'));
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      for (let i = 0; i < nodes.length; i++) {
        const canvas = await html2canvas(nodes[i], { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false });
        const img = canvas.toDataURL('image/jpeg', 0.94);
        if (i > 0) pdf.addPage();
        pdf.addImage(img, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
      }
      const safe = (street || 'relatorio-fotografico').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'');
      pdf.save(`Relatorio-Fotografico-${safe}.pdf`);
    } catch (e) { console.error(e); alert('Não foi possível gerar o PDF. Tente novamente.'); }
    finally { setGenerating(false); }
  }

  return <div className="app-shell">
    <header className="topbar"><div className="brand-mark">RF</div><div><strong>Relatório Fotográfico</strong><small>Montagem automática de documentos</small></div><span className="top-pill">MVP • VERSÃO 1</span></header>
    <main className="workspace">
      <section className="editor">
        <div className="section-heading"><div><span className="eyebrow">PREENCHIMENTO</span><h1>Novo relatório</h1><p>Preencha os dados e anexe as fotografias da obra.</p></div></div>
        <div className="panel">
          <h2><FileText size={18}/> Identificação do relatório</h2>
          <label>Nº do processo / protocolo<input value={protocol} onChange={e=>setProtocol(e.target.value)} placeholder="Ex.: 6012.2025-0019125-6"/></label>
          <label>Assunto<input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Assunto do relatório"/></label>
          <label>Nome da rua<input value={street} onChange={e=>setStreet(e.target.value)} placeholder="Ex.: Rua Dr. Albuquerque Lins"/></label>
          <label>Localização complementar <span className="optional">(opcional)</span><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Número, bairro, cidade e CEP"/></label>
          <label>Data do relatório<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
        </div>
        <div className="panel">
          <div className="panel-title-row"><h2><Images size={18}/> Fotografias</h2><span className="count">{photos.length} {photos.length === 1 ? 'foto' : 'fotos'}</span></div>
          <div className="upload-zone" onClick={()=>fileRef.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();addFiles(e.dataTransfer.files)}}>
            <div className="upload-icon"><Upload size={22}/></div><strong>Adicionar fotografias</strong><span>Arraste as imagens até aqui ou clique para selecionar</span><small>JPG, PNG ou WEBP • Você pode selecionar várias de uma vez</small>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={e=>addFiles(e.target.files)}/>
          </div>
          {photos.length > 0 && <div className="photo-list">{photos.map((p,i)=><div className="photo-row" key={p.id}><img src={p.url} alt={`Foto ${i+1}`}/><div className="photo-info"><strong>Fotografia {i+1}</strong><input aria-label={`Legenda da foto ${i+1}`} value={p.caption} onChange={e=>updateCaption(p.id,e.target.value)} placeholder="Legenda da fotografia"/></div><button className="icon-button danger" title="Remover foto" onClick={()=>removePhoto(p.id)}><Trash2 size={17}/></button></div>)}</div>}
          <p className="hint">O sistema organiza até 4 fotos por página, em duas colunas, e cria quantas páginas forem necessárias.</p>
        </div>
        <div className="panel"><h2><FileText size={18}/> Informações complementares</h2><textarea rows="3" value={complement} onChange={e=>setComplement(e.target.value)} placeholder="Observações e informações complementares..."/></div>
        <button className="generate-button" onClick={exportPdf} disabled={generating || !photos.length}><FileDown size={19}/>{generating ? 'Gerando PDF...' : 'Gerar relatório em PDF'}</button>
        <p className="privacy-note">As imagens são processadas no próprio navegador nesta versão inicial.</p>
      </section>

      <section className="preview-area">
        <div className="preview-heading"><div><span className="eyebrow">VISUALIZAÇÃO</span><h2>Prévia do documento</h2></div><span className="page-count">{pages.length} {pages.length === 1 ? 'página' : 'páginas'}</span></div>
        <div className="paper-stack">
          {pages.map((page, pageIndex)=><div className="paper-page" key={pageIndex}>
            <div className="doc-header"><div className="doc-logo"><img src="/logos/xpesial.png" alt="XPÉ SIAL"/></div><div className="doc-title"><strong>{protocol || 'Nº DO PROCESSO'} Arquivo Fotográfico</strong><span>Companhia de Saneamento Básico do Estado de São Paulo</span></div><div className="sabesp-mark"><img src="/logos/sabesp.png" alt="Sabesp"/></div></div>
            <div className="doc-body">
              <div className="doc-meta"><div><strong>Assunto:</strong> {subject || '—'}<br/><strong>Localização:</strong> {[street,location].filter(Boolean).join(', ') || '—'}</div><div className="doc-date"><strong>DATA:</strong> {fmtDate(date)}</div></div>
              <div className="photo-grid">{page.map((p,i)=><div className="doc-photo" key={p.id}><div className="doc-image"><img src={p.url} alt="Fotografia do relatório"/></div><div className="process-line">Nº DO PROCESSO: {protocol || '—'}</div><div className="photo-caption">{p.caption || ' '}</div></div>)}</div>
            </div>
            <div className="complement-block"><div className="complement-title">INFORMAÇÕES COMPLEMENTARES</div><div className="complement-text">{complement || ' '}</div><div className="blank-lines"><i/><i/><i/></div></div>
            <footer className="doc-footer"><strong>Divisão de Serviços Técnicos - OCOT</strong><br/>Companhia de Saneamento Básico do Estado de São Paulo - Sabesp<br/>Rua Sumidouro, 448 – Pinheiros – CEP 005428-010 - São Paulo – SP<br/>Tel. 55 (11) 3388-9120<br/>www.sabesp.com.br</footer>
            {pages.length > 1 && <div className="page-number">Página {pageIndex+1} de {pages.length}</div>}
          </div>)}
        </div>
      </section>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
