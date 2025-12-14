// /app/page.js (ou page.tsx)
// No App Router, componentes que usam hooks (como VideoPlayer) precisam ser Client Components
import VideoPlayer from "../components/VideoPlayer"; 

// Se você estiver usando TypeScript, o nome da função deve ser HomePage:
export default function HomePage() {
  return (
    <div>
      <header style={{textAlign: 'center', padding: '20px 0'}}>
        <h1>Player de Vídeo Customizado em Next.js</h1>
      </header>
      {/* O componente VideoPlayer precisará da diretiva 'use client' em seu próprio arquivo */}
      <VideoPlayer />
    </div>
  );
}