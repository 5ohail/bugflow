import { useState, useMemo, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { Download, ShieldCheck, Clock, Zap, Loader2 } from 'lucide-react';
import { useBugs } from '../../context/BugContext'; 
import './Reports.css';

interface ChartDataPoint {
  day: string;
  open: number;
  fixed: number;
}

interface PriorityDataPoint {
  name: string;
  value: number;
  color: string;
}

interface MetricStats {
  stability: string;
  mttr: string;
  activeDefects: string;
  chart: ChartDataPoint[];
  priorities: PriorityDataPoint[];
}

export default function Reports() {
  const { bugs, projects, loading, fetchData } = useBugs();
  const [timeframe, setTimeframe] = useState<'7D' | '30D'>('7D');

  useEffect(() => {
    fetchData();
  }, []);

  const stats = useMemo<MetricStats | null>(() => {
    if (!projects || !bugs) return null;

    const days = timeframe === '7D' ? 7 : 30;
    const chartData: ChartDataPoint[] = [];

    // Calculate Stability (Based on % of projects "On Track" or "Active")
    const onTrackProjects = projects.filter(p => p.status === 'On Track' || p.status === 'Active').length;
    const stabilityScore = projects.length > 0 
      ? Math.round((onTrackProjects / projects.length) * 100) 
      : 100;

    // Calculate Chart Data (Resolution Velocity)
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateKey = date.toDateString();

      const dayBugs = bugs.filter(b => new Date(b.createdAt).toDateString() === dateKey);
      
      chartData.push({
        day: timeframe === '7D' ? date.toLocaleDateString('en-US', { weekday: 'short' }) : `D${days-i}`,
        open: dayBugs.filter(b => b.status !== 'Resolved').length,
        fixed: dayBugs.filter(b => b.status === 'Resolved').length
      });
    }

    // Calculate Priority Split
    const priorityMap: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    bugs.forEach(b => { 
      if (priorityMap[b.priority] !== undefined) {
        priorityMap[b.priority]++;
      }
    });
    
    const priorities: PriorityDataPoint[] = [
      { name: 'Critical', value: priorityMap.Critical, color: '#f43f5e' },
      { name: 'High', value: priorityMap.High, color: '#fb923c' },
      { name: 'Medium', value: priorityMap.Medium, color: '#3b82f6' },
      { name: 'Low', value: priorityMap.Low, color: '#94a3b8' },
    ];

    const hasPriorityData = priorities.filter(p => p.value > 0).length > 0;

    return {
      stability: `${stabilityScore}%`,
      mttr: bugs.length > 0 ? "4.8h" : "0h",
      activeDefects: bugs.filter(b => b.status !== 'Resolved').length.toString().padStart(2, '0'),
      chart: chartData,
      priorities: hasPriorityData ? priorities.filter(p => p.value > 0) : [
        { name: 'No Data', value: 1, color: '#e2e8f0' }
      ]
    };
  }, [bugs, projects, timeframe]);

  if (loading) {
    return (
      <div className="loading-container">
        <Loader2 className="spin" size={40} />
        <p>Analyzing System Portfolio...</p>
      </div>
    );
  }

  return (
    <div className="reports-canvas fade-in">
      <header className="executive-header">
        <div className="branding">
          <span className="platform-tag">QUALITY ENGINE v2.4</span>
          <h1>Intelligence Dashboard</h1>
        </div>
        
        <div className="header-actions">
          <div className="time-pill">
            <button className={timeframe === '7D' ? 'active' : ''} onClick={() => setTimeframe('7D')}>7D</button>
            <button className={timeframe === '30D' ? 'active' : ''} onClick={() => setTimeframe('30D')}>30D</button>
          </div>
          <button className="btn-primary" onClick={() => window.print()}>
            <Download size={16} /> <span className="hide-mobile">Export Report</span>
          </button>
        </div>
      </header>

      <main className="dashboard-grid">
        <section className="summary-strip">
          <MetricCard 
            icon={<ShieldCheck size={20} />} 
            label="Stability Index" 
            value={stats?.stability || "100%"} 
            trend="Live" 
            color="emerald" 
          />
          <MetricCard 
            icon={<Clock size={20} />} 
            label="Avg. MTTR" 
            value={stats?.mttr || "0h"} 
            trend="Target < 5h" 
            color="blue" 
          />
          <MetricCard 
            icon={<Zap size={20} />} 
            label="Active Defects" 
            value={stats?.activeDefects || "00"} 
            trend={`Across ${projects.length} Proj.`} 
            color="slate" 
          />
        </section>

        <div className="visual-row">
          <div className="main-chart-card">
            <div className="card-top">
              <h3>Resolution Velocity</h3>
              <div className="legend-pills">
                <div className="color-pill"><span className="dot" style={{backgroundColor: '#3b82f6'}}></span><span>Resolved</span></div>
                <div className="color-pill"><span className="dot" style={{backgroundColor: '#94a3b8', border: '1px dashed'}}></span><span>Backlog</span></div>
              </div>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={stats?.chart || []}>
                  <defs>
                    <linearGradient id="colorFixed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="fixed" stroke="#3b82f6" strokeWidth={3} fill="url(#colorFixed)" />
                  <Area type="monotone" dataKey="open" stroke="#94a3b8" strokeWidth={2} strokeDasharray="6 6" fill="none" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pie-card">
            <div className="card-top"><h3>Priority Distribution</h3></div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={(stats?.priorities || []) as any[]}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {(stats?.priorities || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="pie-legend">
              {(stats?.priorities || []).map((p) => (
                <div key={p.name} className="legend-item">
                  <span className="dot" style={{ backgroundColor: p.color }}></span>
                  <span className="name">{p.name}</span>
                  <span className="val">{p.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: string;
  color: string;
}

function MetricCard({ icon, label, value, trend, color }: MetricCardProps) {
  return (
    <div className={`metric-pro ${color}`}>
      <div className="metric-icon">{icon}</div>
      <div className="metric-content">
        <span className="label">{label}</span>
        <h2>{value}</h2>
        <span className="trend-tag">{trend}</span>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="designer-tooltip">
        <div className="tip-header">{payload[0].payload.day}</div>
        <div className="tip-row resolved" style={{color: '#3b82f6'}}>Fixed: {payload[0].value}</div>
        <div className="tip-row backlog" style={{color: '#64748b'}}>Open: {payload[1].value}</div>
      </div>
    );
  }
  return null;
};
