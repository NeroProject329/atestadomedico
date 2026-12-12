import positions from '../referencias/copy-posicoes.json';
const stageIds=['home','problema','medico','sintomas','avaliacao','dados','finalizacao','pagamento'];
export function StageCopy({step}:{step:number}) {
 const screen=positions.find(s=>s.id===stageIds[step]);
 if(!screen)return null;
 return <aside className="stageCopy stagePositionLink" aria-label="Localização dos textos originais"><strong>Copy original · {screen.title}</strong><p>Referência somente leitura, organizada por componente: {screen.slots.length} posições.</p><a href={`/referencia/posicoes#${screen.id}`}>Ver textos nas posições correspondentes</a></aside>;
}
