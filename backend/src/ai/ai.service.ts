import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AiService {
  private openai: OpenAI;

  constructor(
    private configService: ConfigService,
    private redisService: RedisService,
  ) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const cacheKey = `embedding:${Buffer.from(text).toString('base64').substring(0, 50)}`;
    
    // Check cache
    const cached = await this.redisService.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const response = await this.openai.embeddings.create({
      model: 'text-embedding-ada-002',
      input: text,
    });

    const embedding = response.data[0].embedding;
    
    // Cache for 7 days
    await this.redisService.set(cacheKey, JSON.stringify(embedding), 7 * 24 * 60 * 60);
    
    return embedding;
  }

  async optimizeResume(resumeContent: any, jobDescription: string): Promise<any> {
    const resumeText = this.formatResumeForAI(resumeContent);
    
    const prompt = `You are an expert resume optimizer. Given the following resume and job description, provide optimized suggestions:

Resume:
${resumeText}

Job Description:
${jobDescription}

Provide specific, actionable recommendations to improve the resume for this job. Focus on:
1. Keyword optimization
2. Skills alignment
3. Experience highlighting
4. Achievement quantification

Return your response as a JSON object with sections: summary, recommendations (array), and optimizedSections (object).`;

    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    const response = completion.choices[0].message.content;
    return JSON.parse(response);
  }

  async generateCoverLetter(resumeContent: any, jobDescription: string): Promise<string> {
    const resumeText = this.formatResumeForAI(resumeContent);
    
    const prompt = `Write a professional, compelling cover letter based on this resume and job description:

Resume:
${resumeText}

Job Description:
${jobDescription}

The cover letter should:
- Be 3-4 paragraphs
- Highlight relevant experience and skills
- Show enthusiasm for the role
- Be professional and concise`;

    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
    });

    return completion.choices[0].message.content || '';
  }

  async generateResumeSection(sectionType: string, context: any): Promise<string> {
    const prompt = `Generate a professional ${sectionType} section for a resume based on this context:
${JSON.stringify(context, null, 2)}

Make it concise, impactful, and use action verbs.`;

    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    return completion.choices[0].message.content || '';
  }

  private formatResumeForAI(resumeContent: any): string {
    let text = '';
    
    if (resumeContent.personalInfo) {
      text += `Name: ${resumeContent.personalInfo.name || ''}\n`;
      text += `Email: ${resumeContent.personalInfo.email || ''}\n`;
      text += `Phone: ${resumeContent.personalInfo.phone || ''}\n\n`;
    }

    if (resumeContent.summary) {
      text += `Summary: ${resumeContent.summary}\n\n`;
    }

    if (resumeContent.experience) {
      text += 'Experience:\n';
      resumeContent.experience.forEach((exp: any) => {
        text += `${exp.title} at ${exp.company} (${exp.startDate} - ${exp.endDate || 'Present'})\n`;
        text += `${exp.description}\n\n`;
      });
    }

    if (resumeContent.education) {
      text += 'Education:\n';
      resumeContent.education.forEach((edu: any) => {
        text += `${edu.degree} from ${edu.school} (${edu.year})\n`;
      });
      text += '\n';
    }

    if (resumeContent.skills) {
      text += `Skills: ${resumeContent.skills.join(', ')}\n`;
    }

    return text;
  }
}

