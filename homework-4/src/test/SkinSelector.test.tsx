import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SkinSelector } from '../components/SkinSelector';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../mocks/node';

const createTestQueryClient = () => new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const renderWithClient = (ui: React.ReactElement) => {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      {ui}
    </QueryClientProvider>
  );
};

describe('SkinSelector', () => {
  it('успешно загружает скины', async () => {
    renderWithClient(<SkinSelector />);

    expect(screen.getByText(/Загрузка/i)).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.getByText('Classic Green')).toBeInTheDocument();
    });
  });

  it('обрабатывает ошибку и позволяет повторить (п.1 ТЗ)', async () => {
    server.use(
      http.get('*/skins', () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    renderWithClient(<SkinSelector />);

    await waitFor(() => {
      expect(screen.getByText(/Не удалось загрузить/i)).toBeInTheDocument();
    });

    expect(screen.getByText('Повторить')).toBeInTheDocument();
  });

  it('решает баг-репорт: показывает данные текущего фильтра (п.2 ТЗ)', async () => {
    const user = userEvent.setup();
    
    server.use(
      http.get('*/skins', async ({ request }) => {
        const url = new URL(request.url);
        const search = url.searchParams.get('search');
        if (search === 'n') await delay(500);
        return HttpResponse.json([
          { id: 2, name: 'Neon Blue', color: '#2196f3' }
        ]);
      })
    );

    renderWithClient(<SkinSelector />);

    const input = screen.getByPlaceholderText('Поиск скина...');
    
    await user.type(input, 'n');
    await user.type(input, 'e'); 
    await user.type(input, 'o'); 
    await user.type(input, 'n'); 

    await waitFor(() => {
      expect(screen.getByText('Neon Blue')).toBeInTheDocument();
    }, { timeout: 2000 });
  });
});