'use client';
import { useEffect, useRef } from 'react';
import { Chart, LineController, LineElement, PointElement, LinearScale, TimeScale, Tooltip, Filler, CategoryScale } from 'chart.js';
import { formatPKR } from '@/lib/utils';

Chart.register(LineController, LineElement, PointElement, LinearScale, TimeScale, Tooltip, Filler, CategoryScale);

interface PricePoint { price: number; date: string; note?: string | null; }
interface Props { priceHistory: PricePoint[]; mobileName: string; currentPrice: number; }

export function PriceHistoryChart({ priceHistory, mobileName, currentPrice }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current || priceHistory.length < 2) return;
    if (chartRef.current) chartRef.current.destroy();

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(0,119,255,0.25)');
    gradient.addColorStop(1, 'rgba(0,119,255,0)');

    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: priceHistory.map(p => new Date(p.date).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' })),
        datasets: [{
          label: 'Price (PKR)',
          data: priceHistory.map(p => p.price),
          borderColor: '#0077FF',
          backgroundColor: gradient,
          borderWidth: 2.5,
          pointBackgroundColor: '#0077FF',
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.4,
          fill: true,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${formatPKR(ctx.parsed.y ?? 0)}`,
              afterLabel: (ctx) => {
                const note = priceHistory[ctx.dataIndex]?.note;
                return note ? `Note: ${note}` : '';
              },
            },
          },
          legend: { display: false },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 } } },
          y: {
            ticks: {
              callback: (val) => `${(val as number / 1000).toFixed(0)}K`,
              font: { size: 11 },
            },
            grid: { color: 'rgba(0,0,0,0.04)' },
          },
        },
      },
    });

    return () => { chartRef.current?.destroy(); };
  }, [priceHistory]);

  if (priceHistory.length < 2) return null;

  const minPrice = Math.min(...priceHistory.map(p => p.price));
  const maxPrice = Math.max(...priceHistory.map(p => p.price));
  const firstPrice = priceHistory[0].price;
  const priceTrend = currentPrice < firstPrice ? 'down' : currentPrice > firstPrice ? 'up' : 'stable';

  return (
    <div className="price-history-section">
      <h3>📊 {mobileName} — Price History in Pakistan</h3>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginBottom: 14 }}>
        Track price changes over time. Pakistan&apos;s most detailed mobile price tracker.
      </p>
      <div className="price-history-meta">
        <div className="price-history-stat">
          <span>Current Price</span>
          <strong style={{ color: 'var(--primary)' }}>{formatPKR(currentPrice)}</strong>
        </div>
        <div className="price-history-stat">
          <span>Lowest Price</span>
          <strong style={{ color: 'var(--success)' }}>{formatPKR(minPrice)}</strong>
        </div>
        <div className="price-history-stat">
          <span>Highest Price</span>
          <strong style={{ color: 'var(--danger)' }}>{formatPKR(maxPrice)}</strong>
        </div>
        <div className="price-history-stat">
          <span>Trend</span>
          <strong style={{ color: priceTrend === 'down' ? 'var(--success)' : priceTrend === 'up' ? 'var(--danger)' : 'var(--text-2)' }}>
            {priceTrend === 'down' ? '↓ Falling' : priceTrend === 'up' ? '↑ Rising' : '→ Stable'}
          </strong>
        </div>
      </div>
      <div style={{ height: 200, position: 'relative' }}>
        <canvas ref={canvasRef} />
      </div>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 10, textAlign: 'center' }}>
        Price history data updated regularly. Prices may vary by dealer.
      </p>
    </div>
  );
}
