/**
 * Home Service
 * Handles API calls and external data operations
 */

import { BaseService } from './BaseService';
import { Article } from '../types/home.types';

export class HomeService extends BaseService {
  /**
   * Fetch fact-check articles from API
   * Currently returns mock data
   */
  async fetchArticles(): Promise<Article[]> {
    await new Promise<void>(resolve => setTimeout(resolve, 500));

    return [
      {
        id: '1',
        title: "President's Claim About Economic Growth Rate Proven Inaccurate",
        category: 'Fact-Checks',
        verdict: 'False',
        date: 'Feb 5, 2026',
        readTime: '5 min read',
        source: 'Government Press Release',
        imageColor: '#5A7D9A',
        imageUrl:
          'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: '2',
        title: "Minister's Statement on Healthcare Funding Lacks Context",
        category: 'Fact-Checks',
        verdict: 'Misleading',
        date: 'Feb 3, 2026',
        readTime: '6 min read',
        excerpt: 'While technically accurate, the statement omits key details...',
        source: 'Ministry of Health',
        imageColor: '#8B9DAF',
        imageUrl:
          'https://images.unsplash.com/photo-1573497491765-dccce02c3021?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: '3',
        title: 'Viral Social Media Post About New Tax Policy is Accurate',
        category: 'Fact-Checks',
        verdict: 'True',
        date: 'Feb 1, 2026',
        readTime: '4 min read',
        excerpt: 'The claims made in the viral post align with official documents...',
        source: 'Social Media',
        imageColor: '#5A7D9A',
        imageUrl:
          'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: '4',
        title: 'Opposition Leader Claims on Unemployment Rate Need Verification',
        category: 'Fact-Checks',
        verdict: 'Misleading',
        date: 'Jan 30, 2026',
        readTime: '5 min read',
        excerpt: 'The figures cited are outdated and do not reflect current data...',
        source: 'Campaign Speech',
        imageColor: '#8B9DAF',
        imageUrl:
          'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: '5',
        title: 'Education Budget Allocation Claims Disputed by Experts',
        category: 'Fact-Checks',
        verdict: 'Misleading',
        date: 'Jan 28, 2026',
        readTime: '7 min read',
        excerpt: 'While the total figure is correct, the per-student breakdown is wrong...',
        source: 'Budget Committee',
        imageColor: '#5A7D9A',
        imageUrl:
          'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: '6',
        title: 'Claims About Foreign Aid Spending are Misleading',
        category: 'Fact-Checks',
        verdict: 'False',
        date: 'Jan 25, 2026',
        readTime: '5 min read',
        excerpt: 'The viral claim misrepresents official foreign aid allocation data...',
        source: 'NGO Report',
        imageColor: '#8B9DAF',
        imageUrl:
          'https://images.unsplash.com/photo-1532619675605-1ede6c2ed2b0?auto=format&fit=crop&w=800&q=80',
      },
    ];
  }
}
