import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';

export interface SummaryResult {
    shortText: string;
    longText: string;
    keywords: string[];
    quiz?: any[];
}

@Injectable()
export abstract class BaseSummarizerService {
    protected abstract readonly logger: Logger;

    abstract generateSummary(text: string, context?: any): Promise<SummaryResult>;
    abstract extractKeywords(text: string): Promise<string[]>;
}

@Injectable()
export class OpenAISummarizerService extends BaseSummarizerService {
    protected readonly logger = new Logger(OpenAISummarizerService.name);
    private openai: OpenAI | null = null;

    constructor() {
        super();
        const apiKey = process.env.OPENAI_API_KEY;
        if (apiKey && apiKey !== 'sk-your-openai-api-key') {
            this.openai = new OpenAI({ apiKey });
            this.logger.log('OpenAI summarizer initialized');
        } else {
            this.logger.warn('OpenAI API key not configured, service unavailable');
        }
    }

    async generateSummary(text: string, context?: any): Promise<SummaryResult> {
        if (!this.openai) {
            throw new Error('OpenAI not configured');
        }

        try {
            const prompt = `
Vous êtes un assistant pédagogique intelligent. Analysez le contenu suivant d'un cours et générez:

1. Un résumé court (5-8 lignes) pour une vue rapide
2. Un résumé détaillé structuré en sections avec:
   - Introduction
   - Points clés (bullet points)
   - Définitions importantes
   - Formules/Concepts clés
   - Conclusion
3. Une liste de 5-10 mots-clés importants
4. 5 questions de quiz (QCM) pour tester la compréhension

Format de réponse en JSON:
{
  "shortSummary": "...",
  "longSummary": "...",
  "keywords": ["...", "..."],
  "quiz": [
    {
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "A",
      "explanation": "..."
    }
  ]
}

CONTENU DU COURS:
${text}
`;

            const completion = await this.openai.chat.completions.create({
                model: 'gpt-4-turbo-preview',
                messages: [
                    {
                        role: 'system',
                        content: 'Tu es un expert en éducation et en synthèse de contenu pédagogique.',
                    },
                    { role: 'user', content: prompt },
                ],
                response_format: { type: 'json_object' },
                temperature: 0.7,
                max_tokens: 2000,
            });

            const response = JSON.parse(completion.choices[0].message.content || '{}');

            return {
                shortText: response.shortSummary || '',
                longText: response.longSummary || '',
                keywords: response.keywords || [],
                quiz: response.quiz || [],
            };
        } catch (error) {
            this.logger.error('OpenAI summarization failed:', error);
            throw error;
        }
    }

    async extractKeywords(text: string): Promise<string[]> {
        if (!this.openai) {
            throw new Error('OpenAI not configured');
        }

        try {
            const completion = await this.openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'user',
                        content: `Extract 5-10 important keywords from this text. Return only a JSON array of strings: ${text.substring(0, 1000)}`,
                    },
                ],
                response_format: { type: 'json_object' },
            });

            const response = JSON.parse(completion.choices[0].message.content || '{"keywords":[]}');
            return response.keywords || [];
        } catch (error) {
            this.logger.error('Keyword extraction failed:', error);
            return [];
        }
    }
}

@Injectable()
export class ExtractiveSummarizerService extends BaseSummarizerService {
    protected readonly logger = new Logger(ExtractiveSummarizerService.name);

    constructor() {
        super();
        this.logger.log('Extractive summarizer initialized (fallback mode)');
    }

    async generateSummary(text: string): Promise<SummaryResult> {
        // Simple extractive summary: take first sentences
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
        const shortText = sentences.slice(0, 3).join(' ').trim();
        const longText = sentences.slice(0, 10).join('\n\n').trim();
        const keywords = await this.extractKeywords(text);

        return {
            shortText: shortText || 'No summary available',
            longText: longText || text.substring(0, 500),
            keywords,
            quiz: [],
        };
    }

    async extractKeywords(text: string): Promise<string[]> {
        // Simple keyword extraction: most frequent words (excluding common words)
        const commonWords = new Set([
            'le',
            'la',
            'les',
            'un',
            'une',
            'de',
            'du',
            'des',
            'et',
            'ou',
            'à',
            'dans',
            'par',
            'pour',
            'sur',
            'avec',
            'sans',
            'est',
            'sont',
            'a',
            'ont',
            'il',
            'elle',
            'on',
            'nous',
            'vous',
            'ils',
            'elles',
            'ce',
            'cette',
            'ces',
            'qui',
            'que',
            'dont',
            'où',
        ]);

        const words = text
            .toLowerCase()
            .replace(/[^a-zàâäçéèêëïîôùûüÿœæ\s]/g, '')
            .split(/\s+/)
            .filter(word => word.length > 4 && !commonWords.has(word));

        const frequency: Record<string, number> = {};
        words.forEach(word => {
            frequency[word] = (frequency[word] || 0) + 1;
        });

        const sorted = Object.entries(frequency)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([word]) => word);

        return sorted;
    }
}
