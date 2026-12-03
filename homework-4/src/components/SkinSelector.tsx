import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSettingsStore } from '../store/useSettingsStore';

interface Skin {
  id: number;
  name: string;
  color: string;
}

export const SkinSelector = () => {
  const [search, setSearch] = useState('');
  const { selectedSkinId, setSkin } = useSettingsStore();

  const { data, isLoading, isError, refetch } = useQuery<Skin[]>({
    queryKey: ['skins', search],
    queryFn: async () => {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/skins?search=${search}`);
      if (!res.ok) throw new Error('Ошибка сети');
      return res.json();
    },
    staleTime: 500, 
  });

  useEffect(() => {
    if (data && selectedSkinId !== null) {
      const skinExists = data.some((skin) => skin.id === selectedSkinId);
      if (!skinExists) setSkin(null);
    }
  }, [data, selectedSkinId, setSkin]);

  return (
    <div className="skin-selector">
      <h3>Выбор скина</h3>
      <input
        type="text"
        placeholder="Поиск скина..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="skin-search"
      />

      <div className="skin-list-container">
        {isLoading && <p style={{ textAlign: 'center' }}>⏳ Загрузка...</p>}
        
        {isError && (
          <div className="error-message" style={{ textAlign: 'center' }}>
            <p>❌ Не удалось загрузить</p>
            <button onClick={() => refetch()}>Повторить</button>
          </div>
        )}

        {data && data.length === 0 && <p style={{ textAlign: 'center' }}>Ничего не найдено</p>}

        {data && data.length > 0 && (
          <ul className="skin-list">
            {data.map((skin) => (
              <li 
                key={skin.id} 
                onClick={() => setSkin(skin.id, skin.color)}
                className={`skin-item ${selectedSkinId === skin.id ? 'selected' : ''}`}
              >
                <span className="skin-color" style={{ backgroundColor: skin.color }}></span>
                {skin.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};