import positions from '../../../referencias/copy-posicoes.json';

export default function CopyPositions(){
 return <main className="copyMap">
  <div className="copyMapHeader"><a href="/">← Voltar ao protótipo</a><a href="/referencia">Transcrição por linha</a><h1>Copy por posição na interface</h1><p>Mapa de estudo somente leitura. Cada trecho é uma citação do material de referência, não uma oferta ou afirmação deste protótipo. Não há formulário, cobrança, emissão ou consulta nesta página.</p></div>
  <nav className="copyMapIndex" aria-label="Telas da referência">{positions.map(screen=><a key={screen.id} href={`#${screen.id}`}>{screen.title}</a>)}</nav>
  {positions.map(screen=><section className="copyMapScreen" id={screen.id} key={screen.id}><h2>{screen.title}</h2><div className="copyMapSlots">{screen.slots.map((slot,i)=><article className="copyMapSlot" key={slot.slot}><h3><span>{String(i+1).padStart(2,'0')}</span>{slot.slot}</h3><div className="copyMapEntries">{slot.entries.map((entry,j)=><blockquote key={j}><p>{entry.text}</p><small>{entry.line?`Linha ${entry.line}`:'Gravação · consulta'}</small></blockquote>)}</div></article>)}</div></section>)}
 </main>;
}
