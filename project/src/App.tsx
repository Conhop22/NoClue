import { useState, useEffect } from 'react';
import { BookOpen, Play } from 'lucide-react';
import { supabase, ChessLine } from './lib/supabase';
import TrainingMode from './components/TrainingMode';

function App() {
  const [lines, setLines] = useState<ChessLine[]>([]);
  const [selectedLine, setSelectedLine] = useState<ChessLine | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLines();
  }, []);

  const loadLines = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('chess_lines')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error loading lines:', error);
    } else {
      setLines(data || []);
    }
    setLoading(false);
  };

  const handleStartStudy = () => {
    if (lines.length > 0) {
      const randomLine = lines[Math.floor(Math.random() * lines.length)];
      setSelectedLine(randomLine);
    }
  };

  const handleComplete = () => {
    if (lines.length > 0) {
      const randomLine = lines[Math.floor(Math.random() * lines.length)];
      setSelectedLine(randomLine);
    }
  };

  const handleReset = () => {
    setSelectedLine(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  if (selectedLine) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-8">
        <TrainingMode
          line={selectedLine}
          onComplete={handleComplete}
          onReset={handleReset}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-8">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <BookOpen size={48} className="text-amber-400" />
            <h1 className="text-5xl font-bold text-white">Chess Opening Trainer</h1>
          </div>
          <p className="text-xl text-gray-300">Master the Sicilian Scheveningen</p>
        </div>

        <div className="bg-white rounded-xl shadow-2xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Available Lines</h2>

          {lines.length === 0 ? (
            <div className="text-center py-8 text-gray-600">
              <p>No lines available yet.</p>
            </div>
          ) : (
            <div className="space-y-4 mb-8">
              {lines.map((line) => (
                <div
                  key={line.id}
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-400 transition-colors"
                >
                  <h3 className="text-xl font-bold text-gray-800">{line.name}</h3>
                  <p className="text-gray-600 mb-2">{line.opening_name}</p>
                  {line.description && (
                    <p className="text-sm text-gray-500">{line.description}</p>
                  )}
                  <div className="mt-2 text-sm text-gray-500">
                    {line.moves.length} half-moves ({Math.floor(line.moves.length / 2)} full moves)
                  </div>
                </div>
              ))}
            </div>
          )}

          {lines.length > 0 && (
            <button
              onClick={handleStartStudy}
              className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-xl font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all transform hover:scale-105 shadow-lg"
            >
              <Play size={24} />
              Start Study
            </button>
          )}
        </div>

        <div className="text-center text-gray-400 text-sm">
          <p>Practice as Black against computer-played White moves</p>
          <p className="mt-2">Get instant feedback and master your opening repertoire</p>
        </div>
      </div>
    </div>
  );
}

export default App;
