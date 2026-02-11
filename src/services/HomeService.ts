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
        category: 'FC Politics',
        verdict: 'False',
        date: 'Feb 5, 2026',
        readTime: '5 min read',
        excerpt: 'Recent statement about 15% GDP growth contradicts official statistics...',
        source: 'Government Press Release',
        imageColor: '#5A7D9A',
        imageUrl:
          'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: '2',
        title: "Minister's Statement on Healthcare Funding Lacks Context",
        category: 'FC Health',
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
        category: 'FC Politics',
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
        category: 'FC Politics',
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
        category: 'FC Education',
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
        category: 'FC Other',
        verdict: 'False',
        date: 'Jan 25, 2026',
        readTime: '5 min read',
        excerpt: 'The viral claim misrepresents official foreign aid allocation data...',
        source: 'NGO Report',
        imageColor: '#8B9DAF',
        imageUrl:
          'https://images.unsplash.com/photo-1532619675605-1ede6c2ed2b0?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: '7',
        title: 'Hospital Equipment Shortage Claims Verified by Health Officials',
        category: 'FC Health',
        verdict: 'True',
        date: 'Jan 22, 2026',
        readTime: '4 min read',
        excerpt: 'Reports about equipment shortages in regional hospitals confirmed...',
        source: 'Health Ministry Report',
        imageColor: '#5A7D9A',
        imageUrl:
          'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: '8',
        title: 'School Enrollment Statistics Misrepresented in Viral Post',
        category: 'FC Education',
        verdict: 'False',
        date: 'Jan 20, 2026',
        readTime: '6 min read',
        excerpt: 'The post uses outdated 2019 figures rather than current enrollment data...',
        source: 'Social Media',
        imageColor: '#8B9DAF',
        imageUrl:
          'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: '9',
        title: 'Vaccination Campaign Coverage Numbers Exaggerated',
        category: 'FC Health',
        verdict: 'Misleading',
        date: 'Jan 18, 2026',
        readTime: '5 min read',
        excerpt: 'Official figures show lower coverage than the claimed 90% rate...',
        source: 'Public Health Agency',
        imageColor: '#5A7D9A',
        imageUrl:
          'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: '10',
        title: 'Climate Change Report Findings Taken Out of Context',
        category: 'FC Other',
        verdict: 'Misleading',
        date: 'Jan 15, 2026',
        readTime: '8 min read',
        excerpt: 'The quoted statistic is accurate but the conclusion drawn is unsupported...',
        source: 'Environmental Agency',
        imageColor: '#8B9DAF',
        imageUrl:
          'https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?auto=format&fit=crop&w=800&q=80',
      },
    ];
  }

  /**
   * Fetch explainer articles
   * Currently returns mock data
   */
  async fetchExplainerArticles(): Promise<Article[]> {
    await new Promise<void>(resolve => setTimeout(resolve, 300));

    return [
      {
        id: 'ex-1',
        title: 'Understanding Inflation: How It Impacts Everyday Life',
        category: 'EX Politics',
        date: 'Feb 4, 2026',
        readTime: '8 min read',
        excerpt: 'A comprehensive guide to understanding how inflation affects daily expenses...',
        imageUrl:
          'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'ex-2',
        title: 'How to Verify Information During Election Season',
        category: 'EX Politics',
        date: 'Jan 31, 2026',
        readTime: '7 min read',
        excerpt: 'Essential tips for spotting misinformation during election periods...',
        imageUrl:
          'https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'ex-3',
        title: 'Why Civic Engagement Matters for Communities',
        category: 'EX Education',
        date: 'Jan 12, 2026',
        readTime: '6 min read',
        excerpt: 'How active participation strengthens communities and democracy...',
        imageUrl:
          'https://images.unsplash.com/photo-1573497491765-dccce02c3021?auto=format&fit=crop&w=800&q=80',
      },
    ];
  }

  /**
   * Fetch Data | Sojo articles
   * Currently returns mock data
   */
  async fetchDataSojoArticles(): Promise<Article[]> {
    await new Promise<void>(resolve => setTimeout(resolve, 300));

    return [
      {
        id: 'ds-1',
        title: 'Analyzing Government Budget Allocation Trends Over 6 Years',
        category: 'Data | Sojo',
        date: 'Feb 1, 2026',
        readTime: '10 min read',
        excerpt: 'Data-driven analysis of how government spending priorities have shifted...',
        imageUrl:
          'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'ds-2',
        title: 'Education Spending by Region: Interactive Data Breakdown',
        category: 'Data | Sojo',
        date: 'Jan 28, 2026',
        readTime: '6 min read',
        excerpt: 'Explore regional differences in education funding allocation...',
        imageUrl:
          'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'ds-3',
        title: 'Healthcare Infrastructure Analysis: A Regional Study',
        category: 'Data | Sojo',
        date: 'Jan 25, 2026',
        readTime: '8 min read',
        excerpt: 'Examining the state of healthcare infrastructure across regions...',
        imageUrl:
          'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'ds-4',
        title: 'Urban Development Solutions: Community-Led Initiatives',
        category: 'Data | Sojo',
        date: 'Jan 20, 2026',
        readTime: '12 min read',
        excerpt: 'How communities are driving urban development through local solutions...',
        imageUrl:
          'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=800&q=80',
      },
    ];
  }
}
