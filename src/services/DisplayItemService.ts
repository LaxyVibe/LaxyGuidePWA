import matter from 'gray-matter';
import type { DisplayItem, DisplayItemMeta } from '../types/DisplayItem';

const CMS_REPO_URL = 'https://raw.githubusercontent.com/LaxyVibe/LaxyGuideCMS/main';

export class DisplayItemService {
  private static async fetchFile(path: string): Promise<string> {
    try {
      const response = await fetch(`${CMS_REPO_URL}/${path}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${path}: ${response.statusText}`);
      }
      return await response.text();
    } catch (error) {
      console.error('Error fetching file:', error);
      throw error;
    }
  }

  private static async fetchDisplayItemFiles(): Promise<string[]> {
    try {
      // Use GitHub API to get directory contents
      const response = await fetch('https://api.github.com/repos/LaxyVibe/LaxyGuideCMS/contents/content/displayItems');
      if (!response.ok) {
        console.warn('Could not fetch from GitHub API, falling back to known files');
        return ['sample-item.md']; // Fallback to known files
      }
      
      const files = await response.json();
      if (Array.isArray(files)) {
        return files
          .filter((file: any) => file.name.endsWith('.md') && file.type === 'file')
          .map((file: any) => file.name);
      }
      
      return ['sample-item.md']; // Fallback
    } catch (error) {
      console.warn('Error fetching file list from GitHub API:', error);
      return ['sample-item.md']; // Fallback to known files
    }
  }

  public static async getDisplayItems(): Promise<DisplayItem[]> {
    try {
      const fileNames = await this.fetchDisplayItemFiles();
      const items: DisplayItem[] = [];

      for (const fileName of fileNames) {
        try {
          const content = await this.fetchFile(`content/displayItems/${fileName}`);
          const parsed = matter(content);
          
          const item: DisplayItem = {
            ...parsed.data as DisplayItemMeta,
            content: parsed.content,
            fileName: fileName.replace('.md', '')
          };
          
          items.push(item);
        } catch (error) {
          console.error(`Error processing file ${fileName}:`, error);
        }
      }

      return items;
    } catch (error) {
      console.error('Error loading display items:', error);
      return [];
    }
  }

  public static async getDisplayItem(slug: string): Promise<DisplayItem | null> {
    try {
      // For now, we'll fetch all items and find the one we need
      // This could be optimized by directly fetching the file if we know the naming convention
      const items = await this.getDisplayItems();
      return items.find(item => item.slug === slug) || null;
    } catch (error) {
      console.error('Error loading display item:', error);
      return null;
    }
  }

  public static getMediaUrl(mediaPath: string): string {
    return `${CMS_REPO_URL}/${mediaPath}`;
  }
}
