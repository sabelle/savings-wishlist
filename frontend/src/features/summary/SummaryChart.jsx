import {
  ArcElement,
  Chart,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PieController,
  PointElement,
  Tooltip,
} from 'chart.js'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { useEffect, useRef } from 'react'
import { formatAddedDate, formatAmount } from '../items/itemFormat.js'

Chart.register(ArcElement, Filler, LinearScale, LineController, LineElement, PieController, PointElement, Tooltip)

const compactAmount = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1,
})

function moneyTick(cents) {
  return Math.abs(cents) >= 100000 ? compactAmount.format(cents / 100) : formatAmount(cents)
}

function trendConfig(points, theme) {
  const first = points[0].x
  const last = points.at(-1).x
  const lastDay = points.at(-2).x
  const midpoint = new Date((first + lastDay) / 2).setHours(0, 0, 0, 0)
  const dates = [...new Set([first, midpoint, lastDay])]

  return {
    type: 'line',
    data: {
      datasets: [{
        data: points,
        stepped: 'before',
        fill: 'origin',
        backgroundColor: theme.fill,
        borderColor: theme.accent,
        borderWidth: 2,
        pointRadius: ({ dataIndex }) => points.length > 16 || dataIndex === 0 || dataIndex === points.length - 1 ? 0 : 3,
        pointHoverRadius: 5,
        pointBackgroundColor: theme.accent,
      }],
    },
    scales: {
      x: {
        type: 'linear',
        min: first,
        max: last,
        afterBuildTicks: (axis) => { axis.ticks = dates.map((value) => ({ value })) },
        grid: { display: false },
        ticks: { align: 'inner', maxRotation: 0, callback: formatAddedDate },
      },
      y: { beginAtZero: true, ticks: { maxTicksLimit: 4, precision: 0, callback: moneyTick } },
    },
    tooltip: {
      title: ([point]) => formatAddedDate(point.parsed.x),
      label: ({ parsed }) => `${formatAmount(parsed.y)} passed on`,
    },
  }
}

function spendingConfig(slices, theme) {
  const total = slices.reduce((sum, { cents }) => sum + cents, 0)
  return {
    type: 'pie',
    data: {
      labels: slices.map(({ category }) => category),
      datasets: [{
        data: slices.map(({ cents }) => cents),
        backgroundColor: slices.map(({ color }) => color),
        borderColor: theme.paper,
        borderWidth: 2,
      }],
    },
    scales: {},
    tooltip: {
      label: ({ parsed }) => `${formatAmount(parsed)} · ${(parsed / total * 100).toFixed(1)}%`,
    },
  }
}

export default function SummaryChart({ label, points, slices }) {
  const canvasRef = useRef(null)
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  useEffect(() => {
    const canvas = canvasRef.current
    const style = getComputedStyle(canvas)
    const theme = {
      accent: style.getPropertyValue('--color-accent').trim(),
      fill: style.getPropertyValue('--color-accent-muted').trim(),
      paper: style.getPropertyValue('--color-background-body').trim(),
    }
    const config = points ? trendConfig(points, theme) : spendingConfig(slices, theme)
    const gridColor = style.getPropertyValue('--color-border').trim()
    const textColor = style.getPropertyValue('--color-text-secondary').trim()
    const scales = Object.fromEntries(Object.entries(config.scales).map(([name, scale]) => [name, {
      ...scale,
      grid: { color: gridColor, drawTicks: false, ...scale.grid },
      border: { color: gridColor },
      ticks: {
        color: textColor,
        font: { family: style.fontFamily, size: 12 },
        padding: 6,
        maxRotation: 0,
        ...scale.ticks,
      },
    }]))

    const chart = new Chart(canvas, {
      type: config.type,
      data: config.data,
      options: {
        scales,
        maintainAspectRatio: false,
        animation: reduceMotion ? false : { duration: 450, easing: 'easeOutCubic' },
        interaction: { mode: 'nearest', intersect: Boolean(slices) },
        plugins: { tooltip: { displayColors: false, callbacks: config.tooltip } },
      },
    })

    return () => chart.destroy()
  }, [points, slices, reduceMotion])

  return <div className="summary-chart"><canvas ref={canvasRef} role="img" aria-label={label} /></div>
}
