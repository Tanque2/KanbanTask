import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Board } from '@/components/board/Board';
import { Sidebar } from '@/components/board/Sidebar';
import { useBoardStore } from '@/store/boardStore';
import { Button } from '@/components/ui/button';

export function BoardPage() {
  const { load, loading, error } = useBoardStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="flex h-screen flex-col">
      <Navbar onToggleSidebar={() => setSidebarOpen((v) => !v)} />
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-hidden">
          {loading && <p className="p-6 text-muted-foreground">Cargando tablero…</p>}
          {error && (
            <div className="p-6">
              <p className="text-destructive">No se pudo cargar el tablero.</p>
              <Button className="mt-2" onClick={load}>Reintentar</Button>
            </div>
          )}
          {!loading && !error && <Board />}
        </main>
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      </div>
    </div>
  );
}
