'use client';

import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { NewsItem } from '@/types';

const mockNews: NewsItem[] = [
  {
    id: '1',
    title: 'Tech Stocks Rally as AI Investments Surge',
    summary: 'Major technology companies see significant gains following increased AI investment announcements.',
    url: '#',
    publishedAt: '2025-07-30T10:30:00Z',
    source: 'Financial Times',
    sentiment: 'positive'
  },
  {
    id: '2',
    title: 'Federal Reserve Hints at Rate Stability',
    summary: 'Fed officials suggest maintaining current interest rates through Q3 2025.',
    url: '#',
    publishedAt: '2025-07-30T09:15:00Z',
    source: 'Reuters',
    sentiment: 'neutral'
  },
  {
    id: '3',
    title: 'Energy Sector Faces Headwinds',
    summary: 'Oil prices decline amid global supply concerns and renewable energy transitions.',
    url: '#',
    publishedAt: '2025-07-30T08:45:00Z',
    source: 'Bloomberg',
    sentiment: 'negative'
  },
];

export function NewsFeed() {
  const { data: news = mockNews } = useQuery({
    queryKey: ['news'],
    queryFn: async () => mockNews,
  });

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <h2 className="text-xl font-semibold text-foreground mb-6">Market News</h2>
      
      <div className="space-y-4">
        {news.map((item) => (
          <article key={item.id} className="p-4 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-medium text-foreground line-clamp-2 flex-1 mr-4">
                {item.title}
              </h3>
              <a 
                href={item.url}
                className="text-muted-foreground hover:text-foreground transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
            
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
              {item.summary}
            </p>
            
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{item.source}</span>
              <div className="flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                <span>{formatDistanceToNow(new Date(item.publishedAt), { addSuffix: true })}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}